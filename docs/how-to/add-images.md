# Add images

> **Audience:** deck authors · **Last reviewed:** 2026-10-10

Use `title` or `text-image` for a cover or illustration, `team-cards` for portraits, and a `native-canvas` image element for a precisely placed picture. Paths are relative to the deck folder. For a labelled diagram use `fit: contain` so its arrows stay inside the frame. [Illustrated exhibits](art-directed-slides.md)

```yaml
  - id: journey
    layout: text-image
    variant: image-right
    title: The real problem was not speed but forty sources of truth
    body: [Every subsidiary kept its own bank feed…]
    image: assets/reconciliation.png
    alt: Abstract illustration of forty reconciliation sheets with one highlighted
    caption: Forty sources of truth, one of them always wrong
```

- For photos, check the crop and use `imageFocus` where needed. A canvas image can use `fit: contain` or `cover`.
- Aim for ≥ 144 ppi at the placed size (a 5.5 in wide slot → ≥ 800 px). Smaller images raise `SC-IMG-001`.
- Always write `alt` — it is used in PPTX, PDF and HTML.
- Missing images render a labelled placeholder and `SC-IMG-002` (info) so the deck still builds.
- Use images you have the right to use; SlideCraft bundles no stock photos.
