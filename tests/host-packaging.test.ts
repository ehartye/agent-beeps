import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

const root = join(import.meta.dirname, '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const json = (path: string) => JSON.parse(read(path));

it('installs one shared set of seven skills from the standalone marketplace', () => {
  const codex = json('.codex-plugin/plugin.json');
  const catalog = json('.agents/plugins/marketplace.json');
  expect(catalog.name).toBe('agent-beeps');
  expect(catalog.plugins).toMatchObject([{ name: codex.name, source: { source: 'local', path: './' } }]);
  expect(codex.skills).toBe('./skills/');
  const skills = readdirSync(join(root, codex.skills));
  expect(skills).toHaveLength(7);
  for (const skill of skills) {
    const text = read(join(codex.skills, skill, 'SKILL.md'));
    expect(text).toContain('name: ' + skill);
    expect(text).toContain('two directories above');
    if (skill !== 'beeps-craft') expect(text).toContain('<plugin-root>/scripts/run-managed.js');
  }
});

it('ships matching artwork at visible paths and usable Codex starter prompts', () => {
  const { logo, composerIcon, defaultPrompt } = json('.codex-plugin/plugin.json').interface;
  const original = readFileSync(join(root, json('.claude-plugin/plugin.json').icon));
  for (const asset of [logo, composerIcon, json('.antigravity-plugin/plugin.json').logo]) {
    expect(asset).toBe('./assets/logo.png');
    expect(readFileSync(join(root, asset))).toEqual(original);
  }
  expect(defaultPrompt).toHaveLength(3);
  for (const prompt of defaultPrompt) expect(prompt.trim().length).toBeGreaterThan(0);
});

it('includes the Antigravity listing fields and a UTF-8 installation guide', () => {
  const listing = json('.antigravity-plugin/plugin.json');
  const codex = json('.codex-plugin/plugin.json').interface;
  expect(listing.displayName).toBe(codex.displayName);
  expect(listing.suggestedPrompts).toEqual(codex.defaultPrompt);
  expect(listing.author.name).toBeTruthy();
  expect(read('README.md')).not.toContain('\uFFFD');
});
