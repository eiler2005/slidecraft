/**
 * Static product site for GitHub Pages: the full gallery (every storyline in every theme,
 * every layout example), the example decks in every output format, and links into the docs.
 * Generated in CI and never committed, so the gallery can grow without bloating git;
 * the repository keeps only the curated images that README and docs embed.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { buildDeck } from './build.ts';
import { buildGallery, buildHero } from './gallery.ts';
import { LAYOUTS } from './layouts/index.ts';
import { loadStorylines, loadThemes } from './library/load.ts';
import { ROOT, VERSION } from './paths.ts';

const REPO = 'https://github.com/eiler2005/slidecraft';
const SITE = 'https://eiler2005.github.io/slidecraft/';
const TAGLINE = 'Editable PowerPoint decks from one prompt';
const SUMMARY =
  'Choose an editable library deck or direct the artwork. Both start with your decision and deliver a reviewed PowerPoint and PDF.';
/** Shown first under "Example decks": a cover photo, a framework deck, the deck about SlideCraft. */
const FEATURED = ['fde-engineer-en-v2', 'llm-concepts', 'slidecraft-overview'];
/** Media used by the landing page. Mode previews come from the showcase decks. */
const MEDIA: [string, string][] = [
  ['docs/media/launch/slidecraft-0.9.jpg', 'slidecraft-0.9.jpg'],
  ['docs/media/launch/slidecraft-0.9.mp4', 'slidecraft-0.9.mp4'],
  ['docs/media/launch/social-preview.png', 'og.png'],
  ['docs/media/launch/icon-240.png', 'icon.png'],
  ['docs/showcase/modes/slidecraft-overview-simple.pptx', 'slidecraft-overview-simple.pptx'],
  ['docs/showcase/modes/simple.png', 'mode-simple.png'],
  ['docs/showcase/modes/motion.png', 'mode-motion.png'],
  ['docs/showcase/modes/advanced.png', 'mode-advanced.png'],
  ['examples/slidecraft-overview-visuals/assets/style-board.png', 'style-board.png'],
];

/** The one-prompt block from the README, so the site and the README never disagree. */
export function onePrompt(readme = readFileSync(join(ROOT, 'README.md'), 'utf8')): string {
  const section = readme.split(/^## The easiest way: one prompt$/m)[1] ?? '';
  const block = /```text\n([\s\S]*?)\n```/.exec(section);
  if (!block) throw new Error('README: no ```text block under "The easiest way: one prompt"');
  return block[1]!;
}
const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface SiteResult {
  out: string;
  pages: number;
  images: number;
  examples: number;
}

export async function buildSite(outDir = 'site'): Promise<SiteResult> {
  const out = resolve(outDir);
  mkdirSync(out, { recursive: true });
  const storylines = loadStorylines();
  const themes = loadThemes();
  const g = await buildGallery({
    out: join(out, 'gallery'),
    storylines,
    themes: themes.map((t) => t.id),
    width: 1200,
  });
  const hero = await buildHero(join(out, 'gallery', 'hero.png'));
  for (const [from, to] of MEDIA) copyFileSync(join(ROOT, from), join(out, to));

  const examples: { id: string; title: string; files: { kind: string; path: string }[] }[] = [];
  // the deck about SlideCraft first, then the rest alphabetically
  const dirs = readdirSync(join(ROOT, 'examples'))
    .filter((d) => existsSync(join(ROOT, 'examples', d, 'deck.yaml')))
    .sort((a, b) =>
      a === 'slidecraft-overview' ? -1 : b === 'slidecraft-overview' ? 1 : a.localeCompare(b),
    );
  for (const dir of dirs) {
    const deck = join(ROOT, 'examples', dir, 'deck.yaml');
    const r = await buildDeck(deck, {
      outDir: join(out, 'examples', dir),
      formats: ['pptx', 'pdf', 'html', 'onepager', 'docx', 'png'],
    });
    const cover = r.files.find((f) => f.kind === 'png');
    if (cover) copyFileSync(cover.path, join(out, 'examples', dir, 'cover.png'));
    rmSync(join(out, 'examples', dir, 'previews'), { recursive: true, force: true });
    examples.push({
      id: dir,
      title: r.scene?.title ?? dir,
      files: r.files
        .filter((f) => f.kind !== 'png')
        .map((f) => ({ kind: f.kind, path: relative(out, f.path) })),
    });
  }
  writeFileSync(
    join(out, 'index.html'),
    page({ storylines, themes, examples, hero: relative(out, hero), prompt: onePrompt() }),
  );
  writeFileSync(join(out, '.nojekyll'), '');
  return { out, pages: 1, images: g.files.length + 1, examples: examples.length };
}

const KIND_LABEL: Record<string, string> = {
  pptx: 'PowerPoint',
  pdf: 'PDF',
  html: 'HTML deck',
  onepager: 'One-pager',
  docx: 'Word memo',
};

function page(d: {
  storylines: ReturnType<typeof loadStorylines>;
  themes: ReturnType<typeof loadThemes>;
  examples: { id: string; title: string; files: { kind: string; path: string }[] }[];
  hero: string;
  prompt: string;
}): string {
  const matrix = d.storylines
    .map(
      (s) =>
        `<section class="story" id="${s.id}"><h3>${esc(s.name)}</h3><p>${esc(s.summary)}</p><div class="row">${d.themes
          .map(
            (t) =>
              `<figure><a href="gallery/${s.id}--${t.id}.png"><img loading="lazy" src="gallery/${s.id}--${t.id}.png" alt="${esc(`${s.name} in ${t.name}`)}"></a><figcaption>${esc(t.name)}${s.themes.includes(t.id) ? ' <b>recommended</b>' : ''}</figcaption></figure>`,
          )
          .join('')}</div></section>`,
    )
    .join('');
  const layouts = LAYOUTS.flatMap((l) =>
    l.examples.map(
      (ex) =>
        `<figure class="card"><img loading="lazy" src="gallery/layouts/${l.id}--${ex.variant ?? l.variants[0]}.png" alt="${esc(`${l.name} — ${ex.variant ?? l.variants[0]}`)}"><figcaption><code>${l.id}</code> · ${esc(ex.variant ?? l.variants[0])}<br><span>${esc(l.purpose)}</span></figcaption></figure>`,
    ),
  ).join('');
  const diagramLayouts = LAYOUTS.filter((l) => l.tags?.includes('diagram'));
  const diagrams = diagramLayouts
    .map(
      (l) =>
        `<figure class="card"><a href="gallery/layouts/${l.id}--${l.variants[0]}.png"><img loading="lazy" src="gallery/layouts/${l.id}--${l.variants[0]}.png" alt="${esc(l.name)} as editable PowerPoint objects"></a><figcaption><b>${esc(l.name)}</b><br><code>${l.id}</code><br>${esc(l.purpose)}</figcaption></figure>`,
    )
    .join('');
  const card = (e: (typeof d.examples)[number]) =>
    // the cover opens the HTML deck: page through it in the browser (← →, N for notes)
    `<figure class="card">${(() => {
      const html = e.files.find((f) => f.kind === 'html');
      const img = `<img loading="lazy" src="examples/${e.id}/cover.png" alt="${esc(e.title)}">`;
      return html ? `<a href="${html.path}" title="Open in the browser">${img}</a>` : img;
    })()}<figcaption><b>${esc(e.title)}</b><br>${e.files
      .map((f) => `<a href="${f.path}">${KIND_LABEL[f.kind] ?? f.kind}</a>`)
      .join(
        ' · ',
      )} · <a href="${REPO}/blob/main/examples/${e.id}/deck.yaml">deck.yaml</a></figcaption></figure>`;
  const featured = FEATURED.flatMap((id) => d.examples.filter((e) => e.id === id));
  const ex = d.examples
    .filter((e) => !FEATURED.includes(e.id))
    .map(card)
    .join('');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>SlideCraft — ${esc(TAGLINE)}</title>
<meta name="description" content="${esc(SUMMARY)}">
<link rel="icon" type="image/png" href="icon.png">
<meta property="og:type" content="website">
<meta property="og:site_name" content="SlideCraft">
<meta property="og:title" content="SlideCraft — ${esc(TAGLINE)}">
<meta property="og:description" content="${esc(SUMMARY)}">
<meta property="og:url" content="${SITE}">
<meta property="og:image" content="${SITE}og.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="640">
<meta property="og:image:alt" content="SlideCraft: editable PowerPoint decks from one prompt, with three slides from an example deck">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="SlideCraft — ${esc(TAGLINE)}">
<meta name="twitter:description" content="${esc(SUMMARY)}">
<meta name="twitter:image" content="${SITE}og.png">
<style>
:root{--bg:#fbfaf7;--ink:#14181f;--muted:#5b6472;--rule:#e2e5ea;--accent:#1f4e9e;--card:#fff}
@media (prefers-color-scheme:dark){:root{--bg:#0f1216;--ink:#eef1f5;--muted:#9aa4b2;--rule:#262c35;--accent:#7aa7ff;--card:#161a20}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 -apple-system,"Segoe UI",Arial,sans-serif}
main{max-width:1240px;margin:0 auto;padding:0 16px 64px}a{color:var(--accent)}
header{padding:56px 0 24px}h1{font-size:clamp(28px,5vw,48px);line-height:1.1;margin:0 0 12px}header p{color:var(--muted);max-width:760px;font-size:18px}
nav{display:flex;gap:16px;flex-wrap:wrap;margin:16px 0}h2{margin:56px 0 8px;font-size:26px}h2+p{color:var(--muted);margin-top:0}
.hero{width:100%;border-radius:10px;border:1px solid var(--rule)}
.cta{display:flex;gap:12px;flex-wrap:wrap;margin:20px 0 28px}.btn{display:inline-block;padding:10px 18px;border-radius:8px;border:1px solid var(--accent);font-weight:600;text-decoration:none}
.btn.primary{background:var(--accent);color:var(--bg)}
.demo{scroll-margin-top:24px}.demo video{display:block;width:100%;height:auto;aspect-ratio:16/9;border-radius:10px;background:#101c36}
.demo figcaption{display:flex;gap:8px 16px;flex-wrap:wrap;font-size:14px;padding-top:10px}
.prompt{position:relative;background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:16px 16px 12px}.prompt pre{margin:0;white-space:pre-wrap;font:14px/1.5 ui-monospace,Menlo,Consolas,monospace;color:var(--ink)}
.prompt button{position:absolute;top:10px;right:10px;font:600 13px/1 -apple-system,"Segoe UI",Arial,sans-serif;padding:8px 12px;border-radius:6px;border:1px solid var(--accent);background:var(--accent);color:var(--bg);cursor:pointer}
.points{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin:24px 0 0;padding:0;list-style:none}.points li{background:var(--card);border:1px solid var(--rule);border-radius:10px;padding:14px 16px}.points b{display:block;margin-bottom:4px}
.note{color:var(--muted);font-size:14px}
@media (max-width:640px){.prompt{padding-top:52px}}
.story{border-top:1px solid var(--rule);padding:20px 0}.story h3{margin:0}.story p{color:var(--muted);margin:4px 0 12px}
.row{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}
figure{margin:0}img{width:100%;height:auto;display:block;border:1px solid var(--rule);border-radius:6px;background:#fff}
figcaption{font-size:13px;color:var(--muted);padding-top:6px}figcaption b{color:var(--accent);font-weight:600}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px}.card figcaption span{display:block;margin-top:2px}
.design-options{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px}.design-options figcaption{font-size:15px}.design-options figcaption b{font-size:18px;color:var(--ink)}
@media(max-width:680px){.design-options{grid-template-columns:1fr}}
footer{color:var(--muted);font-size:13px;border-top:1px solid var(--rule);margin-top:64px;padding-top:16px}
code{font-size:13px}
</style></head><body><main>
<header><nav><a href="#modes">Choose a mode</a><a href="#start">One prompt</a><a href="#demo">Watch demo</a><a href="#examples">Examples</a><a href="#diagrams">Diagrams</a><a href="#storylines">Storylines × themes</a><a href="#layouts">Layouts</a><a href="${REPO}/tree/main/docs">Documentation</a><a href="${REPO}">GitHub</a></nav>
<h1>SlideCraft — ${esc(TAGLINE)}</h1><p>${esc(SUMMARY)}</p>
<div class="cta"><a class="btn primary" href="#start">Copy the prompt</a><a class="btn" href="#examples">See example decks</a><a class="btn" href="${REPO}">GitHub</a></div>
<figure class="demo" id="demo"><video controls playsinline preload="none" poster="slidecraft-0.9.jpg" width="1280" height="720" aria-label="45-second SlideCraft 0.9 product demo"><source src="slidecraft-0.9.mp4" type="video/mp4"><a href="slidecraft-0.9.mp4">Download the SlideCraft demo</a></video>
<figcaption><span>SlideCraft ${VERSION} · 45-second visual demo with on-screen text</span><a href="slidecraft-0.9.mp4" download>Download MP4</a><a href="${REPO}/releases/tag/v0.9.0">Release notes</a></figcaption></figure></header>
<h2 id="modes">Choose how to make your deck</h2><p>The same five-step workflow, built two ways. Open slide 4 to explore each treatment.</p>
<div class="grid design-options">
<figure class="card"><a href="examples/slidecraft-overview/slidecraft-overview.pdf#page=4"><img loading="lazy" src="mode-simple.png" width="960" height="540" alt="Five separate native process steps"></a><figcaption><b>Simple · editable library</b><br>Delegate the design. Revise individual steps in the <a href="slidecraft-overview-simple.pptx">PowerPoint</a> and share the PDF.</figcaption></figure>
<figure class="card"><a href="examples/slidecraft-overview-visuals/slidecraft-overview-visuals.html#4"><img loading="lazy" src="mode-advanced.png" width="960" height="540" alt="Five labelled glass tiles, with the automated step in cobalt"></a><figcaption><b>Advanced · visual builder</b><br>Choose the art direction or delegate it. See which objects became artwork in the <a href="examples/slidecraft-overview-visuals/slidecraft-overview-visuals.pptx">illustrated PowerPoint</a>.</figcaption></figure>
</div>
<h3>Available in either mode</h3><div class="grid design-options">
<figure class="card"><a href="style-board.png"><img loading="lazy" src="style-board.png" width="960" height="540" alt="Editorial grid, material study and bold typography compared on the same two slides"></a><figcaption><b>GPT style board</b><br>Compare three looks, choose one or let the assistant decide. <a href="${REPO}/blob/main/docs/how-to/style-board.md">Use the style picker</a>.</figcaption></figure>
<figure class="card"><a href="examples/slidecraft-overview/slidecraft-overview.html#4"><img loading="lazy" src="mode-motion.png" width="960" height="540" alt="Three native process steps after two advances"></a><figcaption><b>Click reveals</b><br><a href="examples/slidecraft-overview/slidecraft-overview.html#4">Play slide 4</a> and press → to reveal each step. The PDF includes all five.</figcaption></figure>
</div>
<h2 id="start">Start with one prompt</h2><p>No install, no YAML. Paste this into ChatGPT (agent mode), Codex, Claude or Claude Code — any assistant that can run code and open a link — and fill in the brackets.</p>
<div class="prompt"><button type="button" id="copy">Copy</button><pre id="prompt">${esc(d.prompt)}</pre></div>
<p class="note">Simple takes you directly to a reviewed PowerPoint and PDF. Advanced offers a choice of titles, covers and illustration. For repeat work, <a href="${REPO}#install">install it into your assistant</a>.</p>
<ul class="points"><li><b>Editable PowerPoint</b>Revise native text, tables and charts. Replace an illustrated exhibit as a single picture.</li><li><b>A consulting method</b>Action titles, one message per slide, ${LAYOUTS.length} layouts with measured limits.</li><li><b>Reviewed before delivery</b>Check source figures, fit and readability in the exported files.</li></ul>
<h2 id="examples">Example decks</h2><p>Built in CI from <code>examples/</code> with SlideCraft ${VERSION}. Click a cover to page through the deck in your browser, or download any format.</p><div class="grid">${featured.map(card).join('')}</div>
<h3>More examples</h3><div class="grid">${ex}</div>
<p><img class="hero" loading="lazy" src="${d.hero}" alt="Slides from SlideCraft example decks"></p>
<h2 id="diagrams">Diagrams you can edit in PowerPoint</h2><p>${diagramLayouts.length} native diagram layouts, from heatmaps and Sankey flows to architecture changes, service blueprints and data models. Choose the message, keep your theme, and edit the individual objects. Advanced analytical variants include dumbbell, slopegraph, bump, ridgeline, streamgraph and beeswarm.</p>
<p><a href="examples/diagram-gallery/diagram-gallery.pptx">Download the light PowerPoint gallery</a> · <a href="examples/diagram-gallery-midnight/diagram-gallery-midnight.pptx">Dark gallery</a> · <a href="${REPO}/blob/main/docs/how-to/create-diagrams.md">Contracts, examples and import guide</a></p><p>Available since SlideCraft 0.8.0. Browser examples reviewed; actual Office rendering and manual editing remain unverified. <a href="${REPO}/blob/main/docs/research/diagram-design-implementation-2026-10.md">Validation evidence and limits</a>.</p><div class="grid">${diagrams}</div>
<h2 id="storylines">Storylines × themes</h2><p>${d.storylines.length} storylines in all ${d.themes.length} themes — the storyline is the task, the theme is the look; any pair works.</p>${matrix}
<h2 id="layouts">Layouts</h2><p>${LAYOUTS.length} layouts — each one a content contract with capacity limits. Shown in consulting-classic.</p><div class="grid">${layouts}</div>
<footer>SlideCraft ${VERSION} · PolyForm Shield 1.0.0, free for individuals and companies · <a href="${REPO}/blob/main/COMMERCIAL.md">commercial licence</a> · Using it at a company? <a href="mailto:denis.ermilov@gmail.com?subject=SlideCraft%20Teams%20early%20access">Teams &amp; brand-kit early access</a> · generated by <code>slidecraft site</code> · <a href="${REPO}">${basename(REPO)}</a></footer>
</main><script>document.getElementById('copy').addEventListener('click',function(){var b=this;navigator.clipboard.writeText(document.getElementById('prompt').textContent).then(function(){b.textContent='Copied';setTimeout(function(){b.textContent='Copy'},1600)})})</script></body></html>
`;
}
