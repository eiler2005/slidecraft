import { execFileSync, spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Command } from 'commander';
import { afterEach, describe, expect, it, vi } from 'vitest';
import YAML from 'yaml';
import { buildProgram } from '../src/cli/program.ts';

const ROOT = join(import.meta.dirname, '..');
const dirs: string[] = [];
afterEach(() => {
  vi.restoreAllMocks();
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});

const tmp = () => {
  const d = mkdtempSync(join(tmpdir(), 'sc-json-'));
  dirs.push(d);
  return d;
};

function leaves(cmd: Command, prefix = ''): { name: string; cmd: Command }[] {
  return cmd.commands.flatMap((c) => {
    const name = `${prefix} ${c.name()}`.trim();
    return c.commands.length ? leaves(c, name) : [{ name, cmd: c }];
  });
}

/** Run a command in-process and return what it printed on stdout. */
async function run(...args: string[]): Promise<string> {
  let out = '';
  vi.spyOn(process.stdout, 'write').mockImplementation((chunk: string | Uint8Array) => {
    out += String(chunk);
    return true;
  });
  await buildProgram().parseAsync(['node', 'slidecraft', ...args]);
  vi.restoreAllMocks();
  return out;
}

describe('--json on every command', () => {
  it('is accepted by every leaf command (AGENTS.md tells agents to pass it everywhere)', () => {
    const all = leaves(buildProgram());
    // the commands that failed with "unknown option '--json'" in a real agent run
    for (const name of [
      'schema',
      'choose',
      'scaffold',
      'gallery',
      'site',
      'gen',
      'library check',
      'theme import',
      'theme from',
      'uninstall',
      'mcp',
      'codex install',
      'codex uninstall',
      'install',
    ])
      expect(
        all.map((l) => l.name),
        name,
      ).toContain(name);
    const missing = all.filter((l) => !l.cmd.options.some((o) => o.long === '--json'));
    expect(missing.map((l) => l.name)).toEqual([]);
  });

  it('parent commands only group subcommands and get no --json of their own', () => {
    const parents = buildProgram().commands.filter((c) => c.commands.length);
    expect(parents.map((c) => c.name()).sort()).toEqual(['codex', 'library', 'theme']);
    for (const p of parents) expect(p.options.some((o) => o.long === '--json')).toBe(false);
  });

  it('choose --json then scaffold --json print parseable results', async () => {
    const dir = tmp();
    const brief = join(dir, 'brief.yaml');
    copyFileSync(join(ROOT, 'examples/strategy-recommendation/brief.yaml'), brief);

    const chosen = JSON.parse(await run('choose', '--brief', brief, '--option', 'B', '--json'));
    expect(chosen.ok).toBe(true);
    expect(chosen.choice.option).toBe('B');
    expect(chosen.choice.storyline).toEqual(expect.any(String));
    expect(chosen.choice.theme).toEqual(expect.any(String));
    expect(chosen.brief).toContain('brief.yaml');

    const scaffolded = JSON.parse(await run('scaffold', '--brief', brief, '--json'));
    expect(scaffolded.ok).toBe(true);
    expect(scaffolded.mode).toBe('simple');
    expect(scaffolded.slides).toBeGreaterThan(0);
    expect(scaffolded.deck).toContain('deck.yaml');
    expect(existsSync(join(dir, 'deck.yaml'))).toBe(true);
    expect(readFileSync(join(dir, 'deck.yaml'), 'utf8')).toContain(
      `storyline: ${chosen.choice.storyline}`,
    );
  });

  it.each([
    ['simple', false],
    ['simple', true],
    ['advanced', false],
    ['advanced', true],
  ] as const)('carries %s through new, templates and scaffold', async (mode, motion) => {
    const dir = tmp();
    const args = [...(mode === 'simple' ? [] : ['--mode', mode]), ...(motion ? ['--motion'] : [])];
    const created = JSON.parse(
      await run(
        'new',
        'sample',
        '--goal',
        'Partners understand the service',
        '--dir',
        dir,
        ...args,
        '--json',
      ),
    );
    expect(created.mode).toBe(mode);
    expect(created.motion).toBe(motion);
    for (const path of [created.brief, created.deck])
      expect(YAML.parse(readFileSync(path, 'utf8')).mode).toBe(mode);
    const templates = JSON.parse(await run('templates', '--brief', created.brief, '--json'));
    expect(templates.mode).toBe(mode);
    expect(templates.output.formats.includes('html')).toBe(motion);
    await run(
      'choose',
      '--brief',
      created.brief,
      '--storyline',
      'product-overview',
      '--theme',
      'consulting-classic',
      '--json',
    );
    await run('scaffold', '--brief', created.brief, '--force', '--json');
    const deck = YAML.parse(readFileSync(created.deck, 'utf8'));
    expect(deck.mode).toBe(mode);
    expect(deck.output.formats.includes('html')).toBe(motion);
    const plans = Object.fromEntries(
      deck.slides.map((s: { id: string; ghost: { artwork?: string } }) => [s.id, s.ghost.artwork]),
    );
    expect(plans.cover).toBe(mode === 'advanced' ? 'text-free' : undefined);
    expect(plans['how-it-works']).toBe(mode === 'advanced' ? 'propose-diagram' : undefined);
    expect(plans.results).toBeUndefined();
  });

  it('recommends HTML for an animated brief with custom engines and honours an explicit format list', async () => {
    const dir = tmp();
    const path = join(dir, 'brief.yaml');
    const brief = YAML.parseDocument(
      readFileSync(join(ROOT, 'examples/slidecraft-overview/brief.yaml'), 'utf8'),
    );
    brief.set('mode', 'advanced');
    brief.set('motion', true);
    brief.set('usage', ['edit-together']);
    brief.set('output', brief.createNode({ engines: { pdf: 'native' } }));
    writeFileSync(path, String(brief));
    await run('scaffold', '--brief', path, '--json');
    const output = () => YAML.parse(readFileSync(join(dir, 'deck.yaml'), 'utf8')).output;
    expect(output().formats).toContain('html');
    expect(output().engines).toEqual({ pdf: 'native' });
    brief.setIn(['output', 'formats'], ['pdf']);
    writeFileSync(path, String(brief));
    await run('scaffold', '--brief', path, '--force', '--json');
    expect(output().formats).toEqual(['pdf']);
  });

  it.each(['simple', 'advanced'])(
    'records a style independently of %s and scaffolds with the corresponding theme',
    async (mode) => {
      const dir = tmp();
      const created = JSON.parse(
        await run(
          'new',
          'launch',
          '--goal',
          'Partners understand the launch',
          '--mode',
          mode,
          '--dir',
          dir,
          '--style-board',
          '--json',
        ),
      );
      const plan = JSON.parse(await run('style-board', '-b', created.brief, '--json'));
      expect(plan.directions).toEqual(['Editorial grid', 'Material study', 'Bold typography']);
      expect(plan.exists).toBe(false);
      const original = readFileSync(created.brief, 'utf8');
      await expect(
        run('style-board', '-b', created.brief, '--select', '4', '--json'),
      ).rejects.toThrow('1, 2 or 3');
      expect(readFileSync(created.brief, 'utf8')).toBe(original);
      const selected = JSON.parse(
        await run('style-board', '-b', created.brief, '--select', '3', '--json'),
      );
      expect(selected.selected).toBe('Bold typography');
      if (mode === 'advanced') {
        await expect(run('scaffold', '-b', created.brief, '--force', '--json')).rejects.toThrow(
          'choose',
        );
        await run('choose', '-b', created.brief, '--option', 'A', '--json');
      }
      const result = JSON.parse(await run('scaffold', '-b', created.brief, '--force', '--json'));
      expect(result.choiceSource).toBe(mode === 'simple' ? 'recommended' : 'brief');
      expect(result.theme).toBe('midnight');
      expect(readFileSync(created.deck, 'utf8')).not.toContain('style-board.png');
    },
  );

  it('overrides motion for one build and keeps the source preference for the next one', async () => {
    const source = join(ROOT, 'examples/slidecraft-overview/deck.yaml');
    const before = readFileSync(source, 'utf8');
    for (const [flags, motion] of [
      [['--no-motion'], false],
      [[], true],
      [['--motion'], true],
    ] as const) {
      const out = tmp();
      await run('build', source, '-f', 'html', '-o', out, ...flags, '--json');
      expect(JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8')).deck.motion).toBe(motion);
      expect(
        readFileSync(join(out, 'slidecraft-overview.html'), 'utf8').includes(
          'data-reveal-step="1"',
        ),
      ).toBe(motion);
    }
    expect(readFileSync(source, 'utf8')).toBe(before);
  });

  it('rejects an unknown authoring mode before creating the workspace', () => {
    const dir = tmp();
    const result = spawnSync(
      process.execPath,
      [
        '--import',
        'tsx',
        join(ROOT, 'src/cli/main.ts'),
        'new',
        'bad-mode',
        '--dir',
        dir,
        '--mode',
        'unknown',
      ],
      { encoding: 'utf8' },
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('--mode');
    expect(existsSync(join(dir, 'bad-mode'))).toBe(false);
  });

  it('codex install --json and codex uninstall --json list what they touched', async () => {
    const dir = join(tmp(), 'skills');
    const installed = JSON.parse(await run('codex', 'install', '--dir', dir, '--json'));
    expect(installed.ok).toBe(true);
    expect(installed.dir).toBe(dir);
    expect(installed.installed.length).toBeGreaterThan(0);
    for (const d of installed.installed) expect(existsSync(join(d, 'SKILL.md'))).toBe(true);

    const removed = JSON.parse(await run('codex', 'uninstall', '--dir', dir, '--json'));
    expect(removed.ok).toBe(true);
    expect([...removed.removed].sort()).toEqual([...installed.installed].sort());
    for (const d of removed.removed) expect(existsSync(d)).toBe(false);
  });

  it('uninstall --json reports per-target steps', async () => {
    const r = JSON.parse(await run('uninstall', '--only', 'no-such-app', '--json'));
    expect(r).toEqual({ ok: true, steps: [] });
  });

  it('a plain-text command accepts --json from the command line instead of failing', () => {
    const out = join(tmp(), 'schemas');
    const stdout = execFileSync(
      process.execPath,
      ['--import', 'tsx', join(ROOT, 'src/cli/main.ts'), 'schema', '--out', out, '--json'],
      { encoding: 'utf8', cwd: ROOT },
    );
    expect(stdout).toContain('deck.v1.json');
    expect(existsSync(join(out, 'deck.v1.json'))).toBe(true);
  });
});
