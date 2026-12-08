/**
 * SlideCraft as an MCP server (stdio): build decks from Claude Desktop, Cursor, VS Code,
 * Windsurf, Gemini CLI or any MCP client.
 *
 *   { "mcpServers": { "slidecraft": { "command": "npx", "args": ["-y", "@eiler2005/slidecraft", "mcp"] } } }
 *
 * Each tool runs the same CLI with --json, so behaviour matches the command line exactly.
 * Decks live in a workspace folder (SLIDECRAFT_WORKSPACE, default ~/SlideCraft), one folder
 * per deck. `preview_slide` returns the slide as an image so the assistant can look at it.
 */
import { spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { isAbsolute, join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { VERSION } from '../paths.ts';
import { MODES } from '../spec/mode.ts';

type Json = Record<string, unknown>;
type Content = { type: 'text'; text: string } | { type: 'image'; data: string; mimeType: string };

export const workspace = () =>
  resolve(process.env.SLIDECRAFT_WORKSPACE ?? join(homedir(), 'SlideCraft'));

/** A deck by folder name in the workspace, a deck folder, or a path to deck.yaml. */
function deckPath(deck: string): string {
  const p = isAbsolute(deck) ? deck : resolve(workspace(), deck);
  return /\.ya?ml$/i.test(p) ? p : join(p, 'deck.yaml');
}
const briefPath = (deck: string) => join(deckPath(deck), '..', 'brief.yaml');

/** Run the CLI in a child process (same Node, same loader) and return its output. */
function cli(args: string[]): { ok: boolean; out: string } {
  const r = spawnSync(process.execPath, [...process.execArgv, process.argv[1]!, ...args], {
    encoding: 'utf8',
    cwd: workspace(),
    env: { ...process.env, NO_COLOR: '1' },
    maxBuffer: 64 * 1024 * 1024,
  });
  const out = `${r.stdout ?? ''}${r.status ? `\n${r.stderr ?? ''}` : ''}`.trim();
  return { ok: r.status === 0, out: out || (r.status ? `exit ${r.status}` : 'done') };
}

const text = (t: string): Content[] => [{ type: 'text', text: t }];

const GUIDE = `SlideCraft makes consulting-grade decks: answer first, action titles, the right exhibit, sources on every number, a partner-style review.

Use the preferences already in the request. Simple is the default: fill the brief, scaffold the recommended library template, compare and choose a native cover, write the slides and deliver the reviewed deck. Ask only for a missing decision or source that changes the result. Advanced offers the user the brief, template, title chain and review; honour delegated choices.
1. new_deck(goal, audience, mode, motion, styleBoard). Motion and a deck-wide GPT style board are independent options in both modes. With a board, show three directions, take a choice or choose for the user if delegated; style_board(deck, select) records it.
2. suggest_templates(deck). Simple can scaffold directly. For Advanced, choose_template(deck, option) records A/B/C or a named theme and storyline.
3. scaffold(deck), then read_deck/write_deck. Write a claim for each title. In Advanced, choose text-free illustrations as needed. For a drawing with content inside it, describe which labels or objects become pixels and ask once about scope if the user has not already chosen it. A request can cover an element, named slides, the whole deck or delegate placement. Keep an editable source, image alt text and a transcript for factual diagrams.
4. Compare and record a cover with cover_options. Fill native exhibits with list_layouts, write_deck and check. Use facts for client numbers and cite their source. Preview every slide, verify rendered labels, arrows and figures against the source, then build and give the user the file paths. PowerPoint and HTML support click reveals on eligible native exhibits. PDF shows the complete slide.
If the user edited the PPTX by hand, sync_pptx brings the text back before the next build.
Never invent numbers or sources; flag gaps instead.`;

interface Tool {
  name: string;
  description: string;
  inputSchema: Json;
  run: (a: Json) => Promise<Content[]> | Content[];
}

const s = (description: string) => ({ type: 'string', description });
const obj = (properties: Json, required: string[] = []) => ({
  type: 'object',
  properties,
  required,
});

export const TOOLS: Tool[] = [
  {
    name: 'list_exhibits',
    description:
      'Route the intended relationship (comparison, process, architecture, bridge) to existing layout contracts. Storyline and theme are independent choices.',
    inputSchema: obj({ relationship: s('Optional semantic relationship id') }),
    run: (a) =>
      text(cli(['exhibits', ...(a.relationship ? [String(a.relationship)] : []), '--json']).out),
  },
  {
    name: 'list_components',
    description:
      'Existing native body exhibits with schemas and examples. Assemble complementary exhibits using layout: composition; keep title, sources and page numbering in the shared frame.',
    inputSchema: obj({ layout: s('Optional component/layout id') }),
    run: (a) => text(cli(['components', ...(a.layout ? [String(a.layout)] : []), '--json']).out),
  },
  {
    name: 'guide',
    description:
      'How to make a deck with SlideCraft: the Simple or Advanced workflow, options and review rules. Call this first.',
    inputSchema: obj({}),
    run: () => text(`${GUIDE}\n\nWorkspace: ${workspace()}`),
  },
  {
    name: 'list_decks',
    description: 'Decks in the workspace',
    inputSchema: obj({}),
    run: () => {
      const ws = workspace();
      const decks = existsSync(ws)
        ? readdirSync(ws).filter((d) => existsSync(join(ws, d, 'deck.yaml')))
        : [];
      return text(decks.length ? decks.join('\n') : 'No decks yet — use new_deck.');
    },
  },
  {
    name: 'new_deck',
    description:
      'Start a deck from a goal in plain words; creates brief.yaml and deck.yaml in the workspace',
    inputSchema: obj(
      {
        goal: s('What the deck must achieve, e.g. "The board approves entry into Germany"'),
        audience: s('Who it is for'),
        mode: {
          type: 'string',
          enum: MODES,
          description: 'Simple editable library deck (default) or Advanced visual builder',
        },
        motion: { type: 'boolean', description: 'Click reveals on eligible slides in either mode' },
        styleBoard: {
          anyOf: [{ type: 'boolean' }, { type: 'string', minLength: 1, maxLength: 400 }],
          description: 'Compare three deck-wide visual directions, optionally naming one',
        },
      },
      ['goal'],
    ),
    run: (a) => {
      mkdirSync(workspace(), { recursive: true });
      if (a.motion !== undefined && typeof a.motion !== 'boolean')
        throw new Error('motion must be boolean');
      if (
        a.styleBoard !== undefined &&
        typeof a.styleBoard !== 'boolean' &&
        typeof a.styleBoard !== 'string'
      )
        throw new Error('styleBoard must be a boolean or a direction string');
      const result = cli([
        'new',
        String(a.goal),
        '--dir',
        workspace(),
        ...(a.audience ? ['--audience', String(a.audience)] : []),
        ...(a.mode !== undefined ? ['--mode', String(a.mode)] : []),
        ...(a.motion ? ['--motion'] : []),
        ...(typeof a.styleBoard === 'string'
          ? [`--style-board=${a.styleBoard}`]
          : a.styleBoard
            ? ['--style-board']
            : []),
        '--json',
      ]);
      if (!result.ok) throw new Error(result.out);
      return text(result.out);
    },
  },
  {
    name: 'suggest_templates',
    description:
      'Three template options (storyline × theme) and recommended outputs for the deck brief',
    inputSchema: obj({ deck: s('Deck folder name or path') }, ['deck']),
    run: (a) => text(cli(['templates', '-b', briefPath(String(a.deck)), '--json']).out),
  },
  {
    name: 'style_board',
    description: 'Plan three visual directions or record one in the brief',
    inputSchema: obj(
      { deck: s('Deck folder name or path'), select: { type: 'integer', enum: [1, 2, 3] } },
      ['deck'],
    ),
    run: (a) => {
      const result = cli([
        'style-board',
        '-b',
        briefPath(String(a.deck)),
        ...(a.select !== undefined ? ['--select', String(a.select)] : []),
        '--json',
      ]);
      if (!result.ok) throw new Error(result.out);
      return text(result.out);
    },
  },
  {
    name: 'choose_template',
    description: 'Record the chosen option (A, B or C) or an explicit storyline and theme',
    inputSchema: obj(
      {
        deck: s('Deck folder name or path'),
        option: s('A, B or C'),
        storyline: s('storyline id'),
        theme: s('theme id'),
      },
      ['deck'],
    ),
    run: (a) =>
      text(
        cli([
          'choose',
          '-b',
          briefPath(String(a.deck)),
          ...(a.option ? ['--option', String(a.option)] : []),
          ...(a.storyline ? ['--storyline', String(a.storyline)] : []),
          ...(a.theme ? ['--theme', String(a.theme)] : []),
        ]).out,
      ),
  },
  {
    name: 'cover_options',
    description: 'Render candidate covers or record A, B or C in the draft deck',
    inputSchema: obj(
      { deck: s('Deck folder name or path'), choose: { type: 'string', enum: ['A', 'B', 'C'] } },
      ['deck'],
    ),
    run: (a) => {
      const result = cli([
        'covers',
        deckPath(String(a.deck)),
        ...(a.choose ? ['--choose', String(a.choose)] : []),
        '--json',
      ]);
      if (!result.ok) throw new Error(result.out);
      return text(result.out);
    },
  },
  {
    name: 'scaffold',
    description: 'Create the ghost deck (one slide per storyline slot) from the chosen template',
    inputSchema: obj({ deck: s('Deck folder name or path') }, ['deck']),
    run: (a) => text(cli(['scaffold', '-b', briefPath(String(a.deck)), '--force']).out),
  },
  {
    name: 'read_deck',
    description: 'The deck.yaml text',
    inputSchema: obj({ deck: s('Deck folder name or path') }, ['deck']),
    run: (a) => text(readFileSync(deckPath(String(a.deck)), 'utf8')),
  },
  {
    name: 'write_deck',
    description: 'Replace deck.yaml with new YAML, then validate it and return the diagnostics',
    inputSchema: obj({ deck: s('Deck folder name or path'), yaml: s('The complete deck.yaml') }, [
      'deck',
      'yaml',
    ]),
    run: (a) => {
      const p = deckPath(String(a.deck));
      writeFileSync(p, String(a.yaml));
      return text(cli(['validate', p, '--json']).out);
    },
  },
  {
    name: 'list_layouts',
    description:
      'Slide layouts and their content contracts (JSON Schema with limits and an example). Pass a layout id for one.',
    inputSchema: obj({ layout: s('layout id, e.g. chart-takeaway') }),
    run: (a) => text(cli(['layouts', ...(a.layout ? [String(a.layout)] : []), '--json']).out),
  },
  {
    name: 'check',
    description:
      'Lay out the deck and run every check (fit, titles, sources, consistency, contrast); no files written',
    inputSchema: obj({ deck: s('Deck folder name or path') }, ['deck']),
    run: (a) => text(cli(['check', deckPath(String(a.deck)), '--json']).out),
  },
  {
    name: 'fix_tasks',
    description: 'Fields that are too long, each with an exact character budget',
    inputSchema: obj({ deck: s('Deck folder name or path') }, ['deck']),
    run: (a) => text(cli(['fix', deckPath(String(a.deck)), '--json']).out),
  },
  {
    name: 'apply_fixes',
    description: 'Write rewrites by JSON pointer (comments kept) and re-check',
    inputSchema: obj(
      {
        deck: s('Deck folder name or path'),
        fixes: {
          type: 'array',
          items: obj({ pointer: s('/slides/N/field'), text: s('new text') }, ['pointer', 'text']),
        },
      },
      ['deck', 'fixes'],
    ),
    run: (a) => {
      const dir = mkdtempSync(join(tmpdir(), 'sc-mcp-'));
      const f = join(dir, 'fixes.json');
      writeFileSync(f, JSON.stringify(a.fixes));
      try {
        return text(cli(['fix', deckPath(String(a.deck)), '--apply', f, '--json']).out);
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
  },
  {
    name: 'preview_slide',
    description:
      'Inspect a slide: resvg previews the Scene; pptx-convert renders the actual PPTX through installed Office. Scene previews do not certify PowerPoint fidelity.',
    inputSchema: obj(
      {
        deck: s('Deck folder name or path'),
        slide: s('slide id or number'),
        renderer: {
          type: 'string',
          enum: ['resvg', 'pptx-convert'],
          description: 'Default resvg; pptx-convert requires Office and Poppler',
        },
      },
      ['deck', 'slide'],
    ),
    run: (a) => {
      const dir = mkdtempSync(join(tmpdir(), 'sc-mcp-preview-'));
      const renderer = a.renderer === 'pptx-convert' ? 'pptx-convert' : 'resvg';
      const previewDir = join(dir, renderer === 'pptx-convert' ? 'previews-office' : 'previews');
      try {
        const r = cli([
          'build',
          deckPath(String(a.deck)),
          '-f',
          renderer === 'pptx-convert' ? 'pptx,png' : 'png',
          '-o',
          dir,
          '--preview-width',
          '1280',
          '--png-engine',
          renderer,
          '--json',
        ]);
        const files = existsSync(previewDir) ? readdirSync(previewDir).sort() : [];
        const want = String(a.slide);
        const file = /^\d+$/.test(want)
          ? files[Number(want) - 1]
          : files.find((f) => f.replace(/^\d+-/, '').replace(/\.png$/, '') === want);
        if (!file)
          return text(`No such slide "${want}". ${r.ok ? `Slides: ${files.join(', ')}` : r.out}`);
        return [
          {
            type: 'image',
            data: readFileSync(join(previewDir, file)).toString('base64'),
            mimeType: 'image/png',
          },
          {
            type: 'text',
            text: `${file} · renderer: ${renderer}${renderer === 'resvg' ? ' (Scene preview, not PowerPoint)' : ' (actual exported PPTX)'}`,
          },
        ];
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    },
  },
  {
    name: 'build',
    description: 'Build the deck files (pptx, pdf, html, onepager, docx, png); returns the paths',
    inputSchema: obj(
      {
        deck: s('Deck folder name or path'),
        formats: s('comma-separated, e.g. "pptx,pdf"'),
        motion: {
          type: 'boolean',
          description: 'Override the deck-wide reveal default for this build',
        },
      },
      ['deck'],
    ),
    run: (a) =>
      text(
        cli([
          'build',
          deckPath(String(a.deck)),
          ...(a.formats ? ['-f', String(a.formats)] : []),
          ...(typeof a.motion === 'boolean' ? [a.motion ? '--motion' : '--no-motion'] : []),
          '--json',
        ]).out,
      ),
  },
  {
    name: 'ingest',
    description:
      'Add client documents (PDF, DOCX, PPTX, XLSX, CSV) as sources with page-level references',
    inputSchema: obj(
      {
        deck: s('Deck folder name or path'),
        files: { type: 'array', items: s('absolute file path') },
      },
      ['deck', 'files'],
    ),
    run: (a) =>
      text(
        cli(['ingest', ...(a.files as string[]), '--deck', deckPath(String(a.deck)), '--json']).out,
      ),
  },
  {
    name: 'find',
    description:
      'Find a phrase in the ingested documents; each hit carries the citation to use, e.g. annual-report#p14',
    inputSchema: obj({ deck: s('Deck folder name or path'), query: s('words to look for') }, [
      'deck',
      'query',
    ]),
    run: (a) =>
      text(cli(['find', String(a.query), '--deck', deckPath(String(a.deck)), '--json']).out),
  },
  {
    name: 'import_pptx',
    description: 'Turn an existing PowerPoint into a draft deck in the workspace (to restyle it)',
    inputSchema: obj({ file: s('absolute path to the .pptx') }, ['file']),
    run: (a) =>
      text(
        cli([
          'import',
          String(a.file),
          '--out',
          join(
            workspace(),
            String(a.file)
              .split(/[\\/]/)
              .pop()!
              .replace(/\.pptx$/i, '')
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-'),
          ),
          '--json',
        ]).out,
      ),
  },
  {
    name: 'sync_pptx',
    description:
      'Bring text someone edited in the built PPTX back into deck.yaml. Without apply it only lists the changes — show them to the user, then call again with apply: true',
    inputSchema: obj(
      {
        deck: s('Deck folder name or path'),
        file: s('absolute path to the edited .pptx'),
        apply: { type: 'boolean', description: 'write the changes into deck.yaml' },
      },
      ['deck', 'file'],
    ),
    run: (a) =>
      text(
        cli([
          'sync',
          deckPath(String(a.deck)),
          String(a.file),
          ...(a.apply === true ? ['--apply'] : []),
          '--json',
        ]).out,
      ),
  },
];

const PROMPTS = [
  {
    name: 'make_deck',
    description: 'Make a consulting-grade deck with SlideCraft, step by step',
    arguments: [
      { name: 'goal', description: 'What the deck must achieve and for whom', required: true },
    ],
  },
];

export async function handle(msg: Json): Promise<Json | undefined> {
  const id = msg.id as number | string | undefined;
  const method = String(msg.method ?? '');
  const reply = (result: unknown) => ({ jsonrpc: '2.0', id, result });
  const fail = (code: number, message: string) => ({
    jsonrpc: '2.0',
    id,
    error: { code, message },
  });
  if (id === undefined) return undefined; // notifications (initialized, cancelled)
  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: (msg.params as Json | undefined)?.protocolVersion ?? '2025-06-18',
        capabilities: { tools: {}, prompts: {} },
        serverInfo: { name: 'slidecraft', version: VERSION },
        instructions: GUIDE,
      });
    case 'ping':
      return reply({});
    case 'tools/list':
      return reply({ tools: TOOLS.map(({ run: _r, ...t }) => t) });
    case 'tools/call': {
      const p = (msg.params ?? {}) as { name?: string; arguments?: Json };
      const tool = TOOLS.find((t) => t.name === p.name);
      if (!tool) return fail(-32602, `Unknown tool ${p.name}`);
      try {
        return reply({ content: await tool.run(p.arguments ?? {}) });
      } catch (e) {
        return reply({ content: text(String((e as Error).message)), isError: true });
      }
    }
    case 'prompts/list':
      return reply({ prompts: PROMPTS });
    case 'prompts/get': {
      const goal = String(
        ((msg.params as Json | undefined)?.arguments as Json | undefined)?.goal ?? '',
      );
      return reply({
        description: PROMPTS[0]!.description,
        messages: [
          { role: 'user', content: { type: 'text', text: `${GUIDE}\n\nThe deck: ${goal}` } },
        ],
      });
    }
    default:
      return fail(-32601, `Method not found: ${method}`);
  }
}

/** Newline-delimited JSON-RPC over stdin/stdout; logs go to stderr only. */
export function serve(): void {
  const rl = createInterface({ input: process.stdin });
  rl.on('line', async (line) => {
    if (!line.trim()) return;
    let msg: Json;
    try {
      msg = JSON.parse(line);
    } catch {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`,
      );
      return;
    }
    const res = await handle(msg);
    if (res) process.stdout.write(`${JSON.stringify(res)}\n`);
  });
}
