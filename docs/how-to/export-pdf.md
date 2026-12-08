# Export a PDF

> **Audience:** anyone sending a PDF · **Prerequisites:** a buildable deck · **Last reviewed:** 2026-10-10

Use PDF for the complete reading copy and PowerPoint for further edits. Animated slides print every step. Native PDF text is searchable and selectable. Words drawn inside a picture stay pixels. [Authoring modes](choose-authoring-mode.md)

| Engine | Command | Best for | Needs |
|---|---|---|---|
| `native` | `build deck.yaml -f pdf` | CI, archives, quick drafts — vector, selectable text, byte-reproducible | nothing |
| `pptx-convert` | `build deck.yaml -f pptx,pdf --pdf-engine pptx-convert` | PDFs that go to readers — rendered by PowerPoint/LibreOffice itself | PowerPoint (macOS) or LibreOffice |
| `html` | `build deck.yaml -f pdf --pdf-engine html` | Story decks with gradients and decor | Chrome, Chromium or Edge |

## pptx-convert notes

- macOS + PowerPoint: the first run shows a one-time **Grant Access** dialog in PowerPoint for the output folder. Click it and run again.
- Force LibreOffice: `SLIDECRAFT_CONVERTER=libreoffice`. Setup: [pptx-convert setup](pptx-convert-setup.md).
- It needs the PPTX in the same build (`-f pptx,pdf`).

## html notes

- Uses your installed browser (set `CHROME_PATH` to choose); nothing is downloaded.
- Page size is 13.333 × 7.5 in, one slide per page, no browser headers.

## Check the result

```sh
pdftoppm -png -r 60 dist/<id>.pdf /tmp/page   # optional: rasterise and look at every page
```

## Accessibility and links

The `native` engine writes a **tagged PDF**: slide titles are headings, charts and pictures carry alt text, tables keep header cells, and decoration is marked as artifacts. Sources with a `url` become clickable links. Details: [Export A4, one-pager and DOCX](export-documents.md#accessible-pdf).

`pptx-convert` PDFs are tagged by PowerPoint or LibreOffice themselves. The `html` engine's Chrome PDF is not tagged.
