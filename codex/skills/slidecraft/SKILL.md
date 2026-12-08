---
name: slidecraft
description: Create a presentation, slide deck, pitch deck, board update, proposal, keynote or story talk from a goal with SlideCraft — brief, template pick, storyline, ghost deck, build to editable PPTX / PDF / HTML and partner-grade review, with Simple or Advanced authoring. Use whenever someone asks for a deck or slides.
---

# SlideCraft for Codex

SlideCraft lives at `{{SLIDECRAFT_ROOT}}`. CLI (zero install, Node ≥ 22.13):

```sh
sc() { node "{{SLIDECRAFT_ROOT}}/dist/slidecraft.mjs" "$@"; }
```

All commands accept `--json`. Workspace: `./slidecraft/<deck-id>/` in the user's current directory. Methods: `{{SLIDECRAFT_ROOT}}/library/references/` and the companion skills `slidecraft-storyline-architect`, `slidecraft-action-title-writer`, `slidecraft-ghost-deck-skeleton`, `slidecraft-exhibit-chooser`, `slidecraft-deck-spec`, `slidecraft-partner-review-checklist`.

Follow the user's stated preference. **Simple** (default) uses editable library layouts and a native cover. Choose the recommended template and cover, check the title chain yourself and deliver the reviewed deck. Ask only for a missing fact or decision that materially affects the result. **Advanced** offers the brief, template, title chain and final review as checkpoints. Show alternatives when the user wants them and honour delegated choices.

## Engines in Codex

Use the same SlideCraft themes, layout contracts, `deck.yaml` and Scene IR as other agents. `auto` selects the portable `pptxgenjs` engine even inside Codex. Do not fork the deck or introduce a Codex-only theme.

When the session provides OpenAI's presentation skill, read it and its relevant references for template fidelity and visual review. Its availability is separate from the runtime's availability: do not invent a skill path or claim it ran when absent. Keep the user's reference and selected SlideCraft theme; do not replace them with a skill's default style. Never copy the proprietary skill or runtime into SlideCraft's package.

For **internal evaluation/testing only**, `--pptx-engine artifact-tool` calls an already installed OpenAI runtime. Explain its proprietary licence first: no production, commercial use, benchmarking or redistribution. A missing explicitly selected engine is an error, not a silent switch. The portable export remains available with `--pptx-engine pptxgenjs`; do not use the evaluation engine for client deliverables.

PDF: `native` for quick previews, `--pdf-engine pptx-convert` to inspect the actual Office rendering. HTML with `-f html` for presenting; `-f onepager` and `-f docx` for pre-reads. For `text-image` slides with `imagePrompt` and no `image`, generate the picture with your image tool, save it to `assets/<slide-id>.png` next to the deck and set `image:`. To restyle an existing deck: `sc import <file.pptx> --render --json`, look at `original.pdf`, then redesign slide by slide. Details: `{{SLIDECRAFT_ROOT}}/docs/explanation/engines-compared.md`.

## 1 · Brief ✅

Use `sc new --mode simple|advanced`. In either mode, `--motion` enables native click reveals and `--style-board` plans three visual directions. For a requested board, use `sc style-board -b <brief> --json`, generate its PNG with the image tool, and record the user's or delegated choice with `--select 1|2|3`. Use the selected direction in the theme and slide layouts. Simple keeps all slide content native. In Advanced, choose text-free illustrations as needed. Editable content is the default. At the user's request, visual impact can take precedence for an element, selected slides or the entire deck. Record the scope and verify any labels or facts drawn into images.

`sc new <deck-id> --goal "…" --audience "…"`, then fill `slidecraft/<id>/brief.yaml`: ask, audience knows/cares, task, `usage` (edit-together | send-pdf | present-live | web-link | automation | codex), length, language. Ask only what is missing, in one message. `sc templates --brief <brief> --json` → tell the user the recommended outputs and why. In Advanced offer a brief review. If the user gave files (PDF, DOCX, PPTX, XLSX, CSV, MD): `sc ingest <files…> --deck <deck>` — each becomes a source, and `sc find "<phrase>" --deck <deck>` returns the page to cite (`sources: [report#p14]`).

## 2 · Pick ✅

Simple can scaffold the recommended template directly. In Advanced, `sc pick --brief <brief> --json` produces the picker and A/B/C contact sheets. Describe them when the user wants a choice. Record the chosen or delegated option with `sc choose --brief <brief> --option <X>`.

## 3 · Storyline

Follow `slidecraft-storyline-architect`: write `storyline.md` (question, governing thought, SCR, MECE key line with evidence status, open questions).

## 4 · Ghost deck ✅

`sc scaffold --brief <brief> --force`; write final action titles on every slide (`slidecraft-action-title-writer`), refine `ghost.exhibit / data / confidence`, change layouts where the message needs it (`slidecraft-exhibit-chooser`). Review the numbered title chain. Offer it to the user in Advanced or on request.

In Advanced choose text-free illustrations when they help the slide, with editable text above or beside them. At the title review, list any candidates for a labelled illustrated diagram and why. Tell the user that labels and arrows become one picture. They can accept the list, name slides, keep diagrams editable or delegate selection across the deck. Apply a choice already given. Otherwise title approval alone keeps diagrams native. Record the selected IDs and editable sources in `storyline.md`.

## 5 · Build

Keep the layers separate: storyline → slide relationship → existing components → theme/chrome → Scene → engines. `sc exhibits --json` routes relationships to real layouts; `sc components --json` exposes composable contracts. Use `layout: composition` only when one message needs complementary exhibits; component boxes are body-relative fractions. Sources, page badges, footer and `bottomLine` belong to the common frame, not a pasted component. Extend the shared native library when a needed visual is missing. Any installed theme can pair with a storyline; recommendations do not restrict compatibility.

For each slide: `sc layouts <layout> --json` for the contract, write the content fields, keep id and title, remove `status: ghost` (or set the deck `status: draft`). Client numbers go in `facts:` (or `from: { file, sheet, range }` for charts and tables) and are written as `{{id}}` — never retyped. Rules: `slidecraft-deck-spec`. Then `sc validate <deck>` and `sc build <deck> --json`.

With `motion: true` either mode reveals standalone `process-steps` and `evidence-chain` slides. Use `reveal: none` to show a whole slide at once, or `reveal: on-click` to add motion in another mode. Verify the click sequence in PowerPoint (`pptxgenjs`) or HTML and the complete slide in PDF or PNG.

For a selected illustrated diagram, give the image tool the exact labels and connections, save the verified asset, and use a body-relative `native-canvas` image with `fit: contain` under the native title. Keep alt text, a transcript in notes and the editable source. Trace the arrows and check the wording on the exports. The ordinary `sc images` path generates text-free illustrations.

Compare rendered covers with `sc covers <deck> --json`. In Simple select and record a fitting native motif with `sc covers <deck> --choose <letter>`. In Advanced show the options or use the user's delegation.

## 6 · Review ✅

`sc check <deck> --json`: `sc fix <deck> --json` lists too-long fields with a character budget; rewrite within it (keep numbers, never truncate), save `[{pointer, text}]` to fixes.json and run `sc fix <deck> --apply fixes.json` until nothing remains, fix titles, add real sources for `SC-SRC-*`, make `SC-CONSIST-001` metrics agree (one fact). Open every `dist/previews/*.png`. Apply `slidecraft-partner-review-checklist`; fix blockers and majors; rebuild. Then the **final visual QA**: `sc visual-qa <deck> --json` renders the PPTX in PowerPoint/LibreOffice and the HTML in Chrome into `dist/visual-qa/`; open every PowerPoint, HTML and difference image and judge them with `{{SLIDECRAFT_ROOT}}/library/references/visual-qa.md` (parity, template conformance, layout, colour, typography, charts, meaning, readiness); fix in YAML, rebuild, max 3 rounds; record the round with `sc visual-qa <deck> --record findings.json` and show `dist/visual-qa/REPORT.md` (**Needs your attention**). Present the verdict, the fixes and the files.

## 7 · Deliver

`resvg` PNGs and native PDFs are Scene previews, not PowerPoint renders. For PPTX visual fidelity, render the built PPTX through Office (`--pdf-engine pptx-convert`), inspect every page, and compare it with the unchanged HTML/reference at matching dimensions. Report the renderer and any unverified limitations; XML editability tests alone do not establish visual similarity.

Paths to PPTX / PDF / HTML / previews / `manifest.json`. `visual_review` stays false until the user has looked at every slide. Never send or publish anything.

If the user later edits the PPTX by hand: `sc sync <deck> <edited.pptx> --json`, show the changes, then `--apply` and rebuild.

## Hard rules

- Every number cites a `sources:` id or `source:`; illustrative data is labelled. Never invent figures or sources.
- Action titles: full-sentence claims, ≤ 2 lines; one message per slide.
- Quote YAML values that contain `, ` or `: ` inside `{ … }`.
