# Use SlideCraft from OpenAI Codex

> **Audience:** Codex users · **Prerequisites:** Codex CLI, Node ≥ 22.13 · **Last reviewed:** 2026-10-11

## Install the skills

```sh
npm install -g @eiler2005/slidecraft
slidecraft codex install
```

Or from a clone: `git clone https://github.com/eiler2005/slidecraft && node slidecraft/dist/slidecraft.mjs codex install`.

This writes seven skills into `$CODEX_HOME/skills` (default `~/.codex/skills`): `slidecraft` (the workflow orchestrator for Codex) and the method skills `slidecraft-storyline-architect`, `slidecraft-action-title-writer`, `slidecraft-ghost-deck-skeleton`, `slidecraft-exhibit-chooser`, `slidecraft-deck-spec`, `slidecraft-partner-review-checklist`. They point at the installed package (or your checkout). Re-run `slidecraft codex install` after `npm update -g @eiler2005/slidecraft` or after moving a checkout. Remove with `codex uninstall`.

## Use

```text
codex "Using SlideCraft, make a 5-slide board update that …"
```

Ask for Simple to get an editable library deck with few questions, or Advanced to direct the visuals. You can give art priority for individual elements, slides or the whole deck. Codex uses the standard `pptxgenjs` exporter. Both modes support a GPT style board and native click reveals. [Authoring modes](choose-authoring-mode.md) · [Style boards](style-board.md) · [Optional evaluation adapter](use-codex-engine.md)

## Verified

A full non-interactive run (`codex exec`, model `gpt-5.6-sol`) produced a five-slide deck with zero diagnostics using the artifact-tool engine; the issues it surfaced (missing `--json` on `new`, scaffold ignoring the slide budget, YAML comma hints, a panel-overflow blind spot) are fixed in the CLI.

Other agents: point them at [`AGENTS.md`](../../AGENTS.md).
