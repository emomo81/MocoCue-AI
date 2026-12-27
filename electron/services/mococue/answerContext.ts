// What MocoCue's Assistant settings add to an answer: the mode's instructions
// and the user's résumé and job description. Pure text; answerPersonalContext
// merges the result into the two channels every answer path already carries.

import type { AssistantState } from './assistantStore';
import type { MocoMode } from './modes';

export interface AssistantContextInput {
  mode: MocoMode | null;
  profile: AssistantState['profile'];
  /** The provider scope "Profile and history" is off, or could not be read. */
  profileDenied: boolean;
  /** A coding, debugging or system-design answer: no facts about the user in it. */
  technical: boolean;
}

export interface AssistantContext {
  instructions: string;
  facts: string;
}

/** Text the user pasted cannot close the block it is wrapped in. */
const inside = (text: string, tag: string): string => text.replace(new RegExp(`<\\s*/?\\s*${tag}\\b[^>]*>`, 'gi'), '');
const attr = (text: string): string => text.replace(/[<>&"]/g, ' ').trim();

export function buildAssistantContext(input: AssistantContextInput): AssistantContext {
  const instructions = input.mode
    ? `<conversation_mode name="${attr(input.mode.name)}">\n${inside(input.mode.instructions, 'conversation_mode')}\n</conversation_mode>`
    : '';
  const { resume, job, enabled } = input.profile;
  if (!enabled || input.profileDenied || input.technical) return { instructions, facts: '' };
  const facts = [
    resume ? `The user's résumé:\n<resume>\n${inside(resume, 'resume')}\n</resume>` : '',
    job
      ? 'The job the user is applying for. This describes the employer and the role; it is not a list of things the user has done:\n'
        + `<job_description>\n${inside(job, 'job_description')}\n</job_description>`
      : '',
  ].filter(Boolean).join('\n\n');
  return { instructions, facts };
}

export const joinBlocks = (a: string | undefined, b: string): string | undefined =>
  [a?.trim(), b.trim()].filter(Boolean).join('\n\n') || undefined;
