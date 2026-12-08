# SlideCraft documentation

[Начать на русском](start-here.ru.md)

**Simple** builds an editable library deck with the recommended template. **Advanced** gives you a visual builder with illustrations and as much design input as you want. Both can compare three deck-wide styles and add click reveals. [Choose a mode](how-to/choose-authoring-mode.md)

| Make your first deck | Choose the look | Present it live |
|---|---|---|
| [Quick start](start-here.md) | [GPT style board with three illustrated directions](how-to/style-board.md) | [Click reveals and complete handouts](how-to/reveal-steps.md) |

See the same workflow drawn with native shapes and as labelled glass tiles. [Illustrated example and downloads](../examples/slidecraft-overview-visuals/README.md)

## I want to…

| …goal | Start here |
|---|---|
| Make my first deck | [Start here](start-here.md) · [first deck tutorial](tutorials/first-deck-in-10-minutes.md) |
| See everything SlideCraft can do | [What you can do](features.md) |
| Start from a finished deck | [Example library](examples.md) |
| Build a board-ready recommendation | [Strategy recommendation tutorial](tutorials/strategy-recommendation-deck.md) |
| Give a talk or tell a story | [Storytelling talk](tutorials/storytelling-talk.md) |
| Use only the CLI / CI | [CLI without an agent](tutorials/cli-without-agent.md) |
| Decide PPTX vs PDF vs HTML and which engine | [Choose formats and engines](how-to/choose-output-engine.md) |
| Send a PDF that looks exactly like PowerPoint | [Export a PDF](how-to/export-pdf.md) · [pptx-convert setup](how-to/pptx-convert-setup.md) |
| Present from a browser | [Export an HTML deck](how-to/export-html-deck.md) |
| Reveal a process or evidence one click at a time | [Reveal steps during a live presentation](how-to/reveal-steps.md) |
| Print, pre-read, memo: A4, one-pager, Word | [Export A4, one-pager and DOCX](how-to/export-documents.md) |
| Restyle an existing PowerPoint | [Import a PPTX](how-to/import-pptx.md) |
| Give the cover a visual that fits the topic | [Design the cover](how-to/design-the-cover.md) |
| Make a deck in Russian or another language | [Deck language](how-to/deck-language.md) |
| Fill image slots with stock photos or generated pictures | [Fill image slots](how-to/generate-images.md) |
| Let the assistant choose illustrations and select which diagrams ImageGen draws with labels | [Image authoring guide](how-to/art-directed-slides.md) · [12-slide example](../examples/slidecraft-overview-visuals/README.md) |
| Add icons to points and steps | [Use icons](how-to/use-icons.md) |
| Make a theme look like a PDF, a screenshot or a website | [Theme from a sample](how-to/theme-from-sample.md) |
| Design a one-off visual in HTML/CSS | [Freeform HTML slides](how-to/freeform-html.md) |
| Work in Codex | [Use with Codex](how-to/use-with-codex.md) · [Codex engine](how-to/use-codex-engine.md) |
| Work in Claude Desktop, Cursor, VS Code, Windsurf or Gemini CLI | [Use with MCP apps](how-to/use-with-mcp.md) — one `install` command |
| Work in Aider or any other agent | [Use with any agent](how-to/use-with-any-agent.md) |
| Use numbers from Excel or CSV, the same everywhere | [Use your numbers: facts, Excel and CSV](how-to/use-data-and-facts.md) |
| Build from reports and cite the page | [Bring in client material](how-to/ingest-materials.md) |
| Keep edits someone made in PowerPoint | [Sync edits back](how-to/sync-edits.md) |
| Fix a check error | [Fix overflow and check errors](how-to/fix-overflow-and-check-errors.md) |
| Add sources, images, my outline | [Cite sources](how-to/cite-sources.md) · [Add images](how-to/add-images.md) · [Bring your outline](how-to/bring-your-outline.md) |
| Use my brand | [Apply your brand](how-to/apply-brand.md) · [Add a theme](how-to/add-theme.md) |
| Extend the library | [Add a layout](how-to/add-layout.md) · [Add a storyline](how-to/add-storyline.md) |
| Build editable diagrams or import Mermaid/draw.io/Excalidraw | [Native diagram guide](how-to/create-diagrams.md) |
| See results, open examples, compare originals with rebuilds | [See results and compare with references](how-to/see-results.md) |
| Get a final verdict and a report of what needs my attention | [Final visual QA](how-to/visual-qa.md) |
| See every stage's hand-off and a full run in all formats | [Orchestration templates and example run](../examples/orchestration/README.md) |
| Re-measure PowerPoint and regenerate the rendering rules | [Calibrate rendering](how-to/calibrate-rendering.md) |
| Something is wrong | [Troubleshooting](how-to/troubleshooting.md) · [FAQ](how-to/faq.md) |
| Prepare or publish a release | [Maintainer guide](how-to/release.md) · [0.9.0 release handoff in Russian](releases/0.9.0-handoff.ru.md) |

## Reference

- Specs: [deck](reference/deck-spec.md) · [brief](reference/brief-spec.md) · [theme](reference/theme-spec.md) · [storyline](reference/storyline-spec.md) · [manifest](reference/manifest.md)
- Generated catalogues: [layouts](reference/layouts.gen.md) · [themes](reference/themes.gen.md) · [storylines](reference/storylines.gen.md) · [engines](reference/engines.gen.md) · [diagnostic codes](reference/error-codes.gen.md) · [CLI](reference/cli.gen.md)
- [Skills and agents](reference/skills-and-agents.md) · [Privacy](reference/privacy.md)

## Explanation

[Concepts](explanation/concepts.md) · [Why an editable PowerPoint](explanation/why-editable-pptx.md) · [Workflow](explanation/workflow.md) · [Architecture](explanation/architecture.md) · [Office rendering rules](explanation/office-rendering-rules.md) · [Engines compared](explanation/engines-compared.md) · [Methodology](explanation/methodology.md) · [Design principles](explanation/design-principles.md) · [Glossary](explanation/glossary.md) · [Decision records](adr/README.md)

> Pages marked `.gen.md` are generated by `slidecraft gen` — edit the code, not the page.

## Release preparation

[Release procedure](how-to/release.md) · [0.9.0 handoff in Russian](releases/0.9.0-handoff.ru.md) · [Release notes](releases/0.9.0.md)

## Research

- [Presentation tools landscape and ideas](research/landscape-2026-10.md) — open-source generators, commercial tools, platform vendors and consulting add-ins, with opportunities ranked by user value (October 2026)
- [Diagram Design review](research/diagram-design-review-2026-10.md) · [Adoption plan](research/diagram-design-adoption-plan-2026-10.md) · [PowerPoint visual specification](research/diagram-design-visual-spec-2026-10.md) · [Implementation report](research/diagram-design-implementation-2026-10.md) — comparison, implemented diagrams, validation evidence and remaining Office acceptance (24–25 October 2026; Russian)
