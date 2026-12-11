import { describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { compileSong } from '../../runtime/engine/sequence.js';
import { initProject, openProject } from '../../src/project.ts';
import { listSongs, loadSong, resolveInstruments } from '../../src/music.ts';
import { songScore } from '../../src/score.ts';
import { HAT, PAD, song, songInput } from '../helpers/songs.ts';
import { patch } from '../helpers/patches.ts';

const inst = () => ({ pad: patch(PAD), hat: patch(HAT) });
const pcs = (notes: number[]) => [...new Set(notes.map(n => ((Math.round(n) % 12) + 12) % 12))].sort((a, b) => a - b);

/** Every harmony span's tones equal the pitch classes the chord track sounds inside it. */
function expectHarmonyMatchesChordNotes(score: ReturnType<typeof songScore>, track: string, patterns?: Record<string, { chords?: { slash?: boolean } }>) {
  let checked = 0;
  for (const h of score.harmony.filter(x => x.track === track && x.chord)) {
    const inside = score.events.filter(e => e.track === track && e.sounding !== null && e.beat >= h.beat - 1e-3 && e.beat < h.beat + h.beats - 1e-3);
    if (!inside.length) continue;
    const slash = patterns?.[inside[0].pattern]?.chords?.slash !== false;
    const expected = pcs([...h.tones, ...(slash && h.bass !== null ? [h.bass] : [])]);
    expect(pcs(inside.map(e => e.sounding!)), `${h.chord} at beat ${h.beat}`).toEqual(expected);
    checked++;
  }
  return checked;
}

describe('song score', () => {
  it('lists the compiled notes in beats, with unpitched hits as null pitches', () => {
    const s = song({ swing: 0.3, patterns: { ...songInput().patterns, 'hat-a': { bars: 1, steps: 'xxxxxxxxxxxxxxxx' } } });
    const score = songScore(s, inst());
    const compiled = compileSong(s);
    expect(score.schema).toBe('beeps/score@1');
    expect(score.events).toHaveLength(compiled.events.length);
    compiled.events.forEach((e, i) => {
      expect(score.events[i].beat).toBeCloseTo(e.time / compiled.spb, 6);
      expect(score.events[i].track).toBe(e.track);
    });
    const hats = score.events.filter(e => e.track === 'hat');
    expect(hats.length).toBeGreaterThan(0);
    expect(hats.every(e => e.written === null && e.sounding === null)).toBe(true);
    expect(hats.some(e => !Number.isInteger(e.beat * 4))).toBe(true); // swung sixteenths moved off the grid
    expect(score.lengthBeats).toBe(8);
    expect(score.sections).toEqual([{ name: 'a', beat: 0, endBeat: 8, bars: 2 }]);
    expect(score.key).toMatchObject({ tonic: expect.any(String), mode: expect.stringMatching(/major|minor/) });
  });

  it('resolves sounding pitch through track transpose, root and fixed', () => {
    const base = songScore(song(), inst()).events.filter(e => e.track === 'pad');
    const at = (tr: Record<string, unknown>) => songScore(song({ tracks: { ...songInput().tracks, pad: { instrument: PAD, ...tr } } }), inst()).events.filter(e => e.track === 'pad');
    expect(base.every(e => e.sounding === e.written)).toBe(true);
    expect(at({ transpose: 12 }).map(e => e.sounding)).toEqual(base.map(e => e.written! + 12));
    // PAD sounds C4 (60) as built; root C3 says a written C3 plays it there, so every note sounds an octave up.
    expect(at({ root: 'C3' }).map(e => e.sounding)).toEqual(base.map(e => e.written! + 12));
    expect(new Set(at({ fixed: true }).map(e => e.sounding))).toEqual(new Set([60]));
  });

  it('gives harmony spans whose tones are the notes the chord track sounds, transposition included', () => {
    for (const over of [{}, { tracks: { ...songInput().tracks, pad: { instrument: PAD, transpose: 3 } } }]) {
      const s = song({
        ...over,
        progressions: { a: [['Dm9', 4], ['Bbmaj7', 2], ['G/B', 2]] },
        patterns: { 'pad-a': { bars: 2, transpose: 2, chords: { progression: 'a', octave: 4 } }, 'hat-a': { bars: 1, steps: 'x' } },
      });
      const score = songScore(s, inst());
      expect(score.harmony.map(h => h.chord)).toEqual(['Dm9', 'Bbmaj7', 'G/B']);
      expect(score.harmony[2].bass).toBe((11 + 2 + ('tracks' in over ? 3 : 0)) % 12);
      expect(expectHarmonyMatchesChordNotes(score, 'pad', s.patterns as Record<string, { chords?: { slash?: boolean } }>)).toBe(3);
    }
  });

  it('marks sections with no progression as chordless, copies adaptive and states mix moves in beats', () => {
    const s = song({
      loop: true,
      sections: {
        a: { bars: 2, play: { pad: 'pad-a', hat: 'hat-a' }, mix: { pad: { gainDb: -12, cutoff: 900 } }, ramp: true },
        b: { bars: 1, play: { hat: 'hat-a' } },
      },
      form: ['a', 'b'],
      adaptive: { layers: { bed: ['pad'], beat: ['hat'] }, states: { calm: ['bed'], full: ['bed', 'beat'] }, initial: 'full' },
    });
    const score = songScore(s, inst());
    expect(score.harmony.at(-1)).toEqual({ beat: 8, beats: 4, chord: null, root: null, tones: [], bass: null, track: null });
    expect(score.adaptive).toEqual(s.adaptive);
    expect(score.mix.pad[0]).toMatchObject({ beat: 0, endBeat: 8, gainDb: -12, cutoff: 900, ramp: true });
  });

  it('scores every bundled library song, with harmony matching its chord tracks', () => {
    const dir = mkdtempSync(join(tmpdir(), 'beeps-score-lib-'));
    initProject(dir);
    const p = openProject(dir);
    let songs = 0, spans = 0;
    for (const f of listSongs(p).filter(x => String(x.source).startsWith('library/'))) {
      const s = loadSong(p, f.name);
      const score = songScore(s, resolveInstruments(p, s));
      expect(score.events.length, f.name).toBeGreaterThan(0);
      expect(JSON.parse(JSON.stringify(score))).toEqual(score);
      for (const track of new Set(score.harmony.map(h => h.track).filter((t): t is string => !!t))) {
        const kinds = new Set(score.events.filter(e => e.track === track).map(e => s.patterns[e.pattern]).map(pt => ('chords' in pt && pt.chords) ? 'chords' : 'other'));
        if (kinds.has('chords') && kinds.size === 1) spans += expectHarmonyMatchesChordNotes(score, track, s.patterns as Record<string, { chords?: { slash?: boolean } }>);
      }
      songs++;
    }
    expect(songs).toBeGreaterThan(3);
    expect(spans).toBeGreaterThan(0);
  });

  it('writes the score from the CLI', () => {
    const dir = mkdtempSync(join(tmpdir(), 'beeps-score-cli-'));
    initProject(dir);
    const file = join(dir, 'song.json');
    writeFileSync(file, JSON.stringify(songInput()));
    const out = join(dir, 'out', 'song.score.json');
    const run = spawnSync(process.execPath, [join(import.meta.dirname, '../../scripts/beeps.mjs'), 'song', 'score', file, '--out', out], { cwd: dir, encoding: 'utf8', windowsHide: true });
    expect(run.status, run.stderr).toBe(0);
    const result = JSON.parse(run.stdout);
    expect(result).toMatchObject({ name: 'test-song', lengthBeats: 8, sections: 1 });
    expect(JSON.parse(readFileSync(out, 'utf8')).schema).toBe('beeps/score@1');
    const bad = spawnSync(process.execPath, [join(import.meta.dirname, '../../scripts/beeps.mjs'), 'song', 'score', file, '--out', join(dir, 'x.txt')], { cwd: dir, encoding: 'utf8', windowsHide: true });
    expect(bad.status).not.toBe(0);
  });
});
