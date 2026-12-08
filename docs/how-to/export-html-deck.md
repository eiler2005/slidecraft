# Export an HTML deck

> **Audience:** presenters and anyone sharing a link · **Prerequisites:** a buildable deck · **Last reviewed:** 2026-10-10

```sh
node dist/slidecraft.mjs build deck.yaml -f html
open dist/<id>.html
```

One self-contained file: fonts and images are embedded, there are no network requests, so it works offline and can be attached or hosted anywhere.

| Key | Action |
|---|---|
| → / Space / PageDown | Next reveal, or next slide |
| ← / PageUp | Previous reveal, or previous slide |
| Home / End | first / last |
| N | presenter notes overlay |
| F | fullscreen |
| `#7` in the URL | open at slide 7 |

Printing from the browser gives one slide per page at 16:9; for a file, use `--pdf-engine html`. Slides are inline SVG with accessible labels (`Slide n: title`).

Standalone process slides and evidence chains in an animated deck reveal one item per advance. Browser printing shows all items. Build the overview with `node dist/slidecraft.mjs build examples/slidecraft-overview/deck.yaml -f html` and open its HTML file at `#4` to try it. [Click reveals](reveal-steps.md)
