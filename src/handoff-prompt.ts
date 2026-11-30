export const DEFAULT_HANDOFF_PROMPT = 'Invoke my session handoff skill if available. Create a downloadable Markdown handoff ticket and print the XML continuation prompt in chat. If the skill is unavailable, say so explicitly and provide the handoff manually.';
/** Only a user-supplied instruction, never page text or transcript interpolation. */
export function validateHandoffPrompt(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 8192 || !value.trim() || value.includes('\0')) return null;
  return value;
}
