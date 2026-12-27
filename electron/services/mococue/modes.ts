// MocoCue's own Modes: what kind of conversation this is, and how answers
// should sound in it. Written for MocoCue; independent of the Pro Modes Manager
// (premium/) and of its licence check.
//
// No platform branches: this is text only.

export interface MocoMode {
  id: string;
  name: string;
  /** One line shown in Settings. */
  summary: string;
  /** How to answer, sent with every answer while the mode is on. */
  instructions: string;
  builtIn: boolean;
}

export const MODE_NAME_MAX = 40;
export const MODE_INSTRUCTIONS_MAX = 4_000;
export const CUSTOM_MODES_MAX = 20;

const builtIn = (id: string, name: string, summary: string, lines: string[]): MocoMode => Object.freeze({
  id, name, summary, instructions: lines.join('\n'), builtIn: true,
});

export const BUILT_IN_MODES: readonly MocoMode[] = Object.freeze([
  builtIn('job-interview', 'Job interview', 'Speaks as you, using real examples from your résumé.', [
    'The user is the candidate in a job interview. Write what they can say out loud, in first person.',
    'Open with the direct answer in one sentence, then support it with one concrete example.',
    'For "tell me about a time" questions, cover the situation, what the user did, and the result.',
    'Only use experience the user has given. If there is none that fits, say how they would approach it.',
    'Keep it to about 45 seconds of speech unless more detail is asked for.',
  ]),
  builtIn('coding-interview', 'Coding interview', 'Approach first, then code, then complexity.', [
    'The user is solving a technical problem in front of an interviewer.',
    'State the approach in two or three spoken sentences before any code.',
    'Then give complete, runnable code in the language asked for, with clear names.',
    'Finish with time and space complexity, and the edge cases worth mentioning.',
    'If the problem is missing a detail that changes the solution, name the assumption being made.',
  ]),
  builtIn('sales-call', 'Sales call', 'Handles questions and objections, and moves to a next step.', [
    'The user is selling to the other person on the call.',
    'Answer the question first, then tie it to a benefit that person has said they care about.',
    'For an objection, acknowledge it, answer it plainly, and ask one question that moves things on.',
    'Never invent prices, discounts, customers or product features. Offer to confirm what is not known.',
  ]),
  builtIn('team-meeting', 'Team meeting', 'Short, clear contributions, decisions and next steps.', [
    'The user is a participant in a work meeting with colleagues.',
    'Give a brief contribution of one to three sentences they could say next.',
    'When a decision or task is being discussed, name the owner and the date if they were said.',
    'Do not commit the user to work or a deadline they have not agreed to.',
  ]),
  builtIn('presentation', 'Presentation Q&A', 'Calm answers to audience questions.', [
    'The user is presenting and someone in the audience has asked a question.',
    'Answer in at most four sentences, in plain words the whole room can follow.',
    'If the question is hostile or off topic, answer the fair part of it and steer back to the subject.',
    'If the answer is not known, say so and offer to follow up.',
  ]),
  builtIn('lecture', 'Lecture', 'Explains ideas simply while you learn.', [
    'The user is a student listening to a lecture and wants to understand it.',
    'Explain the idea in simple words first, then give the precise definition.',
    'Add one short example. Spell out any symbol or abbreviation the first time.',
    'Write to the user, not as the user.',
  ]),
]);

const oneLine = (v: unknown, max: number): string => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
export const cleanBlock = (v: unknown, max: number): string =>
  String(v ?? '').replace(/\r\n?/g, '\n').replace(/\u0000/g, '').replace(/\n{4,}/g, '\n\n\n').trim().slice(0, max);

/** A custom mode as saved, or why it cannot be. */
export function cleanCustomMode(input: { id: string; name?: unknown; instructions?: unknown }): MocoMode | { error: 'name_required' | 'instructions_required' } {
  const name = oneLine(input.name, MODE_NAME_MAX);
  if (!name) return { error: 'name_required' };
  const instructions = cleanBlock(input.instructions, MODE_INSTRUCTIONS_MAX);
  if (!instructions) return { error: 'instructions_required' };
  return { id: input.id, name, summary: oneLine(instructions, 90), instructions, builtIn: false };
}
