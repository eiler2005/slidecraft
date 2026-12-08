import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import JSZip from 'jszip';
import { expect, it } from 'vitest';
import { rasterize } from '../src/backends/resvg.ts';
import { buildDeck } from '../src/build.ts';

it('exports page artwork as a picture with alt text and keeps later captions editable', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'sc-art-'));
  try {
    const png = await rasterize(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><rect width="100%" height="100%" fill="#132449"/></svg>',
      1920,
    );
    writeFileSync(join(dir, 'frame.png'), png);
    const deck = join(dir, 'deck.yaml');
    writeFileSync(
      deck,
      `schemaVersion: 1
id: art-frame
title: An experimental frame
slides:
  - id: frame
    title: The picture fills the page
    layout: native-canvas
    frame: none
    background: "#132449"
    coordinateSpace: page
    elements:
      - { kind: image, x: 0, y: 0, w: 100, h: 100, path: frame.png, alt: "An ink blue background" }
      - { kind: text, x: 10, y: 10, w: 60, h: 25, size: 33, color: "#FFFFFF", text: "Editable caption" }
`,
    );
    const result = await buildDeck(deck, { outDir: dir, formats: ['pptx', 'html', 'pdf'] });
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const scene = result.scene!;
    expect(scene.slides[0]!.master).toBe('canvas');
    expect(scene.slides[0]!.background).toBe('#132449');
    expect(result.diagnostics.some((d) => d.code === 'SC-CONTRAST-001')).toBe(false);
    const image = scene.slides[0]!.nodes.find((n) => n.kind === 'image');
    expect(image?.box).toEqual({ x: 0, y: 0, w: scene.format.w, h: scene.format.h });
    expect(image?.fit).toBe('contain');
    const path = result.files.find((f) => f.kind === 'pptx')!.path;
    const zip = await JSZip.loadAsync(readFileSync(path));
    const xml = await zip.file('ppt/slides/slide1.xml')!.async('string');
    expect(xml).toContain('val="132449"');
    expect(xml).toContain('descr="An ink blue background"');
    expect(xml.match(/<p:pic>/g)).toHaveLength(1);
    expect(xml.indexOf('</p:pic>')).toBeLessThan(xml.indexOf('Editable caption'));
    const html = readFileSync(result.files.find((f) => f.kind === 'html')!.path, 'utf8');
    expect(html.includes('data:image/png;base64,')).toBe(true);
    expect(html.includes('role="img" aria-label="An ink blue background"')).toBe(true);
    expect(result.files.some((f) => f.kind === 'pdf')).toBe(true);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
