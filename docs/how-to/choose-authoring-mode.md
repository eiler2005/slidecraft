# Choose how to make a deck

> **Audience:** deck authors and presenters · **Prerequisites:** a SlideCraft checkout for the CLI examples · **Last reviewed:** 2026-12-08

| | Simple · editable library | Advanced · visual builder |
|---|---|---|
| Good for | Working sessions, board papers and decks colleagues will update | Keynotes, launches and presentations with a distinctive visual story |
| What the assistant does | Picks a storyline, a theme and a native cover, fills library layouts, checks the exports and hands over the files. It asks for missing facts that affect the answer. | Compares templates and covers, proposes a title chain and chooses where illustration helps. Choose the options yourself or delegate as much as you like. |
| What you can edit | PowerPoint text, shapes, process steps, tables and chart data. The PDF is the handout. | Native content by default. You can give visual impact priority for an element, named slides or the entire deck. Text or arrows inside an image change when you replace the image. |
| Start in a checkout | `node dist/slidecraft.mjs new "Agree the launch priorities" --mode simple` | `node dist/slidecraft.mjs new "Introduce the launch to partners" --mode advanced` |

Simple is the default. The project keeps the same standards for evidence, readability and final review in both modes.

## Two treatments of one slide

| Simple · five editable steps | Advanced · one illustrated workflow |
|---|---|
| [![Five native steps from brief to review](../showcase/modes/simple.png)](../showcase/modes/slidecraft-overview-simple.pptx) | [![Five labelled glass tiles, with the automated build in cobalt](../showcase/modes/advanced.png)](../showcase/modes/slidecraft-overview-visuals.pptx) |

The Simple download has motion off. For a live version of the same file, use `build --motion`. [PowerPoint with click reveals](../showcase/slidecraft-overview.pptx)

Open slide 4 in either PowerPoint. In the illustrated edition the title and legend are still separate objects. The workflow body is one image. The source deck, prompts and slide-by-slide decisions are available together. [Example and downloads](../../examples/slidecraft-overview-visuals/README.md)

## Two optional choices in either mode

- **Compare visual styles.** Ask “show me three looks” or use `new --style-board`. GPT can illustrate a cover and an evidence page in each direction. Pick 1, 2 or 3, supply your own shortlist, or ask the assistant to choose. In Simple the direction guides the native theme and compositions. In Advanced it can also guide the actual artwork. [Style board and worked example](style-board.md)
- **Reveal a sequence as you present.** Add `--motion` or set `motion: true` in the deck. PowerPoint and HTML reveal standalone process steps and evidence chains. PDF and PNG show the full argument. [Slide 4 after two clicks](../showcase/modes/motion.png) · [Playback guide](reveal-steps.md)

## From a brief to a working deck

`new` writes the mode and enabled motion to the brief and starter deck. For Simple, run `sc scaffold -b path/to/brief.yaml --force` on the new starter to use the recommended template. For Advanced, run `sc pick -b path/to/brief.yaml`, then `sc choose -b path/to/brief.yaml --option A` with the selected letter before scaffolding. Either mode honours an explicit template choice. The `--force` option replaces the target deck, so use a separate output path when trying a new structure on an existing presentation.

The scaffold contains placeholders. The author fills them, chooses a cover, checks sources, builds and reviews the actual exports. On a finished deck set `mode` or `motion` in `deck.yaml` and rebuild. Illustration requires saved artwork and slide composition by the author. Changing the mode alone selects authoring defaults.

In MCP use `new_deck` with `mode`, `motion` and `styleBoard`. The output manifest reports `deck.mode` and `deck.motion`. [Brief fields](../reference/brief-spec.md) · [Build manifest](../reference/manifest.md) · [Illustrated slides](art-directed-slides.md)
