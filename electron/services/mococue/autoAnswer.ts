// MocoCue's own Auto Answer: when the other person finishes a question, answer
// it without a key press. Written for MocoCue; it does not use the Pro Auto
// Answer engine, its decision model or its access check.
//
// Rules, all on this computer with no AI call:
//   - collect the other person's finished lines;
//   - when they have been quiet for a moment, look for a question in them;
//   - answer it once; small talk and plain statements are left alone;
//   - if the user starts answering or presses the answer button, let go of it.
//
// Clock and timers are injected, so the tests run without waiting. No platform
// branches: it reads transcript text, which macOS and Windows both produce.

export interface AutoAnswerLine {
  speaker: 'interviewer' | 'user';
  text: string;
  final: boolean;
}

export interface MocoAutoAnswerHost {
  /** The switch is on and nothing else is answering automatically. */
  isEnabled(): boolean;
  isMeetingActive(): boolean;
  /** No answer is being written right now. */
  isFree(): boolean;
  hasQuestion(text: string): boolean;
  isSmallTalk(text: string): boolean;
  answer(question: { id: string; text: string }): Promise<void> | void;
}

export interface MocoAutoAnswerTimers {
  now(): number;
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
}

const systemTimers: MocoAutoAnswerTimers = {
  now: () => Date.now(),
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as NodeJS.Timeout),
};

/** Quiet time before a line ending in "?" is answered, and before any other. */
export const QUIET_AFTER_QUESTION_MS = 900;
export const QUIET_OTHERWISE_MS = 1_600;
/** A question that starts in one line and ends in the next is still one question. */
export const KEEP_LINES_MS = 12_000;
export const BUSY_RETRY_MS = 500;
export const BUSY_GIVE_UP_MS = 8_000;
export const REPEAT_WINDOW_MS = 30_000;
const USER_IS_ANSWERING_WORDS = 4;
const MAX_QUESTION_CHARS = 1_200;

const words = (t: string): string[] => t.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];

/** The question in what was said, with anything said after it; null when there is none. */
export function findQuestion(said: string, hasQuestion: (t: string) => boolean): string | null {
  const text = said.replace(/\s+/g, ' ').trim();
  if (!text) return null;
  const sentences = text.split(/(?<=[.?!。？！])\s+/).filter(Boolean);
  let last = -1;
  sentences.forEach((s, i) => { if (hasQuestion(s)) last = i; });
  if (last < 0) return hasQuestion(text) ? text.slice(-MAX_QUESTION_CHARS) : null;
  let first = last;
  while (first > 0 && hasQuestion(sentences[first - 1])) first -= 1;
  const picked = sentences.slice(first).join(' ');
  const count = words(picked).length;
  if (count < 2 || (count < 3 && !/[?？]/.test(picked))) return null;
  return picked.slice(0, MAX_QUESTION_CHARS);
}

export class MocoAutoAnswer {
  private lines: Array<{ text: string; at: number }> = [];
  private timer: unknown = null;
  private busySince: number | null = null;
  private last: { key: string; at: number } | null = null;
  private count = 0;

  constructor(private readonly host: MocoAutoAnswerHost, private readonly timers: MocoAutoAnswerTimers = systemTimers) {}

  ingest(line: AutoAnswerLine): void {
    if (!this.host.isEnabled() || !this.host.isMeetingActive()) { this.reset(); return; }
    const text = line.text.trim();
    if (!text) return;
    if (line.speaker === 'user') {
      if (line.final && words(text).length >= USER_IS_ANSWERING_WORDS) this.letGo();
      return;
    }
    if (line.final) {
      const now = this.timers.now();
      this.lines = this.lines.filter((l) => now - l.at <= KEEP_LINES_MS);
      this.lines.push({ text, at: now });
    }
    // Still talking: whatever was heard so far waits for the pause.
    if (this.lines.length) this.wait(this.quietTime());
  }

  /** The user pressed the answer button: that press answers what was heard. */
  onManualAnswer(): void { this.letGo(); }

  /** A meeting started or ended, or the switch was turned off. */
  reset(): void { this.letGo(); this.last = null; }

  private letGo(): void {
    if (this.timer !== null) this.timers.clear(this.timer);
    this.timer = null;
    this.lines = [];
    this.busySince = null;
  }

  private quietTime(): number {
    return /[?？]\s*$/.test(this.lines[this.lines.length - 1]?.text ?? '') ? QUIET_AFTER_QUESTION_MS : QUIET_OTHERWISE_MS;
  }

  private wait(ms: number): void {
    if (this.timer !== null) this.timers.clear(this.timer);
    this.timer = this.timers.set(() => { this.timer = null; this.decide(); }, ms);
  }

  private decide(): void {
    if (!this.host.isEnabled() || !this.host.isMeetingActive()) { this.reset(); return; }
    const question = findQuestion(this.lines.map((l) => l.text).join(' '), (t) => this.host.hasQuestion(t));
    // No question yet: the lines are kept a while, in case the next one ends it.
    if (!question || this.host.isSmallTalk(question)) { this.busySince = null; return; }
    const now = this.timers.now();
    const key = words(question).join(' ');
    if (this.last && this.last.key === key && now - this.last.at < REPEAT_WINDOW_MS) { this.letGo(); return; }
    if (!this.host.isFree()) {
      this.busySince ??= now;
      if (now - this.busySince >= BUSY_GIVE_UP_MS) { this.letGo(); return; }
      this.wait(BUSY_RETRY_MS);
      return;
    }
    this.letGo();
    this.last = { key, at: now };
    this.count += 1;
    try {
      void Promise.resolve(this.host.answer({ id: `mococue-auto-${this.count}`, text: question }))
        .catch((e) => console.warn('[MocoAutoAnswer] answer failed:', (e as Error)?.message ?? e));
    } catch (e) {
      console.warn('[MocoAutoAnswer] answer failed:', (e as Error)?.message ?? e);
    }
  }
}
