// A song's compiled score as plain data (beeps/score@1), for another synthesizer to perform. Nothing is rendered:
// the notes are the ones the renderer would play (form, patterns, voicings, chance rolls, swing, strum, humanize),
// in beats, with each pitched track's sounding note resolved through its instrument.
import { compileSong } from '../runtime/engine/sequence.js';
import { chordTones, parseChord } from '../runtime/engine/chords.js';
import { planSong } from './compat.ts';
import { soundingPitch } from './song-lint.ts';
import type { Song } from './schema/song.ts';
import type { Patch } from './schema/patch.ts';

export const SCORE_SCHEMA = 'beeps/score@1';

const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const EPS = 1e-9;
/** Rounded to a millionth, with -0 written as 0 (JSON cannot keep the sign). */
const r6 = (x: number) => Math.round(x * 1e6) / 1e6 || 0;
const pc = (n: number) => ((Math.round(n) % 12) + 12) % 12;

export interface ScoreEvent {
  track: string;
  /** Start, in beats from the song's start (swing, strum and humanize included). */
  beat: number;
  /** Held length in beats; null: the instrument's own length (a one-shot hit). */
  beats: number | null;
  /** The note as written (pattern transpose included); null: the instrument's own pitch, as for a drum hit. */
  written: number | null;
  /** The MIDI note the track's instrument sounds (track root, transpose and fixed applied); null for unpitched instruments or pitchless notes. */
  sounding: number | null;
  /** 0..1 */
  vel: number;
  /** -1..1, added to the track's pan (chord voices spread across the stereo field). */
  pan: number;
  pattern: string;
}

export interface HarmonySpan {
  beat: number;
  beats: number;
  /** Chord symbol as written, or null where no progression plays (use `key`). */
  chord: string | null;
  /** Sounding root and chord-tone pitch classes (0 = C), the progression track's transposition included. */
  root: number | null;
  tones: number[];
  /** A slash chord's bass pitch class (G/F: F), which chord patterns add below the voicing unless `slash: false`; else null. */
  bass: number | null;
  track: string | null;
}

/**
 * The score of a song: what a synthesizer needs to perform it, and nothing translated for any one consumer.
 * Units: beats for time, MIDI for pitch, dB for gainDb and sends, Hz for cutoff, -1..1 for pan.
 */
export function songScore(song: Song, instruments: Record<string, Patch>) {
  const compiled = compileSong(song);
  const spb = compiled.spb;
  const sounding = soundingPitch(song, instruments);
  const pitched = new Set(Object.keys(instruments).filter(name => instruments[name].layers.some(l => 'pitch' in (l.source as object))));
  const events: ScoreEvent[] = compiled.events.map(e => {
    const written = e.midi ?? null;
    const fn = sounding[e.track];
    const playsPitch = pitched.has(e.track) && written !== null;
    return {
      track: e.track,
      beat: r6(e.time / spb),
      beats: e.dur === null ? null : r6(e.dur / spb),
      written,
      sounding: playsPitch ? r6(fn ? fn(written) : written) : null,
      vel: r6(e.vel),
      pan: r6(e.pan),
      pattern: e.pattern,
    };
  });
  const usesExpression = compiled.events.some(e => e.expression);

  const tracks = Object.fromEntries(Object.entries(song.tracks).map(([name, t]) => {
    const notes = events.filter(e => e.track === name);
    const pitches = notes.map(e => e.sounding).filter((x): x is number => x !== null);
    return [name, {
      instrument: typeof t.instrument === 'string' ? t.instrument : instruments[name]?.name ?? null,
      pitched: pitched.has(name),
      gainDb: t.gainDb,
      pan: t.pan,
      cutoff: t.cutoff ?? null,
      sends: t.sends ?? {},
      notes: notes.length,
      range: pitches.length ? [Math.min(...pitches), Math.max(...pitches)] : null,
    }];
  }));

  const mix = Object.fromEntries(Object.entries(compiled.mix).map(([track, points]) => [track, points.map(({ time, end, ...m }) => ({
    beat: r6(time / spb), endBeat: r6(end / spb), ...m,
  }))]));

  const plan = planSong(song);
  return {
    schema: SCORE_SCHEMA,
    song: song.name,
    ...(song.title ? { title: song.title } : {}),
    bpm: song.bpm,
    meter: song.meter,
    loop: song.loop,
    seed: song.seed,
    lengthBeats: r6(compiled.length / spb),
    key: { tonic: plan.key.tonic, mode: plan.key.mode, confidence: plan.key.confidence },
    sections: compiled.sections.map(s => ({ name: s.name, beat: r6(s.start / spb), endBeat: r6(s.end / spb), bars: s.bars })),
    harmony: songHarmony(song, sounding),
    tracks,
    ...(song.adaptive ? { adaptive: song.adaptive } : {}),
    mix,
    events,
    ...(usesExpression ? { omitted: ['note expression curves (pitch and brightness gestures) are not in the score'] } : {}),
  };
}

type ProgressionKind = 'chords' | 'arp' | 'bass';

/** The chords that sound in each section, taken from the first track (in track order) that plays a progression there. */
export function songHarmony(song: Song, sounding: Record<string, (midi: number) => number> = {}): HarmonySpan[] {
  const out: HarmonySpan[] = [];
  let beat = 0;
  const order = Object.keys(song.tracks);
  for (const name of song.form) {
    const sec = song.sections[name];
    const len = sec.bars * song.meter;
    const source = order.find(track => {
      if (song.tracks[track].fixed) return false;
      const ref = sec.play[track];
      if (ref === null || ref === undefined) return false;
      return (Array.isArray(ref) ? ref : [ref]).some(p => progressionOf(song, p));
    });
    if (!source) {
      out.push({ beat: r6(beat), beats: r6(len), chord: null, root: null, tones: [], bass: null, track: null });
      beat += len;
      continue;
    }
    const list = ([] as string[]).concat(sec.play[source] as string | string[]);
    const offset = sounding[source] ? sounding[source](60) - 60 : 0;
    for (let pos = 0, i = 0; pos < len - EPS; i++) {
      const pname = list[i % list.length];
      const p = song.patterns[pname];
      const plen = p.bars * song.meter;
      const prog = progressionOf(song, pname);
      if (!prog) {
        out.push({ beat: r6(beat + pos), beats: r6(Math.min(plen, len - pos)), chord: null, root: null, tones: [], bass: null, track: source });
      } else {
        // The progression laid end to end and cycled to fill the pattern, as the sequencer does.
        const parsed = prog.map(([symbol, beats]) => ({ symbol, beats, chord: parseChord(symbol) }));
        const shift = p.transpose + offset;
        for (let t = 0, k = 0; t < plen - EPS && pos + t < len - EPS; k = (k + 1) % parsed.length) {
          const c = parsed[k];
          const beats = Math.min(c.beats, plen - t, len - pos - t);
          out.push({
            beat: r6(beat + pos + t), beats: r6(beats), chord: c.symbol, root: pc(c.chord.root + shift),
            tones: chordTones(c.chord).map(x => pc(x + shift)).sort((a, b) => a - b),
            bass: c.chord.bass === undefined ? null : pc(c.chord.bass + shift), track: source,
          });
          t += c.beats;
        }
      }
      pos += plen;
    }
    beat += len;
  }
  return out;
}

function progressionOf(song: Song, patternName: string): [string, number][] | null {
  const p = song.patterns[patternName] as Record<string, unknown> | undefined;
  if (!p) return null;
  for (const kind of ['chords', 'arp', 'bass'] as ProgressionKind[]) {
    const spec = p[kind] as { progression?: string } | undefined;
    if (spec?.progression) return song.progressions[spec.progression] as [string, number][];
  }
  return null;
}

/** Pitch-class name, for messages. */
export const pcName = (n: number) => NAMES[pc(n)];
