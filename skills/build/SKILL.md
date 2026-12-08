---
name: build
description: Fill a SlideCraft ghost deck with content and render it to PPTX, PDF, PNG previews and HTML with the chosen engines.
argument-hint: "[path to deck.yaml] [--format pptx,pdf,png,html]"
disable-model-invocation: true
allowed-tools: Read, Write, Edit, Glob, Agent, Bash(node ${CLAUDE_PLUGIN_ROOT}/dist/slidecraft.mjs *)
---

# Build the deck

`sc` = `node "${CLAUDE_PLUGIN_ROOT}/dist/slidecraft.mjs"`. Deck: $ARGUMENTS.

1. **Contracts.** `sc layouts --json` gives every layout's JSON Schema, limits and an example. Writers must stay within `maxLength` / `maxItems`.
2. **Fill in parallel.** Group ghost slides by `tracker` (section). Give each **slide-writer** the deck path, slide IDs, brief, materials and layout contracts. For a selected illustrated diagram, include the decision in `storyline.md`, the editable source and the saved artwork when available. Each writer produces `sections/<section>.yaml` with complete slides that keep their `id`.
3. **Assemble.** In `deck.yaml`, replace each section's ghost slides with `- include: sections/<section>.yaml`; set deck `status: draft`.
4. **Validate.** `sc validate <deck> --json` — fix every `SC-SPEC-*` at its pointer (typos, unknown source ids, YAML commas inside `{ }`).
5. **Cover choice.** Compare `sc covers <deck> --json` options for fit, legibility and message. Simple selects the best native motif. Advanced lets the user choose or delegate. Record the choice with `sc covers <deck> --choose <letter>`.
6. **Cover, pictures, icons and language.** Stock photos: `imageQuery` + `sc images <deck> --stock --list`, look at the candidates, `--pick N`. Icons: `icon:` on every key point or step, or none (`sc icons`). Give the cover a visual: `art: auto` (or the motif that fits the topic) or `image:` / `imagePrompt:` (then `sc images`). Check `language:` is the deck language — labels, numbers and proofing follow it. Guide: `${CLAUDE_PLUGIN_ROOT}/docs/how-to/design-the-cover.md`.
   - Choose text-free illustrations where they support the message. For a diagram selected at title review, give the image tool the exact strings and directed connections. Attach the saved asset beneath a native title, use `fit: contain`, and write its textual equivalent in alt text and notes. Keep the native source for edits and for fallback if the resulting image distorts the meaning.
7. **Optional live reveal.** In either authoring mode, `motion: true` enables reveals on standalone `process-steps` and `evidence-chain` slides. Use `reveal: none` where readers need to see all items together, or `reveal: on-click` for a native exhibit in another mode. Use `pptxgenjs` for PowerPoint motion or present the HTML. Verify playback and the complete static output.
8. **Render.** `sc build <deck> --json` (outputs from `output:` in deck.yaml; override with `-f`, `--pptx-engine`, `--pdf-engine`). Engines and when to use them: `${CLAUDE_PLUGIN_ROOT}/docs/how-to/choose-output-engine.md`. `sc doctor` shows what is installed.
9. Continue with the `review` skill. Never hand over a deck that has not been reviewed.

Outputs land in `<deck dir>/dist/`: `<id>.pptx`, `<id>.pdf`, `<id>.html`, `previews/NN-<slide>.png`, `manifest.json` (engines, sha256, checks, limitations).
