/** Drawing object identifiers are scoped to a single PresentationML part. */
export function drawingObjectIds(xml: string): number[] {
  return Array.from(xml.matchAll(/<p:cNvPr\b[^>]*\sid="(\d+)"/g), (match) => Number(match[1]));
}

/** pptxgenjs 4.0.1 allocates table and slide-number IDs independently of other shapes. */
export function resolveGeneratedDrawingIdCollisions(xml: string): string {
  const ids = drawingObjectIds(xml);
  const counts = new Map<number, number>();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  if (counts.size === ids.length) return xml;
  let free = 1;
  // Keep regular shape IDs so their animation and connector references still resolve.
  return xml.replace(
    /<p:cNvPr id="25" name="Slide Number Placeholder 0"\/>|<p:graphicFrame\b[^>]*>[\s\S]*?<\/p:graphicFrame>/g,
    (drawing) => {
      if (drawing.startsWith('<p:graphicFrame') && !/<a:tbl[\s>]/.test(drawing)) return drawing;
      const id = drawingObjectIds(drawing)[0];
      const count = id === undefined ? 0 : (counts.get(id) ?? 0);
      if (id === undefined || count < 2) return drawing;
      while (counts.has(free)) free++;
      counts.set(id, count - 1);
      counts.set(free, 1);
      return drawing.replace(/(<p:cNvPr\b[^>]*\sid=")\d+/, (_, prefix) => `${prefix}${free}`);
    },
  );
}
