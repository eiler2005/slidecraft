# What you can do with SlideCraft

> **Audience:** people preparing decks for decision-makers · **Last reviewed:** 2026-12-08

Choose **Simple** for an editable library deck with few questions. Choose **Advanced** to direct illustrations, select covers and decide where art takes priority. Add a GPT style board or motion to either. [Compare the modes on slide 4](how-to/choose-authoring-mode.md) · [Explore three looks](how-to/style-board.md)

## Make the deck

| You want to | SlideCraft does | Ask for it |
|---|---|---|
| Start from a goal, not a blank slide | Turns two sentences into a brief, a storyline and a ghost deck of action titles for you to approve | "Make a deck: the board should approve…" |
| Use the right structure for the task | 14 storylines: strategy recommendation, executive update, client proposal, business case, pitch, product overview, case study, research readout, kickoff, post-mortem, training, sales QBR, investment memo, story talk | "It's a business case for the CFO" |
| Show each point the right way | 73 slide types chosen from what the title claims: charts, waterfalls, 2×2s, options tables, issue trees, timelines, risk matrices, org charts, RACI, maturity models and more | "Show the options side by side", or let it choose |
| Explain a system, flow or customer experience | Native heatmaps, treemaps, Sankey flows, architecture deltas, swimlanes, sequence/state diagrams, ER/UML models, journeys and blueprints; bounded contracts keep the slide readable | "Show the handoffs between teams"; [diagram guide](how-to/create-diagrams.md) |
| Reuse an existing diagram | Imports a bounded Mermaid, draw.io or Excalidraw subset into editable native layouts, with a report of preserved and omitted meaning | `import-diagram input.mmd -o imported-diagram` |
| Use the classic frameworks | SWOT with implications, Porter's five forces, PESTEL, the business model canvas | "Do a five-forces view of German freight" |
| Show numbers the way consultants do | Bubble charts and growth-share portfolios, marimekko market maps, tornado sensitivity charts, football-field valuation ranges | "Which assumptions move the NPV most?" |
| Bring your own material | Reads your PDFs, Word files, old decks and spreadsheets, and registers each as a source; flags what is missing instead of inventing it | "Use the annual report and the model" |
| Use the numbers in your spreadsheet | Charts and tables read straight from Excel or CSV; each number is defined once and used everywhere — change the file, rebuild, every slide updates | "Take the chart from the Plan sheet" |
| Get pictures for story slides | Uses your photos, or generates an image from a description (with an image API key, or inside Codex) | "Add a photo of a busy market for slide 3" |
| Choose where a drawn diagram adds impact | The assistant chooses text-free art and suggests slides for labelled diagrams at title review. You can pick slides or delegate the choice | "Choose the illustrations and suggest which workflows to draw." [Worked example](../examples/slidecraft-overview-visuals/README.md) |
| Make a one-off creative slide | Freeform HTML slides for keynotes, checked like every other slide | "Design a custom visual for the turning point" |

## Make it look right

| You want to | SlideCraft does | Ask for it |
|---|---|---|
| A professional look straight away | 7 independently selectable themes, including Editorial Fintech | Accept the recommendation or choose a theme |
| Your company's look | Imports your PowerPoint template: colours, fonts, logo, background art and layouts. PowerPoint files are built inside your template | "Use our brand template" |
| A deck people can still edit | Native text boxes, tables and charts can be revised. In an illustrated exhibit, the labels inside the image travel with the picture | “Keep the diagram labels editable” |
| Text that fits | Every line is measured as PowerPoint will show it; nothing overflows or shrinks into unreadable type | Built in |
| Larger type for a live talk | `readability: present` raises the type floor; dense content must be shortened or split when it no longer fits | Set it in `deck.yaml`; default `report` preserves the theme |

## Trust the content

| You want to | SlideCraft does |
|---|---|
| A clear argument | Answer first; one claim per slide; titles that read as a storyline |
| Every number traceable | Sources on every slide that shows a number — down to the page ("Annual report 2025, p. 14") — with links in PDF and PowerPoint |
| The same number everywhere | A check flags a metric that shows €40M on one slide and €42M on another |
| A second pair of eyes | A partner-style review of the title chain and every slide before you send |
| Accessible files | Slide titles, alt text for pictures and charts, and colour contrast are checked; the PDF is tagged for screen readers |

## Send and present

| You need | You get |
|---|---|
| A deck the team will edit | PowerPoint (`.pptx`) |
| Something to send to a board | A PDF that matches the PowerPoint, optionally rendered by PowerPoint itself |
| A pre-read for people who will not open slides | A Word memo with the titles as headings, plus a one-page summary of the whole argument |
| To present from a browser or share a link | A single-file HTML deck with presenter notes |
| To explain a sequence live | Enabling motion reveals standalone process steps and evidence chains in PowerPoint and HTML. PDF and PNG show the full sequence. [Playback guide](how-to/reveal-steps.md) |
| A printed version | The same deck in A4 |

## Reuse and improve

| You want to | SlideCraft does | Ask for it |
|---|---|---|
| Restyle an old deck | Imports a PowerPoint, looks at the original slides, rewrites the titles as claims and rebuilds the charts from the data | "Restyle board-q3.pptx in our template" |
| Change one thing quickly | Edits only what you ask, then re-checks the whole deck | "Make slide 5 a waterfall" |
| Keep edits made in PowerPoint | Reads the edited PPTX and writes the changed titles, bullets and notes back into the deck, so a rebuild keeps them | "Bring back the edits from the partner's file" |
| Fix text that is too long | Tells the assistant exactly how many characters each field may have and applies the rewrites | Happens in the review |
| Start from a worked example | Complete [examples](examples.md), including synthetic light and dark diagram galleries, to copy | "Use the executive update example as a start" |

## Work where you work

| You use | How |
|---|---|
| Claude Code | A plugin with skills and specialised agents |
| OpenAI Codex | Installable skills |
| Claude Desktop, Cursor, VS Code, Windsurf, Gemini CLI | An MCP server; `npx @eiler2005/slidecraft install` connects every app it finds |
| Aider and other assistants | The same workflow via `AGENTS.md` |
| No assistant | Write `deck.yaml` yourself and build it |

The diagram additions and `readability` setting are part of SlideCraft 0.8.0. New diagrams export as editable shapes and text, rather than Office charts with an embedded data sheet. Office rendering remains subject to actual-render verification; [current evidence and limits](research/diagram-design-implementation-2026-10.md).

Source-available under the PolyForm Shield licence: free to use, also at work and for clients; not to be resold or offered as a competing product. SlideCraft runs on your machine and sends nothing anywhere; your AI assistant sees what you give it.
