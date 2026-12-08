# Start here

[На русском](start-here.ru.md)

> **Audience:** first-time users · **Prerequisites:** an assistant that can run commands and Node ≥ 22.13 · **Last reviewed:** 2026-12-08

Bring the decision, the audience and your sources. In Simple mode your assistant takes care of design choices. In Advanced you can shape the look at each stage.

## 1. Install it once

| Your assistant | Do this |
|---|---|
| Claude Code | `/plugin marketplace add eiler2005/slidecraft`, then `/plugin install slidecraft@slidecraft` |
| OpenAI Codex | `npm i -g @eiler2005/slidecraft`, then `slidecraft codex install` |
| Cursor, Gemini CLI, Aider, others | Clone the repo and tell the assistant to follow `AGENTS.md` — see [use with any agent](how-to/use-with-any-agent.md) |
| No assistant, or a script | `npx @eiler2005/slidecraft --help` — nothing to clone |

## 2. Say what the deck must achieve

One or two sentences are enough. Name the audience and what you need from them. A good request answers *who decides what, by when*:

| Instead of | Say |
|---|---|
| "Make a deck about Germany" | "The board should approve a partner-led entry into Germany at the 14 November meeting; they will read it as a PDF" |
| "Status update slides" | "Steering committee update for the ERP programme: we are on budget but six weeks late and need two decisions" |
| "Pitch deck" | "Seed pitch for investors: we turn idle truck space into same-day freight; we are raising €2M" |
| "Slides for my talk" | "A 15-minute conference talk on how our finance team closes the books in a morning instead of five days" |

Include numbers, documents or a company template if you have them. Add one sentence about how you will use the deck.

| What you could say | What the assistant does |
|---|---|
| “We’ll update the numbers on Tuesday. Choose the template for us.” | **Simple.** Builds with native text, tables, charts and diagrams. |
| “Give our launch a distinctive visual identity. You can decide which pages to draw.” | **Advanced.** Directs the artwork across the whole deck within that scope. |
| “Show me three visual styles first. Keep the final deck fully editable.” | **Simple + style board.** Shows the cover and an analytical slide in three looks, then applies the choice to native objects. |
| “I’ll explain the five handoffs live. Reveal each one as I speak.” | **Either mode + motion.** The handout includes all five. |

[Compare the modes on one slide](how-to/choose-authoring-mode.md) · [Browse the style board](how-to/style-board.md)

## 3. Decide how much you want to direct

Simple picks a storyline, library theme and native cover for you. The assistant asks when a missing fact or decision would change the deck. In Advanced you can review the brief, compare templates and covers, approve the title chain and inspect the finished slides. You can also say “choose for me” once. If you request visual priority, state whether it covers an element, certain slides or the whole deck. An optional style board adds one design choice in either workflow.

## 4. Get your files

They land in `slidecraft/<your-deck>/dist/`:

- `<deck>.pptx` — editable PowerPoint: real text, tables and charts;
- `<deck>.pdf` — for sending;
- `previews/` — an image of every slide;
- and, if you asked for them: `<deck>.html` for presenting from a browser, `<deck>-onepager.pdf` for a one-page summary, `<deck>.docx` for a Word pre-read.

## 5. Change it

Two ways, and both are fine:

- **Edit the PowerPoint.** Change native text, chart data and tables directly. Replace a drawn diagram as a picture, or update its editable source and regenerate it.
- **Ask the assistant**: *"Make slide 4 a waterfall from FY25 to FY28"*, *"Shorten the titles on slides 6–8"*, *"Add a slide on risks with owners"*. It edits `deck.yaml` and rebuilds, and the checks run again.

## Next

- [What you can do with SlideCraft](features.md) — every capability, by job to be done
- [Example library](examples.md) — finished decks and source files
- [Apply your brand](how-to/apply-brand.md) — your template, colours, fonts and logo
- [Import an existing PowerPoint](how-to/import-pptx.md) — restyle an old deck
