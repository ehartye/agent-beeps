---
name: beeps-music
description: Compose game music with agent-beeps - beeps/song@1 songs (chord progressions, arps, bass lines, step drums, melodies, sections, mix moves) played by patch instruments, rendered to loopable, loudness-matched WAVs, linted against music craft rules, and put on a LAN album page for the owner.
when_to_use: Use when asked for music, a theme, a soundtrack, a music loop, background or level music, a scored ambient bed, a jingle longer than a few seconds, or "a track" for a game or app, when editing a beeps song or album, or when a beeps song or album command fails (E_SCHEMA with a pointer under /tracks, /patterns, /sections or /form).
---

# Compose music

Resolve `<plugin-root>` as the absolute path two directories above this skill directory.

`beeps` means `node "<plugin-root>/scripts/run-managed.js"`; run beeps-setup first if it is not
installed. Work from the project root (`beeps init` once). Songs are JSON documents in
`.agent-beeps/songs/`; `references/song-format.md` is the full format. `beeps song list` also shows
the bundled example songs: read one before writing your first.

For unscored weather and environmental effects start with beeps-compose.
Listen to renders when audio input is available. Otherwise report measurements only. Read the outline, the measured arc and sections, the lint, and **look** at
each song's look.png (section bands, waveform with the loudness arc in orange, spectrogram). The
owner's ear is the judge: finish with an album (step 6).

## 1. Plan before notes

Write down, for the piece: its job (exploration loop, menu, boss, sting), tempo, key and mode,
the form as named sections with bar counts, and **which parts play in which section**. Contrast
comes from the arrangement (parts entering, dropping out, changing register) more than from new
notes. For long-play music (exploration, menus) keep melody understated, leave space, and let the
loop end at the density it began with.

A jingle or sting (victory, level up, game over) is a one-shot song: `loop: false`, one to four
bars at a brisk tempo, a clear rhythmic figure up front, and a last held tonic chord whose tail
rings out; the render keeps the tail. Listener-fatigue judgement applies only to loops and songs
over 30 s. It is still trimmed to `project.musicLoudness`; tag it `jingle`.

## 2. Pick instruments

`beeps instruments` lists the bundled patches (pads, bass, plucks, bells, leads, textures, drums, a dance-music synth set: supersaw, trance and rave leads, reese,
wobble, growl and bounce basses, vowel voices, kicks, snares, risers and impacts, and acoustic-style instruments: upright and distorted bass, vibraphone, organ, acoustic, clean, power-chord and lead
guitars, brush and metal snares, a ride) with each one's root, where its layers sound relative to a written note (`osc -12` is an octave
below), and whether it holds for the note length or rings as a one-shot. A track's `instrument` is
a library name, a project patch name, or an inline patch. To make a new timbre, compose it as a
patch (beeps-compose skill), save it with `beeps new`, and name it.
Give each part its own register band. The `octave` argument sets where a chord or bass root lands:
bass at octave 2, pad chords at 4 (at 3 only for thin, filtered pads; `spread` drops the root one
octave further), arps and bells at 4-5, lead at 4-5, sparkle at 6. Parts that share a band need
rhythmic gaps between them.
A song retunes the instrument to every written note, so one built at 3300 Hz and written `D4`
sounds at 293 Hz, and its filters and envelopes stay tuned for the old register. Lint `song-written-pitch`
flags notes more than an octave from the root. To keep the sound, write each part within an octave of its
instrument's root, or build the instrument at the register it plays: `beeps instruments rebase <name> --to F4`
prints an override for the song's `instruments` block that moves the pitched layers and scales their
filters. `fixed: true`, `root` and `transpose` only change what you hear (song-format reference).

## 3. Write, check, fix

- `beeps song new song.json` validates, saves, and prints the outline; `--force` replaces.
  Edit the saved file and run `beeps song check <name>` for the outline without rendering: every
  section's start time, and each track's note count, written `range` and `sounds` range with the
  instrument's layers included. Catch an octave slip or two parts in one band here. `beeps song roll <name> [--section s] [--bars 1-8]` draws the notes
  as text (a step grid for rhythm parts, a piano roll for pitched ones, one sixteenth per column) when you cannot view the look image.
- Errors are `E_SCHEMA` with a JSON `pointer` and a `hint`: fix exactly that field.
- Chords are symbols (`Dm9`, `Bbmaj7`, `C6/9`, `F#m7b5`, `Gsus4`, `C/E`) and are voice-led for
  you. Arps and bass lines read the same progression, so harmony stays consistent across parts.

## 4. Render, look, lint

`beeps song render <names...>` (several render in parallel) prints per song: length, played
loudness, loudness range, true peak, low-end share, stereo width, loop seam, each section's level
and brightness, and the lint. **Open every look.png.** Check that:

- The orange arc rises and falls where the plan says. Flat for minutes means sections do not differ.
- Sections that should thin out are visibly quieter or darker (per-section LUFS and Hz).
- The spectrogram bottom is not a solid bright band (a boomy bass); nothing piles up at one height.
- Register-band evidence compares held pitched notes that coincide, including instrument layer
  offsets and repeated sections. It omits unknown-duration one-shots, release/effect tails and
  instruments with no pitched layer (noise, grains, metal beds); use listening and stems to judge
  actual masking.
- Loop songs: the end looks like the start (seam under 3 dB).

Then run `beeps song stems <name>`: the mix hides a part that is 17 LU down, and when the loudness trim stopped at the true-peak ceiling its `peaks` and `notes` name the
track whose peaks are within a dB of the loudest, which is the part to lower first. Every part you
wrote should be within about 15 LU of the mix. Fix every lint error, justify or fix every warning (`beeps song lint <name>` re-checks a song on its own),
and work through each `judgementChecks` item. Levels are automatic (songs are trimmed to
`project.musicLoudness`, -20 LUFS by default): balance tracks with `gainDb`, never chase loudness.

## 5. Iterate by arrangement first

Find the culprit first: `beeps song render <name> --sections <name>` extracts the exact delivered
samples for every occurrence of those sections, preserving earlier automation, effects and mix
level. The first preview needs a full render; later previews reuse it. Output includes the source
render key and original time ranges. Preview loudness is intentionally not normalized again, and
whole-song lint is omitted. With `--only <track>`, it excerpts that part's full-length solo render
at the solo's level; use `song stems` when comparing parts at the full mix's trim.
Too busy: drop a part from a section or lower its `gainDb`. Muddy: move a part's octave,
drop a slash-chord bass from the pad, or lower the bass. Boring: vary which parts play per
section, add a `ramp` mix move (filter opening, a wetter reverb send, a 4-bar fade), change the
arp shape or rhythm. Reuse a tweaked instrument across tracks with the song's `instruments` block.
Harsh: lower the track `cutoff`. Repetitive melody: fewer notes, longer rests.

## 6. Hand to the owner

`beeps album open <songs...> --title "..."` prints the listening links before rendering, then stays
running while songs become playable individually. Share `share.url` immediately; keep the command
running until it finishes. Stdout is one JSON result (`status: "rendering"`); stderr carries JSON
progress and final ready/failed counts. A failed song leaves the others playable and exits nonzero.
Use `share.tailscaleUrl` on the tailnet when available and `share.localUrl` on the serving machine.
The page streams each ready track, skips unavailable tracks, and records love / keep / dud, tags and
whole-track notes. **Note here** captures the current position before the owner types; saved moment
notes include the section and exact render identity. `beeps album feedback <id>` returns all notes and `beeps album list` lists the project's albums.
Shared links are read-only by default; use `beeps preview create --kind album --id <id> --feedback`
when requesting notes. Never paste legacy owner-token links into chat. See [preview links](../../docs/preview-links.md).
Revise from the notes and open a new album; earlier albums retain their audio and feedback.

For a game that should react to play, add an `adaptive` block (layers and states;
`references/song-format.md`) and export with `--layers --manifest`. The full mix of an adaptive
song is never heard (every layer at once), so judge `beeps song states <name>` instead: each
state as its own piece, at the loudness it will play. Plan a score whose songs crossfade with
`beeps song compat`, and listen to each state's layers alone (`song-adaptive-states`).

## 7. Deliver to the web

A web game hosts encoded files, not WAVs, and the codec can change a loop's length or seam. Default to Ogg Opus at 48 kHz
(`beeps build`, `beeps compress`), use MP3 only for Safari before 18.4 (never `+bitexact`, never without the Xing tag), and
budget decoded memory, not download size: 26.3 MB per stereo 68.6 s layer. Then `beeps verify`,
`beeps loopcheck <files> --engines chromium,firefox,webkit`, and `beeps player selftest` on a real device. Format table, exact
settings and the checks: `skills/beeps-ship/references/web-delivery.md`; build, lock and CI: skill `beeps-ship`.

Another synthesizer to perform the song (a WASM synth, hardware-style engine or a game's own voices)? `beeps song score <name> --out <file>`
writes the compiled notes, harmony and sections as `beeps/score@1`; `references/song-format.md` ("Scores for other synthesizers")
says which checks still apply.

Guitar, metal or rock (distorted guitars, a kit, riffs, a score with one song per level)? `references/guitar-and-metal.md` has the
instrument recipes, riff notation and the pitfalls; the reasoning is in `craft/GUIDE.md` section 11.

Ambience or music built from recordings (a place made of events, a kit made of doors and engines)? `references/recorded-material.md` has what
worked, what a listener rejected and how it was checked.

## Never

- Put a loudness literal anywhere: `gainDb` is balance between tracks only.
- Hand over a song you have not looked at, or a single take as "done" when the owner asked to choose.
- Ship bass notes below E1 or sections that exist only on paper (lint `song-register`, `song-unused`).

## Done bar

Every song renders with zero lint errors, you have looked at each look.png, and the owner has heard
the album (or explicitly waived it). Export with `beeps song export <name> --wav <path>`.
