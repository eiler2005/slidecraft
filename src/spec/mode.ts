import { z } from 'zod';

export const MODES = ['simple', 'advanced'] as const;
export const DeckMode = z
  .enum([...MODES, 'fast', 'animated', 'art'])
  .describe(
    'Simple uses editable library layouts. Advanced adds art direction. Older fast, animated and art values are accepted.',
  );
export type DeckMode = z.infer<typeof DeckMode>;

export function authoringSettings(input: { mode?: DeckMode; motion?: boolean }) {
  const mode = input.mode === 'advanced' || input.mode === 'art' ? 'advanced' : 'simple';
  return { mode, motion: input.motion ?? input.mode === 'animated' } as const;
}

export const Reveal = z.enum(['on-click', 'none']);
