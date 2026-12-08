# Reveal steps during a live presentation

> **Audience:** presenters and deck authors · **Prerequisites:** a buildable deck · **Last reviewed:** 2026-12-08

Use click reveals when the audience should follow a process or review evidence in a specific order. Use the complete view for handouts and comparisons.

## Enable it on a slide

Set `motion: true` in the deck, or start with `new --motion`, to reveal all supported standalone exhibits. In either mode set `reveal: none` for a static exception or `reveal: on-click` to animate a single eligible slide. To change the default for one export, run `sc build deck.yaml -f pptx --motion` or `--no-motion`. The source file keeps its settings. Per-slide overrides still apply. [Authoring modes](choose-authoring-mode.md)

```yaml
- id: rollout
  layout: process-steps
  variant: chevrons
  title: The team tests the rollout before expanding it
  reveal: on-click
  steps:
    - title: Scope the pilot
      body: Agree the audience and success criteria.
    - title: Test with pilot users
      body: Observe where the workflow breaks.
    - title: Decide whether to expand
      body: Review the evidence against the criteria.
```

| Supported layout | What the audience sees |
|---|---|
| `process-steps` (`chevrons` or `numbered`) | The first step on entry, then one complete step per click |
| `evidence-chain` | The first check on entry, then one check per click. The conclusion and any exception appear together on the final click |

The title stays visible throughout. The option applies to standalone slides, not to exhibits inside `composition`. It does not animate charts or add effects to imported PowerPoint files.

## Build and rehearse

```sh
slidecraft build deck.yaml -f pptx,html,pdf --pptx-engine pptxgenjs
slidecraft check deck.yaml
```

- **PowerPoint:** start Slide Show and advance through the reveals. Shapes and text stay editable. The optional `artifact-tool` exporter produces a static PPTX.
- **HTML:** advance with the right arrow, Space or the toolbar. Click groups match the PowerPoint export. With reduced motion enabled, reveals are instant.
- **PDF, PNG and HTML print:** all content is visible. Use these formats for pre-reads and handouts.

Rehearse the initial view, each reveal and the move to the next slide. Static visual QA checks the complete slide, so a clean report does not verify playback.

Slides 4 and 9 of the overview each have four click groups. On slide 4 you first see the brief, then the template, titles, build and final review. Start Slide Show and advance four times. [PowerPoint](../showcase/slidecraft-overview.pptx) · [Complete handout](../showcase/slidecraft-overview.pdf) · [YAML](../../examples/slidecraft-overview/deck.yaml)
