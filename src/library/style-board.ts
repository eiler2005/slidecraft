import { existsSync, linkSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import type { Brief } from '../spec/brief.ts';
import type { ImageProvider } from './images.ts';

const directionsByName: Record<string, { theme: string; treatment: string }> = {
  'Editorial grid': {
    theme: 'editorial',
    treatment:
      'Use warm paper, fine rules, a disciplined column grid and a clear headline hierarchy.',
  },
  'Material study': {
    theme: 'corporate-blue',
    treatment:
      'Use a restrained cobalt accent, tactile materials and light. Leave clear space for evidence.',
  },
  'Bold typography': {
    theme: 'midnight',
    treatment:
      'Use oversize display type, a deep background, a vivid accent and one clear focal point.',
  },
};

export function startingTheme(direction?: string) {
  return direction ? directionsByName[direction]?.theme : undefined;
}

export function planStyleBoard(brief: Brief, briefPath: string) {
  const file = resolve(dirname(briefPath), 'assets/style-board.png');
  const theme = brief.brand?.theme ?? brief.choice?.theme;
  const directions = Array.isArray(brief.styleBoard)
    ? [...brief.styleBoard]
    : Object.keys(directionsByName);
  if (typeof brief.styleBoard === 'string') {
    const custom = brief.styleBoard;
    if (!directions.some((d) => d.toLowerCase() === custom.toLowerCase())) directions[1] = custom;
  }
  const prompt = [
    'Draw one landscape presentation style board comparing THREE distinct directions side by side. Label them 1, 2 and 3. In each column show a cover and an evidence or process page on the same topic. Make the differences visible at thumbnail size.',
    `Presentation goal: ${brief.goal}. Audience: ${brief.audience.who}. Language: ${brief.language}.`,
    ...directions.map((d, i) =>
      `Direction ${i + 1}: ${d}. ${directionsByName[d]?.treatment ?? ''}`.trim(),
    ),
    theme && `Respect the theme: ${theme}.`,
    brief.tone.length && `Tone: ${brief.tone.join(', ')}.`,
    'Show a consistent palette, heading and body type hierarchy, margins, grid and image treatment. Keep data areas legible. Use short specimen labels and illustrative marks without invented figures or client logos.',
  ]
    .filter(Boolean)
    .join('\n');
  return { file, exists: existsSync(file), prompt, directions, selected: brief.styleChoice };
}

/** Publish a complete PNG once. Concurrent writers preserve whichever board was saved first. */
export async function generateStyleBoard(
  plan: ReturnType<typeof planStyleBoard>,
  provider: ImageProvider,
) {
  if (existsSync(plan.file)) return;
  const png = await provider.generate(plan.prompt);
  if (
    png.length < 33 ||
    !png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ||
    png.toString('ascii', 12, 16) !== 'IHDR' ||
    !png.readUInt32BE(16) ||
    !png.readUInt32BE(20)
  ) {
    throw new Error('The image provider must return PNG for assets/style-board.png');
  }
  const dir = dirname(plan.file);
  mkdirSync(dir, { recursive: true });
  const tmp = mkdtempSync(join(dir, '.style-board-'));
  try {
    const staged = join(tmp, 'board.png');
    writeFileSync(staged, png);
    try {
      linkSync(staged, plan.file);
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code !== 'EEXIST') throw e;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
