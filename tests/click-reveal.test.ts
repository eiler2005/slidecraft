import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { buildHtml } from '../src/backends/html.ts';
import { drawingObjectIds } from '../src/backends/pptx-shape-ids.ts';
import { renderPptx } from '../src/backends/pptxgenjs.ts';
import { slideSvg } from '../src/backends/svg.ts';
import { composeDeck } from '../src/engine/compose.ts';
import { LAYOUTS } from '../src/layouts/index.ts';
import { Deck, type Slide as ParsedSlide, Slide } from '../src/spec/deck.ts';
import type { DeckMode } from '../src/spec/mode.ts';

function exhibit(
  layout: string,
  example: number,
  reveal?: 'on-click' | 'none',
  mode?: DeckMode,
  motion?: boolean,
) {
  const ex = LAYOUTS.find((def) => def.id === layout)!.examples[example]!;
  const raw = {
    id: 'my-exhibit',
    layout,
    title: ex.title,
    variant: ex.variant,
    ...ex.content,
    ...(reveal ? { reveal } : {}),
  };
  const deck = Deck.parse({
    schemaVersion: 1,
    title: 'Reveal sample',
    id: 'reveal-test',
    mode,
    motion,
    slides: [raw],
  });
  return composeDeck({
    deck,
    slides: [Slide.parse(raw) as ParsedSlide],
    path: '/tmp/reveal.yaml',
    baseDir: '/tmp',
    diagnostics: [],
  }).scene;
}

describe.each([
  ['process-steps', 0, 3],
  ['process-steps', 1, 3],
  ['process-steps', 2, 3],
  ['evidence-chain', 0, 4],
] as const)('click reveal for %s / example %i', (layout, example, steps) => {
  it('exports identical static slides and aligned browser and PowerPoint click groups', async () => {
    const scene = exhibit(layout, example, 'on-click');
    const base = exhibit(layout, example);
    const slide = scene.slides[0]!;
    expect(slideSvg(scene, slide)).toBe(slideSvg(base, base.slides[0]!));
    const groups = slide.nodes.flatMap((n) => (n.revealStep ? [n.revealStep] : []));
    expect(new Set(groups)).toEqual(new Set(Array.from({ length: steps }, (_, i) => i + 1)));
    expect(slide.nodes.find((n) => n.role === 'title')?.revealStep).toBeUndefined();
    const html = buildHtml(scene);
    expect([...html.matchAll(/data-reveal-step="(\d+)"/g)].map((m) => Number(m[1]))).toEqual(
      groups,
    );
    expect(buildHtml(base)).not.toMatch(/data-reveal-step="\d+"/);
    if (layout === 'evidence-chain') {
      expect(slide.nodes.find((n) => n.role === 'conclusion')?.revealStep).toBe(steps);
      expect(
        slide.nodes.find((n) => 'pointer' in n && n.pointer?.endsWith('/exception'))?.revealStep,
      ).toBe(steps);
    }

    const epoch = new Date('2026-01-01T00:00:00Z');
    const xmlOf = async (buf: Buffer) =>
      (await JSZip.loadAsync(buf)).file('ppt/slides/slide1.xml')!.async('string');
    const ppt = await xmlOf(await renderPptx(scene, epoch));
    const staticPpt = await xmlOf(await renderPptx(base, epoch));
    expect(ppt.replace(/<p:timing>[\s\S]+?<\/p:timing>/, '')).toEqual(staticPpt);
    expect(ppt.match(/nodeType="clickEffect"/g)).toHaveLength(steps);
    expect(ppt.match(/nodeType="withEffect"/g)).toHaveLength(groups.length - steps);
    const shapeIds = [...ppt.matchAll(/<p:cNvPr\b[^>]*\sid="(\d+)"/g)].map((m) => m[1]);
    const targets = new Set([...ppt.matchAll(/<p:spTgt spid="(\d+)"/g)].map((m) => m[1]));
    expect(targets.size).toBe(groups.length);
    for (const id of targets) expect(shapeIds).toContain(id);
    const title = /<p:cNvPr\b[^>]*\sid="(\d+)"[^>]*name="SlideCraft Title/.exec(ppt);
    expect(title).not.toBeNull();
    expect(targets).not.toContain(title![1]);
  });
});

it('keeps the click target at ID 25 and moves the colliding page-number placeholder', async () => {
  const scene = exhibit('evidence-chain', 0, 'on-click');
  const slide = scene.slides[0]!;
  const firstReveal = slide.nodes.findIndex((node) => node.revealStep);
  expect(firstReveal).toBeGreaterThan(-1);
  expect(firstReveal).toBeLessThan(23);
  const filler = slide.nodes.find((node) => node.kind === 'rect')!;
  slide.nodes.unshift(
    ...Array.from({ length: 23 - firstReveal }, () => ({
      ...filler,
      revealStep: undefined,
    })),
  );
  const zip = await JSZip.loadAsync(await renderPptx(scene, new Date('2026-01-01T00:00:00Z')));
  const xml = await zip.file('ppt/slides/slide1.xml')!.async('string');
  const ids = drawingObjectIds(xml);
  expect(new Set(ids).size).toBe(ids.length);
  expect(xml).toContain('<p:spTgt spid="25"/>');
  const placeholder = /<p:cNvPr id="(\d+)" name="Slide Number Placeholder 0"\/>/.exec(xml);
  expect(placeholder?.[1]).toBeDefined();
  expect(placeholder?.[1]).not.toBe('25');
  expect(xml).toContain('type="slidenum"');
});

it.each(['process-steps', 'evidence-chain'])(
  'inherits the deck mode and respects slide overrides on %s',
  (layout) => {
    const steps = (mode?: DeckMode, reveal?: 'on-click' | 'none', motion?: boolean) =>
      exhibit(layout, 0, reveal, mode, motion).slides[0]!.nodes.flatMap((n) =>
        n.revealStep ? [n.revealStep] : [],
      );
    const explicit = steps(undefined, 'on-click');
    expect(explicit.length).toBeGreaterThan(0);
    expect(steps('animated')).toEqual(explicit);
    expect(steps('animated', 'none')).toEqual([]);
    for (const mode of ['simple', 'advanced'] as const) {
      expect(steps(mode, undefined, true)).toEqual(explicit);
      expect(steps(mode, 'none', true)).toEqual([]);
    }
    expect(steps('animated', undefined, false)).toEqual([]);
    for (const mode of [undefined, 'simple', 'advanced', 'fast', 'art'] as const) {
      expect(steps(mode)).toEqual([]);
      expect(steps(mode, 'on-click')).toEqual(explicit);
    }
  },
);

it('keeps composition children static in animated mode', () => {
  const component = LAYOUTS.find((def) => def.id === 'process-steps')!.examples[0]!;
  const raw = {
    id: 'composite',
    layout: 'composition',
    title: 'The team follows a shared process',
    components: [
      {
        id: 'process',
        layout: 'process-steps',
        box: { x: 0, y: 0, w: 1, h: 1 },
        content: { ...component.content, reveal: 'none' },
      },
    ],
  };
  const deck = Deck.parse({
    schemaVersion: 1,
    id: 'nested',
    title: raw.title,
    mode: 'animated',
    slides: [raw],
  });
  const result = composeDeck({
    deck,
    slides: [Slide.parse(raw) as ParsedSlide],
    path: '/tmp/deck.yaml',
    baseDir: '/tmp',
    diagnostics: [],
  });
  expect(result.diagnostics.filter((d) => d.code.startsWith('SC-SPEC'))).toEqual([]);
  expect(result.scene.slides[0]!.nodes.some((n) => n.revealStep)).toBe(false);
  expect(
    result.scene.slides[0]!.nodes.some(
      (n) => 'pointer' in n && n.pointer?.endsWith('/steps/0/title'),
    ),
  ).toBe(true);
});
