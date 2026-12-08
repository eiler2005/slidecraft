/**
 * Build the SlideCraft overview, the illustrated edition and the mode previews used in the docs.
 * Builds are byte-reproducible; CI fails if docs/showcase/ is stale (`npm run showcase`).
 */
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { rasterize } from '../src/backends/resvg.ts';
import { slideSvg } from '../src/backends/svg.ts';
import type { OutputKind } from '../src/backends/types.ts';
import { buildDeck } from '../src/build.ts';
import type { Scene } from '../src/engine/scene.ts';
import { contactSheetPng } from '../src/gallery.ts';
import { ROOT } from '../src/paths.ts';

const out = join(ROOT, 'docs/showcase');
const modes = join(out, 'modes');
const tmp = mkdtempSync(join(tmpdir(), 'sc-showcase-'));
async function buildExample(id: string, dir: string, formats: OutputKind[]): Promise<Scene> {
  const r = await buildDeck(join(ROOT, 'examples', id, 'deck.yaml'), { outDir: tmp, formats });
  const errors = r.diagnostics.filter((d) => d.severity === 'error');
  if (!r.scene || errors.length)
    throw new Error(`${id}: ${errors.map((d) => d.message).join('\n')}`);
  mkdirSync(dir, { recursive: true });
  for (const f of r.files) copyFileSync(f.path, join(dir, basename(f.path)));
  return r.scene;
}

async function preview(scene: Scene, mode: string, lastVisibleStep?: number) {
  const slide = scene.slides.find((s) => s.id === 'how');
  if (!slide) throw new Error('The overview needs the workflow exhibit for the mode comparison.');
  const frame =
    lastVisibleStep === undefined
      ? slide
      : {
          ...slide,
          nodes: slide.nodes.filter((n) => (n.revealStep ?? 0) <= lastVisibleStep),
        };
  writeFileSync(join(modes, `${mode}.png`), await rasterize(slideSvg(scene, frame), 960));
}

try {
  const standard = await buildExample('slidecraft-overview', out, ['pptx', 'pdf', 'onepager']);
  const illustrated = await buildExample('slidecraft-overview-visuals', modes, ['pptx', 'pdf']);
  writeFileSync(join(out, 'slidecraft-overview.png'), await contactSheetPng(standard, 1600));
  const quiet = await buildDeck(join(ROOT, 'examples/slidecraft-overview/deck.yaml'), {
    formats: ['pptx'],
    motion: false,
    outDir: tmp,
  });
  const workingDeck = quiet.files.find((file) => file.kind === 'pptx');
  if (!workingDeck || quiet.diagnostics.some((d) => d.severity === 'error'))
    throw new Error('Static working deck failed to build');
  copyFileSync(workingDeck.path, join(modes, 'slidecraft-overview-simple.pptx'));
  await preview(standard, 'simple');
  await preview(standard, 'motion', 2);
  await preview(illustrated, 'advanced');
  console.log(
    'Built both editions and the two mode previews and the motion example in docs/showcase/.',
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
