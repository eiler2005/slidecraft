# Choose a visual style for the whole deck

> **Audience:** deck authors and presenters · **Prerequisites:** a SlideCraft checkout for the CLI examples · **Last reviewed:** 2026-12-08

A style board lets you choose the look before the author spends time on twelve finished slides. Compare **the same cover and evidence page** in three directions. The second page shows whether the style can carry a chart, a label and a conclusion. Ask to see the choices or delegate the decision.

![A comparison of three generated presentation designs, each with a cover, an evidence page and colour swatches](../../examples/slidecraft-overview-visuals/assets/style-board.png)

| Direction | Where it works | Native starting theme |
|---|---|---|
| **1 · Editorial grid** | A document people will read closely. Align headings and evidence to a quiet grid, use fine rules and leave space around the claim. | `editorial` |
| **2 · Material study** | A launch where one material can explain the product. In the example, clear glass marks human decisions and cobalt marks the automated step. | `corporate-blue` |
| **3 · Bold typography** | A live talk with short claims. Give the headline scale, a deep background and one bright accent. | `midnight` |

These are starting points. For a contemporary brief, the author can research current design references and propose three directions suited to the audience. The tactile option draws on the material and texture direction in Adobe’s 2026 forecast. [Adobe Creative Trends 2026](https://business.adobe.com/assets/pdfs/resources/creative-trends-report/creative-trends-report-2026.pdf)

## Try it in either mode

In a checkout, use `node dist/slidecraft.mjs` for `sc`. This example uses a stable folder name.

```sh
sc new partner-launch --goal "Partners understand our launch plan" --mode simple --style-board
sc style-board -b slidecraft/partner-launch/brief.yaml --json
sc style-board -b slidecraft/partner-launch/brief.yaml --select 2
sc scaffold -b slidecraft/partner-launch/brief.yaml --force
```

The planning command returns three directions, one image prompt and the destination next to the brief. To see the picture before choosing, give the prompt to your assistant’s GPT Image tool and save the PNG as `assets/style-board.png`. Alternatively, `sc style-board -b slidecraft/partner-launch/brief.yaml --generate` sends the prompt to the configured Images API and saves the result. It requires `OPENAI_API_KEY` for a new image. Subsequent runs reuse the saved PNG. To try a different brief, archive the previous image first. Run `sc pick -b slidecraft/partner-launch/brief.yaml --no-open` to rebuild the local picker with the image embedded. [Image provider settings](generate-images.md)

The numbered choice records `styleChoice` in the brief. Each built-in direction recommends the native starting theme in the table. An explicit brand or template choice takes precedence. The letters A/B/C in the picker choose a storyline and a theme. The numbers 1/2/3 choose an art direction. For Advanced, record the template choice before scaffolding.

## Use your own shortlist

```yaml
mode: advanced
motion: true
styleBoard:
  - Archival photography and a warm editorial grid
  - Cobalt glass and precise typography
  - Oversized type with a single citrus accent
```

A single string in `styleBoard` personalises the middle option. Three strings supply the whole shortlist. For a custom direction, the author translates the selected look into the deck’s theme, type hierarchy, spacing and exhibit choices. To match a specific study more closely, sample a dedicated image of the chosen direction with `sc theme from` and reference the resulting theme file in the deck. A three-column comparison contains three palettes, so use a single-direction study for that step. [Theme from a sample](theme-from-sample.md)

In **Simple**, apply those decisions to editable text, shapes, tables and charts. In **Advanced**, the same rules can also guide text-free illustrations and any labelled artwork the user requests. A board is a design reference and stays outside the slide list. See how the chosen material study became a finished deck. [Optical glass study](../../examples/slidecraft-overview-visuals/assets/optical-glass-study.jpg) · [Theme and 12-slide example](../../examples/slidecraft-overview-visuals/README.md)
