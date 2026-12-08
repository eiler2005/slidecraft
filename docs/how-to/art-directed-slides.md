# Choose where to use generated artwork

In **Advanced**, the assistant can choose text-free pictures wherever they serve the story. Native text and exhibits are the default. At the user’s request, visual impact can take precedence over editability on one element, named slides or the entire presentation. “You decide where, even on every slide” is a complete brief for that choice.

A picture of a pile of paper leaves a separate headline editable. A workflow drawn with its step names and arrows becomes one picture. To revise one of those names, return to its source and replace the image. A whole-slide drawing can include the headline too. The source and notes should retain the claim, labels and citations.

| What the audience needs | What to use | Who chooses |
|---|---|---|
| Recognise a scene, grasp a metaphor or feel a change of pace | A text-free illustration with native slide copy | The authoring agent can choose where it helps |
| Remember a stable process, a few relationships or a conceptual model | An illustrated diagram with short labels inside the image. Keep the slide title and source editable | The user selects slides or delegates the choice |
| Look up a value, compare to scale, revise a diagram, translate the labels or reveal steps during delivery | A native table, chart or diagram, optionally accompanied by a text-free illustration | Follow the brief and the requirements of the exhibit |

## Ask at the title review

Use `slidecraft new "<goal>" --mode advanced` for an illustrated edition. In the ghost deck, `ghost.artwork` identifies candidates to review. The author can choose text-free art across an Advanced deck. A deck-wide style board is available in both modes. [Compare three looks](style-board.md) A labelled drawing requires the user's choice of slides or explicit delegation. [Choose an authoring mode](choose-authoring-mode.md)

During the ghost-deck review, look across the whole deck. Alongside the title chain, recommend the slides where a drawn diagram would explain something better. Give the slide number, title and one reason. Be specific about what the recipient will be able to edit.

> On slide 4, a diagram could show the four approvals around the automated build. The step names and arrows would form one image. The headline would stay editable. Shall I draw slide 4, use other slide numbers, keep all diagrams editable, or pick the slides myself?

| Answer | What happens |
|---|---|
| “Use the recommendations” or “all of those” | Draw the diagrams on the slides just listed. |
| “Slides 4 and 9” | Map those numbers to stable slide IDs while the order is known. Generate labelled diagrams only for that selection. |
| “You choose across the whole deck” | Review every slide against the brief. Choose as many or as few as the story warrants and record why. |
| “Draw this entire presentation, including its type” | Plan each page, retain the text and sources, and verify every drawn word in the final exports. |
| “Keep the diagrams editable” | Build the diagrams natively. Text-free illustrations remain available. |

A general approval of the storyline leaves diagrams editable. An earlier explicit choice or delegation still applies. If the brief requires editable nodes, translation or click reveals, use the native exhibit. When the deck offers no suitable candidate, continue with the ordinary title review. The cover still follows the usual cover picker.

Record the decision and slide IDs in the working `storyline.md` together with the source to draw from. A ghost slide's existing `ghost.exhibit` can carry the proposed treatment. Give the build agent the selected IDs, exact display copy and source relationships. These are authoring decisions and use the existing deck schema.

## Generate a text-free illustration

Specify the subject, the theme materials and the space the text needs. For example, a dark slide about formatting work might request a cobalt glass plate caught between sheets of blank paper on the right, with an uninterrupted navy field on the left. Ask for the image without lettering, numerals, logos or watermarks. Typeset the headline, evidence and captions in SlideCraft.

For a standard picture slot, use `imagePrompt`, `alt` and the normal image command, or save artwork from the agent's image tool and set `image`. A full-page illustration can instead use `native-canvas` with `frame: none`, `coordinateSpace: page`, an image element and native text elements above it. Inspect the final crop and the contrast where the text actually sits. [Image slots and generation](generate-images.md)

## Generate a labelled diagram

1. Keep an editable source slide or referenced source file. Write down the exact display strings in the deck's language, their order, each connection and its direction, and the meaning of any groups or colours. A branch label belongs with its particular arrow. Use the existing `steps`, `nodes` and `edges`, or equivalent source fields, to prepare this brief. For a quantitative exhibit, keep the data, scale and marks in the native chart.
2. Give the image tool the approved strings and relationships plus the desired aspect ratio of the **exhibit area**. Generate the diagram body. Keep the headline, changing values, sources and surrounding explanation as native text. The ordinary `slidecraft images` path adds a text-free photography instruction to its prompts. Use ImageGen directly for a labelled diagram and save the selected asset beside the deck.
3. Use a standard frame with a body-relative `native-canvas` image and `fit: contain` so every label and arrowhead survives export. Describe the sequence or relationships in `alt` and retain a full equivalent in speaker notes. The build reuses the saved asset. If the source changes, update the image and review it against the new source or restore the editable exhibit.

```yaml
- id: how
  layout: native-canvas
  frame: standard
  title: Four reviews keep you in charge
  lead: Choose which review points to direct.
  sources: [overview-reference]
  notes: The sequence is Brief, Template, Storyline, Build, Final review. Each stage leads to the next. The assistant builds the slides. The presenter approves the other four stages.
  elements:
    - kind: image
      x: 0
      y: 0
      w: 100
      h: 100
      path: assets/04-workflow.jpg
      fit: contain
      alt: Brief → Template → Storyline → Build → Final review. The four approval stages share a colour. Build is the automated step.
```

In the example deck, `overview-reference` identifies the source workflow in the deck’s `sources` list.

For a deliberately static title card or whole-slide illustration with lettering, get the same explicit choice about baked-in words. A standalone `native-canvas` with `frame: none`, `coordinateSpace: page` and a single image can fill the page. Store the copy in the alt text and notes. Whole-page lettering has the same editing and search limits as any other image. Aim for 1920 × 1080 or higher for a wide, full-page asset.

## Review the exported slide

Build the PowerPoint, PDF, HTML and previews. Read the actual words from the artwork, then compare them with the source. Trace every connection from its tail to its arrowhead. Check direction, branch labels, grouping, and missing or extra connections, including at normal presentation size. On a text-free illustration, check the crop, accidental lettering and contrast behind the native copy. A matching image in two renderers can carry the same wrong arrow in both.

If anything changes the meaning, correct and regenerate the image or deliver the editable source diagram. Record which treatment shipped in visual QA. A single picture is static and can be replaced as a unit in PowerPoint. Use the native version for step-by-step reveals. [Click reveals](reveal-steps.md)

The 12-slide SlideCraft Overview example includes the deck, source assets, the per-slide choices and the generation prompts. [Open the worked example](../../examples/slidecraft-overview-visuals/README.md)
