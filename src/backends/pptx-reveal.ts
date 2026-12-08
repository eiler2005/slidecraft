import type { SceneSlide } from '../engine/scene.ts';
import { shapeName } from './pptx-a11y.ts';

/** Lower click groups to native PowerPoint effects on the existing editable objects. */
export function addClickReveals(xml: string, slide: SceneSlide): string {
  if (!slide.nodes.some((node) => node.revealStep)) return xml;
  // pptxgenjs writes slide nodes in Scene order before SlideCraft moves the title.
  // The root group comes first and template placeholders, if any, come last.
  const tree = /<p:spTree>([\s\S]*?)<\/p:spTree>/.exec(xml)?.[1] ?? '';
  const shapes = [...tree.matchAll(/<p:cNvPr\b[^>]*\sid="(\d+)"[^>]*>/g)].slice(1);
  const groups = new Map<number, string[]>();
  const textTargets: string[] = [];
  slide.nodes.forEach((node, i) => {
    const { revealStep } = node;
    if (!revealStep) return;
    const shape = shapes[i]?.[1];
    const name = node.kind === 'text' ? shapeName(node, slide.id) : undefined;
    if (!shape || (name && !shapes[i]![0].includes(` name="${name}"`)))
      throw new Error(`Missing PowerPoint reveal target on slide ${slide.id}`);
    if (node.kind === 'text') textTargets.push(shape);
    const group = groups.get(revealStep) ?? [];
    group.push(shape);
    groups.set(revealStep, group);
  });
  let id = 2;
  const par = (children: () => string, delay: number | 'indefinite') =>
    `<p:par><p:cTn id="${++id}" fill="hold"><p:stCondLst><p:cond delay="${delay}"/></p:stCondLst><p:childTnLst>${children()}</p:childTnLst></p:cTn></p:par>`;
  const sequence = [...groups.keys()]
    .sort((a, b) => a - b)
    .map((step) =>
      par(
        () =>
          par(
            () =>
              groups
                .get(step)!
                .map((spid, n) => {
                  const target = `<p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>`;
                  const type = n === 0 ? 'clickEffect' : 'withEffect';
                  return (
                    `<p:par><p:cTn id="${++id}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="${type}">` +
                    '<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>' +
                    `<p:set><p:cBhvr><p:cTn id="${++id}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>${target}<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>` +
                    `<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${++id}" dur="220"/>${target}</p:cBhvr></p:animEffect>` +
                    '</p:childTnLst></p:cTn></p:par>'
                  );
                })
                .join(''),
            0,
          ),
        'indefinite',
      ),
    )
    .join('');
  const timing =
    '<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>' +
    '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>' +
    sequence +
    '</p:childTnLst></p:cTn>' +
    '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>' +
    '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>' +
    '</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>' +
    (textTargets.length
      ? `<p:bldLst>${textTargets.map((spid) => `<p:bldP spid="${spid}" grpId="0"/>`).join('')}</p:bldLst>`
      : '') +
    '</p:timing>';
  // Place timing before any slide extensions, as required by PresentationML.
  const bodyEnd = xml.indexOf('</p:spTree>');
  const at = xml.indexOf('<p:extLst', bodyEnd);
  const end = at < 0 ? xml.lastIndexOf('</p:sld>') : at;
  if (bodyEnd < 0 || end < 0 || xml.includes('<p:timing'))
    throw new Error(`Cannot write timing on slide ${slide.id}`);
  return xml.slice(0, end) + timing + xml.slice(end);
}
