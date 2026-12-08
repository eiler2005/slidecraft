# SlideCraft Overview · visual edition

A 12-slide editorial edition of SlideCraft Overview in cobalt optical glass. The brief delegated visual selection across the deck. Short live-talk copy sits beside the artwork, and readers can inspect the evidence on its own slide. [Editable source deck](../slidecraft-overview/deck.yaml) · [Image authoring guide](../../docs/how-to/art-directed-slides.md)

[![Five glass tiles connect the brief to the final review](../../docs/showcase/modes/advanced.png)](../../docs/showcase/modes/slidecraft-overview-visuals.pdf)

[Read all 12 slides in PDF](../../docs/showcase/modes/slidecraft-overview-visuals.pdf) · [Open the PowerPoint](../../docs/showcase/modes/slidecraft-overview-visuals.pptx) · [Compare the two modes](../../docs/how-to/choose-authoring-mode.md)

Build from the repository root. All inputs are in this folder. The build reuses the saved artwork offline. [Image generation prompts and provenance](PROMPTS.md)

```sh
node dist/slidecraft.mjs build examples/slidecraft-overview-visuals/deck.yaml -f pptx,pdf,html,png
node dist/slidecraft.mjs check examples/slidecraft-overview-visuals/deck.yaml
```

Open the editable deck, PDF, HTML and PNG slide previews in the example’s ignored `dist/` directory after building.

## The style choice

The comparison board shows a cover and an evidence page in three directions. This example uses **Material study**, developed into a cobalt optical-glass theme. The board and the single-direction study are design references. The 12 slides use their own content assets. [Three directions](assets/style-board.png) · [Chosen direction](assets/optical-glass-study.jpg) · [Brief](brief.yaml) · [Working theme](optical-glass.json)

## Why these slides use art

| Slide | Treatment | Reason |
| --- | --- | --- |
| 1 · Cover | New text-free art with editable type | An ascending fan of glass cards introduces the presentation idea. Headline, kicker and subtitle are native text. |
| 2 · Problem | Text-free art with editable type | A cobalt plate caught in paper makes formatting rework tangible. |
| 3 · Summary | Native executive summary | Situation, complication, resolution and ask need a scannable hierarchy. |
| 4 · How it works | New ImageGen labelled diagram under an editable title and lead | Five similarly shaped tiles make the sequence and the human-versus-automated distinction visible in one look. |
| 5 · Before and after | Text-free paired still life with editable captions | The same objects are shown in disorder and in alignment. Art supplies the comparison without inventing a metric. |
| 6 · Who it helps | Native columns | Four audience arguments stay easy to compare and amend. |
| 7 · Choose your task | Native table | Exact task, storyline and audience mappings remain selectable and editable. |
| 8 · What you get | Native KPI tiles | Product counts and source references stay live. |
| 9 · Quality | Native evidence chain | Calibration numbers, citations, review status and missing-data caveats stay live. |
| 10 · Fits your work | Text-free art with editable type | Blank brand swatches illustrate adaptability without implying a client or logo. |
| 11 · Get started | Native next steps | The ask and instructions stay easy to use and edit. |
| 12 · Close | Text-free art with editable type | A glass arrow gives the close one clear focal point. The call to action remains live. |

For the cover, the glass fan, a network motif and a growth motif were compared. The fan looks like a deck of slide cards and introduces the same material used in the workflow. The network suggests a system architecture and the growth motif suggests a financial result. The full-page composition leaves the entire fan visible.

## Workflow diagram and accessibility

The source is slide `how` in the editable master. The display labels are **Brief**, **Template**, **Storyline**, **Build** and **Final review**. The four directed links run from Brief to Template, Template to Storyline, Storyline to Build, and Build to Final review. Frosted tiles mark the four opportunities for user review in Advanced. The filled cobalt Build tile marks the automated stage. The image alt text describes the sequence and both roles. Speaker notes preserve the stage details and connections. [Source workflow](../slidecraft-overview/deck.yaml)

The five labels, their tiles and four connectors on slide 4 form one image. Its title, lead and legend are editable. The illustrated slide shows the whole workflow at once. Use slide `how` of the master for editable nodes and the original on-click reveal.

The five full-page art slides use ordinary editable text boxes for their headings. PowerPoint’s accessibility checker expects a title placeholder. Their artwork measures 125 ppi at slide size against SlideCraft’s target of 144 ppi. The workflow diagram uses the standard title frame and clears both checks.
