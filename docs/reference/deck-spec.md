# Deck spec (`deck.yaml`)

> **Audience:** deck authors and agents · **Schema:** [`schemas/deck.v1.json`](../../schemas/deck.v1.json) · **Last reviewed:** 2026-10-10

Add `# yaml-language-server: $schema=../../schemas/deck.v1.json` (path relative to your file) for completion and validation in editors.

## Deck fields

| Field | Type | Default | Notes |
|---|---|---|---|
| `schemaVersion` | `1` | required | Spec version |
| `id` | kebab-case | required | Used for file names |
| `title` | string ≤ 140 | required | The answer in one sentence |
| `subtitle`, `author`, `organization`, `date` | string | — | Metadata |
| `language` | BCP-47 | `en` | Content language |
| `mode` | `simple \| advanced` | `simple` | Authoring workflow. [Mode guide](../how-to/choose-authoring-mode.md) |
| `motion` | boolean | `false` | Deck-wide default for supported live exhibits. |
| `storyline` | id | — | Storyline used (for checks and docs) |
| `theme` | id | `consulting-classic` | See [themes](themes.gen.md) |
| `format` | id | `wide-16x9` | 13.333 × 7.5 in |
| `status` | `ghost \| draft \| review \| final` | `draft` | `ghost` renders sketches; `final` makes unsourced numbers errors |
| `footer` | string ≤ 80 | theme default | Shown on content slides |
| `sources` | list | `[]` | `{ id, title, publisher?, date?, url?, note?, illustrative? }` |
| `output.formats` | `pptx \| pdf \| png \| html` list | `[pptx, pdf, png]` | |
| `output.engines` | `{ pptx, pdf }` | `auto` | pptx: `auto \| pptxgenjs \| artifact-tool`; pdf: `auto \| native \| html \| pptx-convert` |
| `slides` | list | required | Slides or `{ include: path.yaml }` |

## Common slide fields

| Field | Notes |
|---|---|
| `id` | Unique kebab-case id; reviews and fixes target it |
| `layout`, `variant` | See [layouts](layouts.gen.md); variant defaults to the first |
| `background` | Optional per-slide hex background. Does not recolor the theme typography |
| `title` | Action title, ≤ 140 chars, ≤ 2 lines at the theme title size |
| `lead` | Optional one-line lead (shifts the body down) |
| `tracker` | Small section label above the title |
| `sources` | Ids from the deck `sources:` list |
| `source` | Free-text source line |
| `notes` | Speaker notes (≤ 3000 chars) |
| `status` | `ghost \| draft \| final` per slide (overrides the deck for ghost rendering) |
| `ghost` | `{ exhibit, data?, confidence: solid \| likely \| speculative, artwork? }`. An Advanced scaffold may suggest `text-free` or `propose-diagram` in `artwork`. |

All other fields come from the layout's contract — run `slidecraft layouts <id> --json`.

Older experimental values are accepted on input. `fast` maps to Simple, `animated` to Simple with motion, and `art` to Advanced. An explicit `motion` setting takes precedence. The build manifest reports the canonical values.

## Includes

```yaml
slides:
  - include: sections/why.yaml     # a YAML list of slides, path relative to deck.yaml
```

Used by parallel slide writers; ids must stay unique across files.

## Inline text

`**bold**` and `*italic*` inside any text field. Paragraphs: separate with a blank line where a field accepts free text; list fields produce one paragraph per item.

## YAML gotcha

Inside flow maps `{ … }`, values containing `, ` or `: ` must be quoted: `{ summary: "Two resellers, direct later" }`.

## Click reveals for live presentations

A deck with `motion: true` enables click reveals on standalone `process-steps` and `evidence-chain` slides. An eligible slide can set `reveal: on-click` or `reveal: none` in any mode.
The first item and slide title are visible on entry. Each advance reveals the
next complete item, including its label and connector. On an evidence chain,
the conclusion and any exception appear together on the final click.

The standard editable PowerPoint exporter (`pptxgenjs`) uses native entrance
effects. HTML uses the same click groups with the arrow keys, toolbar or swipe,
and disables the fade for reduced-motion preferences. PDF, PNG and HTML print
always show every item. The optional artifact-tool PPTX exporter stays static.
Keep reveals for exhibits that have a meaningful reading order.
See the [authoring and rehearsal guide](../how-to/reveal-steps.md) for a complete YAML example.

## Art-directed slides (experimental)

`native-canvas` accepts positioned `image` elements with `path`, `alt` and optional `fit` (`contain` by default, or `cover`). Coordinates are percentages of the body by default. On a standalone slide, combine `coordinateSpace: page` with `frame: none` for full-page art. Use it as a single raster slide or layer editable text on top. See [art-directed slides](../how-to/art-directed-slides.md).
