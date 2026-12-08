import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, expect, it, vi } from 'vitest';
import { openAiProvider } from '../src/library/images.ts';
import { rankStorylines, templateOptions } from '../src/library/rank.ts';
import { generateStyleBoard, planStyleBoard } from '../src/library/style-board.ts';
import { Brief } from '../src/spec/brief.ts';

const dirs: string[] = [];
function brief(fields: Record<string, unknown> = {}) {
  return Brief.parse({
    schemaVersion: 1,
    id: 'example',
    goal: 'Partners understand the process',
    audience: { who: 'Partners' },
    ...fields,
  });
}
function plan() {
  const dir = mkdtempSync(join(tmpdir(), 'sc-board-'));
  dirs.push(dir);
  return planStyleBoard(brief(), join(dir, 'brief.yaml'));
}
afterEach(() => {
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
});

it('ranks a fresh Simple brief by its goal without counting instructional placeholder examples', () => {
  const clean = brief();
  const starter = brief({
    task: 'TODO: e.g. board update, pitch, keynote',
    ask: 'TODO: the decision or action you request',
  });
  expect(rankStorylines(starter)).toEqual(rankStorylines(clean));
});

it('keeps three distinct directions, supports a custom shortlist and prioritises the brand', () => {
  const custom = ['Paper and ink', 'Glass and steel', 'Type and colour'];
  expect(planStyleBoard(brief({ styleBoard: custom }), 'b.yaml').directions).toEqual(custom);
  expect(planStyleBoard(brief({ styleBoard: 'Editorial grid' }), 'b.yaml').directions).toEqual([
    'Editorial grid',
    'Material study',
    'Bold typography',
  ]);
  expect(planStyleBoard(brief({ styleBoard: 'Blue ceramics' }), 'b.yaml').prompt).toContain(
    'Direction 2: Blue ceramics',
  );
  expect(() => brief({ styleBoard: ['Paper', 'paper', 'Glass'] })).toThrow();
  expect(
    templateOptions(brief({ styleChoice: 'Bold typography', brand: { theme: 'executive' } }))[0]
      ?.theme,
  ).toBe('executive');
});

it('saves a generated PNG once, reuses it offline, and allows a retry after an invalid result', async () => {
  const board = plan();
  const png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jT7sAAAAASUVORK5CYII=',
    'base64',
  );
  const generate = vi.fn().mockResolvedValueOnce(Buffer.from('invalid')).mockResolvedValue(png);
  await expect(generateStyleBoard(board, { id: 'test', generate })).rejects.toThrow('PNG');
  expect(existsSync(board.file)).toBe(false);
  await generateStyleBoard(board, { id: 'test', generate });
  await generateStyleBoard(board, openAiProvider({}));
  expect(readFileSync(board.file)).toEqual(png);
  expect(generate).toHaveBeenCalledTimes(2);
  expect(generate).toHaveBeenCalledWith(board.prompt);
});
