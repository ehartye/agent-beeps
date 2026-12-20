import { describe, expect, it } from 'vitest';
import { execFileSync } from 'node:child_process';
import { closeSync, openSync, readFileSync, readSync } from 'node:fs';
import { join } from 'node:path';

// The repo is a publishable plugin: examples are abstract and nothing may name a private game or a personal machine.
const root = join(import.meta.dirname, '..');
const self = 'tests/hygiene.test.ts';
const skipFiles = new Set(['package-lock.json', self]);
const binaryExt = /\.(png|jpe?g|gif|webp|ico|wav|ogg|opus|mp3|flac|mp4|webm|woff2?|ttf|otf|zip|gz|pdf|wasm|glb)$/i;

// The allowed exception list is empty on purpose. Add a path here only with a comment saying why a hit is unavoidable.
const allowed = new Set<string>();

const denyList: Array<[string, RegExp]> = [
  ['Windows user path', /[a-z]:[\\/]+users/i], // also matches JSON-escaped "C:\\Users"
  ['Git Bash user path', /\/[a-z]\/users\//i],
  ['Unix or macOS home path', /\/Users\/[a-z]/i],
  ['Linux home path', /\/home\/[a-z]/i],
];

// Keep the private vocabulary out of public fixtures and failure output.
// These FNV-1a checksums flag possible matches for review. They are not secrets.
// Normalize case and common separators so spelled-out and joined variants match.
const terms = new Map<number, string>([
  [0x68fd818d, 'owner surname'],
  [0xb3698f93, 'personal hostname'],
  [0x5a56a4a3, 'private game'],
  [0x6f3c6dd7, 'private game'],
  [0xb74bc03f, 'private game asset prefix'],
  [0x5d9f2708, 'private game'],
  [0x5d5e4279, 'private game'],
  [0xfd65f711, 'private game'],
  [0xa60f4f64, 'private game'],
  [0xe5ba9a0a, 'private game'],
  [0x9313cefa, 'private game'],
  [0x94fa882d, 'private game'],
  [0x9f579c8f, 'private game'],
  [0xa9c3f0b2, 'private game art direction'],
  [0x692a771c, 'private game level'],
  [0xcf8b462e, 'private game level'],
  [0x037fc232, 'private game level'],
  [0xee3ee90a, 'private game level'],
  [0x9d039636, 'private game level'],
  [0xa0b95c2d, 'private game asset id'],
  [0xc94f07ed, 'private game asset id'],
]);

function privateLabels(text: string, vocabulary = terms): Set<string> {
  const hits = new Set<string>();
  const normalized = text.toLowerCase().replace(/[- ]/g, '');
  for (let start = 0; start < normalized.length; start++) {
    let hash = 2166136261;
    for (let end = start; end < Math.min(start + 16, normalized.length); end++) {
      const char = normalized.charCodeAt(end);
      if (!(char >= 97 && char <= 122 || char >= 48 && char <= 57)) break;
      hash = Math.imul(hash ^ char, 16777619) >>> 0;
      const label = vocabulary.get(hash);
      if (!label) continue;
      // The publisher handle can contain the account name as a substring.
      if (label === 'owner surname' && !new RegExp('\\b' + normalized.slice(start, end + 1) + '\\b', 'i').test(text)) continue;
      if (label === 'private game asset prefix' && !new RegExp('\\b' + normalized.slice(start, end + 1) + '-', 'i').test(text)) continue;
      hits.add(label);
    }
  }
  return hits;
}

const hitLabels = (text: string): string[] => [
  ...denyList.filter(([, re]) => re.test(text)).map(([label]) => label),
  ...privateLabels(text),
];

function isBinary(path: string): boolean {
  if (binaryExt.test(path)) return true;
  const fd = openSync(join(root, path), 'r');
  try {
    const buf = Buffer.alloc(8000);
    const n = readSync(fd, buf, 0, buf.length, 0);
    return buf.subarray(0, n).includes(0);
  } finally {
    closeSync(fd);
  }
}

/** Tracked paths, or null when this is not a git checkout (a tarball or a plugin cache has no index to list). */
function trackedFiles(): string[] | null {
  try {
    const out = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
    return out.split('\0').filter((p) => p && !skipFiles.has(p) && !allowed.has(p));
  } catch {
    return null;
  }
}
const files = trackedFiles();
const fix = 'abstract the example, or add the file to `allowed` in tests/hygiene.test.ts with a comment saying why the hit is unavoidable';

describe('deny-list patterns', () => {
  it.each([
    ['C:\\Users\\bob', 'Windows user path'],
    ['"C:\\\\Users\\\\bob"', 'Windows user path'],
    ['D:\\users\\x', 'Windows user path'],
    ['C:/Users/bob', 'Windows user path'],
    ['/c/Users/bob', 'Git Bash user path'],
    ['/Users/Bob', 'Unix or macOS home path'],
    ['/home/bob', 'Linux home path'],
  ])('flags %s', (text, label) => {
    expect(hitLabels(text)).toContain(label);
  });

  it.each(['Example', 'example.'])('detects %s', text => {
    const vocabulary = new Map([[0x8bf23ea1, 'owner surname']]);
    expect([...privateLabels(text, vocabulary)]).toEqual(['owner surname']);
  });

  it.each(['Device-7', 'device7', 'device 7'])('detects %s', text => {
    const vocabulary = new Map([[0xe50af68c, 'personal hostname']]);
    expect([...privateLabels(text, vocabulary)]).toEqual(['personal hostname']);
  });

  it.each(['xyz-file', 'XYZ-file'])('detects %s', text => {
    const vocabulary = new Map([[0xc4a1e8e0, 'private game asset prefix']]);
    expect([...privateLabels(text, vocabulary)]).toEqual(['private game asset prefix']);
  });

  it.each(['https://github.com/ehartye/agent-beeps', 'ehartye', 'Eric M Hartye', 'hartye-plugins', 'Hartye marketplace', '/usr/local/bin', '/Users'])('does not flag publisher identity or generic text: %s', (text) => {
    expect(hitLabels(text)).toEqual([]);
  });
});

describe.skipIf(files === null)('repo hygiene', () => {
  it('has no private game, personal path or personal machine in any tracked file name', () => {
    const hits = (files ?? []).flatMap((path) => hitLabels(path).map((label) => `${path} [${label}] (file name)`));
    expect(hits, `\n${hits.join('\n')}\n${fix}\n`).toEqual([]);
  });

  it('names no private game, personal path or personal machine in any tracked text file', () => {
    const hits: string[] = [];
    for (const path of files ?? []) {
      if (isBinary(path)) continue;
      readFileSync(join(root, path), 'utf8').split('\n').forEach((line, i) => {
        for (const label of hitLabels(line)) hits.push(`${path}:${i + 1} [${label}]`);
      });
    }
    expect(hits, `\n${hits.join('\n')}\n${fix}\n`).toEqual([]);
  });
});

if (files === null) console.warn('tests/hygiene.test.ts: skipped the tracked-file scan because this is not a git checkout (git ls-files failed).');
