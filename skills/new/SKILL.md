---
name: new
description: Create a presentation, slide deck, pitch deck, board update, proposal, keynote or story talk from a goal. Runs the full SlideCraft workflow — brief, template pick, storyline, ghost deck, build to editable PPTX / PDF / HTML, and partner-grade review — with a low-interaction library route or a visual builder. Use whenever someone asks for a deck or slides, even without naming SlideCraft.
argument-hint: "[what the deck must achieve, for whom]"
allowed-tools: Read, Write, Edit, Glob, Grep, AskUserQuestion, Agent, Bash(node ${CLAUDE_PLUGIN_ROOT}/dist/slidecraft.mjs *), Bash(open *), Bash(mkdir *)
---

# SlideCraft — new deck

Follow the user's stated preference. **Simple** (default) uses editable library layouts and a native cover. Choose the recommended template and cover, check the title chain yourself and deliver the reviewed deck. Ask only for a missing fact or decision that materially affects the result. **Advanced** offers the brief, template, title chain and final review as checkpoints. Show alternatives when the user wants them and honour delegated choices.

CLI (zero install): `node "${CLAUDE_PLUGIN_ROOT}/dist/slidecraft.mjs" <command>` — below written as `sc <command>`. All commands accept `--json`.

Workspace: `./slidecraft/<deck-id>/` in the user's current directory (`brief.yaml`, `storyline.md`, `deck.yaml`, `sections/`, `dist/`). Never write client material anywhere else.

## 1 · Brief ✅ CP1

1. `sc new <deck-id> --goal "<goal>" --audience "<who>"` scaffolds `brief.yaml` and a ghost `deck.yaml`.
   Use `sc new --mode simple|advanced`. In either mode, `--motion` enables native click reveals and `--style-board` plans three visual directions. For a requested board, use `sc style-board -b <brief> --json`, generate its PNG with the image tool, and record the user's or delegated choice with `--select 1|2|3`. Use the selected direction in the theme and slide layouts. Simple keeps all slide content native. In Advanced, choose text-free illustrations as needed. Editable content is the default. At the user's request, visual impact can take precedence for an element, selected slides or the entire deck. Record the scope and verify any labels or facts drawn into images.
2. Fill `brief.yaml` from what the user said ($ARGUMENTS) and their materials. Ask only what is missing, in **one** AskUserQuestion round (max 4 questions):
   - **Decision / ask** — what should the audience decide or do?
   - **Audience** — who, what they already accept, what they worry about.
   - **What will you do with the deck?** → `usage`: `edit-together` (default), `send-pdf`, `present-live`, `web-link`, `automation`, `codex`.
   - Length, language, brand footer if relevant.
3. Run `sc templates --brief slidecraft/<id>/brief.yaml --json` and tell the user, in two lines, the recommended outputs and engines with the reason (from `output.rationale`). Details: `${CLAUDE_PLUGIN_ROOT}/docs/how-to/choose-output-engine.md`.
4. In Advanced, offer a brief review and apply any decisions the user has already delegated.

## 2 · Pick a template ✅ CP2

In Simple, `sc scaffold --brief … --force` uses the recommended template. In Advanced use the `pick` skill and `sc choose --brief … --option <A|B|C>`. Record a delegated choice yourself.

## 3 · Storyline (Opus)

Delegate to the **deck-strategist** agent: give it the brief path, the chosen storyline id and the materials. It writes `storyline.md` (governing thought, SCR, key line, MECE check) and runs `sc scaffold --brief … --force` then rewrites `deck.yaml` titles as action titles with ghost exhibits. Method: `storyline-architect` and `ghost-deck-skeleton` skills.

## 4 · Ghost deck ✅ CP3

Review the governing thought and numbered titles. Show them in Advanced when the user wants to steer. If a labelled illustration would clarify a stable process or relationship, include the candidate slide numbers and one reason each. Explain that the drawn labels and arrows become one static picture. Offer the proposed slides, selected numbers, native diagrams, or delegated choice across the deck. Honour an earlier explicit choice. Title approval alone keeps diagrams native. In Advanced the agent can choose text-free illustrations. Record selected IDs and source exhibits in `storyline.md` for the slide writers. `sc build slidecraft/<id>/deck.yaml -f png` renders the ghost slides.

## 5 · Build (Sonnet, parallel)

Split slides by section. Give each **slide-writer** the deck path, slide IDs, layout contracts (`sc layouts <id> --json`), brief and materials. For selected illustrated diagrams, pass the slide IDs and editable sources recorded at title review, plus the approved local asset when available. Each writer produces `slidecraft/<id>/sections/<section>.yaml` as a list of complete slides. Replace the corresponding ghost slides in `deck.yaml` with `- include: sections/<section>.yaml` entries and set `status: draft` before building.

`sc build slidecraft/<id>/deck.yaml --json` (formats/engines from the brief's output plan; flags `--pptx-engine`, `--pdf-engine`).

**Cover choice.** Run `sc covers <deck> --json`, compare the alternatives for message, theme, title legibility and image quality, and record the selection with `sc covers <deck> --choose <A|B|C>`. In Simple select the best native motif. In Advanced show the options when the user wants control, or choose within their delegation. Use stock pictures only when the brief calls for them.

## 6 · Review ✅ CP4

Use the `review` skill procedure:
1. `sc check … --json` → if any `SC-FIT-*`, `SC-TITLE-*`, `SC-SRC-*`: launch **copy-fitter** with the diagnostics (it edits only the pointed fields). Rebuild. Max 3 rounds.
2. Launch **partner-reviewer** with the deck and PNG previews (`dist/previews/`). It returns Blockers / Majors / Minors.
3. Fix blockers and majors (yourself or via slide-writer), rebuild, re-check.
4. **Visual QA (final LLM stage).** Run the `visual-qa` skill: `sc visual-qa … --json`, the **visual-reviewer** agent judges every PowerPoint/HTML/difference image (parity, template, layout, colour, typography, charts, meaning, readiness), you fix and rebuild (max 3 rounds), and `--record` writes `dist/visual-qa/REPORT.md`.
5. Look at every image yourself, then present: verdict, top fixes made, the report's **Needs your attention** list, file list. Ask for approval or changes.

## 7 · Deliver

Give paths to PPTX / PDF / HTML / previews and `manifest.json`. Remind: `visual_review: false` until a human has looked at every slide. Never publish or send anything.

## Rules

- Action titles: full-sentence claims, ≤ 2 lines, the body proves the title (`action-title-writer`).
- Every number has a source (`sources:` ids or `source:`); mark illustrative data `illustrative: true`. Never invent figures — ask, or mark the slide speculative.
- Respect capacity: fix overflow by rewriting, never by shrinking below the theme minimum (the engine refuses anyway).
- Quote YAML values that contain `, ` or `: ` inside `{ … }` flow maps.
- If a proprietary engine (`artifact-tool`) is chosen, tell the user its license is internal-evaluation only.
