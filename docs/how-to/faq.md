# FAQ

> **Audience:** everyone · **Last reviewed:** 2026-10-10

**What can I edit?** SlideCraft uses editable PowerPoint objects by default. If you ask for visual impact to take priority, a diagram, a full slide or a whole edition can be drawn as pictures. You choose the scope or delegate it. Edit native objects directly and replace a drawing as one image. PDF readers can search and select native text. [Compare the modes](choose-authoring-mode.md)

**Will my text overflow in PowerPoint?** SlideCraft measures with fonts metric-compatible with Arial, Georgia and Times New Roman and was calibrated against PowerPoint: 98.6% identical line breaks and no case where PowerPoint needed more lines. Fonts must be installed on the viewing machine.

**Can I try a visual style before building the slides?** Yes. Ask for a GPT Image style board in any mode. Compare three directions on a cover and an evidence page. Adopt its palette, type hierarchy and composition across the deck. [Style boards](style-board.md)

**Can I combine artwork and motion?** Yes. Set `motion: true` in either mode and use `reveal: none` or `on-click` on eligible native exhibits. A single picture displays as one object. [Playback](reveal-steps.md)

**Can I use my company template?** `slidecraft theme import` accepts a PowerPoint template or deck. Both modes can use the resulting theme. [Apply your brand](apply-brand.md)

**Does it make up numbers?** No. Every number must cite a source; illustrative data is labelled; agents are instructed to ask rather than invent.

**Do I need Claude Code?** No. The CLI and `AGENTS.md` work with any agent or by hand.

**When is a service contacted?** A build with local inputs and saved assets runs locally. Stock search sends queries to the provider. Image generation sends the prompt and any submitted references to the chosen service. [Data handling](../reference/privacy.md)

**Why not Google Slides?** Not yet. PPTX imports into Google Slides; native export is on the wish list.

**Is artifact-tool required?** No. It is an optional engine for Codex users and is proprietary; the default engines are open-source libraries bundled with SlideCraft.

**Which languages?** Any language whose characters exist in the bundled fonts — Latin, Greek and Cyrillic today.
