# Agent Beeps

Make game sound effects and music with a coding agent. Describe a sound, compare takes in a
browser and ask for changes by ear. Keep the editable JSON patches and scores alongside your
game. Export audio files or play the patches live with Web Audio.

**[Listen to Matter](https://ehartye.github.io/agent-beeps/)** · [Play 42 original tracks](https://ehartye.github.io/agent-beeps/playlists/) · [Install](#install) · [First sound](#first-sound) · [Documentation](docs/README.md)

The listening booth works without installation. Play the reel, trigger the eight effects
or [compare a recording with its synthesized and hybrid versions](https://ehartye.github.io/agent-beeps/#fuse).

## Install

Install **Git** and **Node.js 24 or newer with npm** first. Choose one install source
per client to avoid duplicate skill listings. The Hartye and standalone marketplaces below
are for Codex and Claude Code. For Google clients, use the repository directly.

### Google clients

**Gemini CLI** - run `gemini extensions install https://github.com/ehartye/agent-beeps`.
Check `gemini extensions list` and `gemini skills list`, then ask Gemini to use `beeps-setup` in a fresh session.

**Antigravity** - run `agy plugin install https://github.com/ehartye/agent-beeps`.
Check `agy plugin list --json`, then run `/beeps-setup` in a new session.

These commands install from GitHub. They do not require a listing in a Google marketplace.

### Hartye marketplace

The [Hartye marketplace](https://github.com/ehartye/hartye-claude-plugins) includes agent-beeps
alongside the other Hartye tools. Adding the catalog does not install all its plugins.

**Codex** — run in your terminal:

```sh
codex plugin marketplace add ehartye/hartye-claude-plugins
codex plugin add agent-beeps@hartye-plugins
```

Start a new Codex session in your game or app project, then ask:

```text
$agent-beeps:beeps-setup
```

**Claude Code** — run inside a Claude Code session:

```text
/plugin marketplace add ehartye/hartye-claude-plugins
/plugin install agent-beeps@hartye-plugins
/reload-plugins
/agent-beeps:beeps-setup
```

### Standalone marketplace

This repository contains its own single-plugin marketplace, named `agent-beeps`.
Register it directly to install agent-beeps independently of the Hartye collection.

**Codex** — run in your terminal:

```sh
codex plugin marketplace add ehartye/agent-beeps
codex plugin add agent-beeps@agent-beeps
```

Start a new Codex session in your game or app project, then ask:

```text
$agent-beeps:beeps-setup
```

**Claude Code** — run inside a Claude Code session:

```text
/plugin marketplace add ehartye/agent-beeps
/plugin install agent-beeps@agent-beeps
/reload-plugins
/agent-beeps:beeps-setup
```

## First sound

Run `beeps-setup` after installing or updating the plugin. Allow a few minutes for npm
dependencies and Chromium. Setup installs the runtime under `~/.agent-beeps/releases/`
(override with `AGENT_BEEPS_HOME`) and uses `npm link` to register the CLI globally.
The skills use the managed launcher. A successful setup reports `ok: true` and a CLI version.

Open your game or app project and ask your agent:

> Use beeps-compose to generate six coin pickups for a cozy platformer. Open an audition
> so I can compare them. Wait for my pick before exporting a WAV.

The agent initializes `.agent-beeps/` in your project. It renders candidates in Chromium,
checks their levels and opens a listening page. Pick a favorite, ask for a shorter tail
or compare two takes. Your choices help rank future sets. For a music example, ask
`beeps-music` for a four-bar menu loop with a soft bass and a bell melody.

**Keep audition URLs private.** The server listens on all interfaces (default port 47301).
Anyone who can reach it and has the link receives its access token. Use a trusted network.
Project files live under `.agent-beeps/` and global taste data lives under the Beeps home.
See [setup and storage](skills/beeps-setup/SKILL.md) for details.

## Examples

- [Matter](showcase/README.md) includes the score, patches, measurements and booth build instructions.
- [Playlists](playlists/) contains the JSON scores for all four collections.
- Compare the [metal](library/examples/fuse/README.md), [five-burst](library/examples/fuse-tommy/README.md) and [sustained](library/examples/fuse-m16/README.md) recording studies.
- Explore [instrument patches](library/instruments/), [sci-fi songs](library/songs/sci-fi-exploration/) and [expressive notes](skills/beeps-music/references/song-format.md#expressive-notes).
- [Hear Colony](https://ehartye.github.io/agent-beeps/#colony) and inspect its [effects](library/sounds/colony-sfx/) and [ambient music](library/songs/colony-ambient/).

## What changed in 0.43.1

Security update: zod 4.6.7, which no longer exhausts memory on oversized input. No sound, render or player change.

[Earlier releases](CHANGELOG.md) · [Workflow](#workflow) · [Commands](#commands) · [Shipping audio](#shipping-audio) · [Development](#development)

## Workflow

1. **Compose**: `beeps generate coin --count 6 --prompt "coin pickup for a cozy platformer"`
   oversamples an archetype, renders and measures each candidate, drops lint failures, and keeps a
   diverse set (ranked by the owner's taste once it has data). The agent checks the contact sheet and listens when audio input is available.
   For combat and environmental cues, [compare at play rate](skills/beeps-compose/references/effects.md).
2. **Predict**: `beeps predict --set <id> --pick 3 --shortlist 3,5 --why "..."` seals the agent's
   guess before the owner hears anything.
3. **Audition**: `beeps audition open --set <id>` returns a read-only `share.url` for listening.
   Keep the full owner link private. With local controls the owner works through
   - **Lineup**: keep and dud, loudness-matched, with ×5 / ×75 repeat, play-with-kit, a pad bed and
     laptop/phone speaker simulation.
   - **Duel**: A vs B, sides randomised, next pair chosen where the model is least sure.
   - **Refine**: brighter, darker, punchier, softer, shorter, longer, less harsh, more character,
     more like #k, surprise.
   - **Ship**.

   For a sampler of different sound roles, use `beeps audition open --set <id> --flow explore`.
   It offers labeled playback without duels, voting, or predictions. Pads show the patch name
   and `meta.description` (intended use), in exploration and comparison views alike.

4. **Refine rounds**: `beeps audition wait` hands the agent each refine request; `beeps mutate
   <champion> --toward darker` breeds variations that measurably move that way; `beeps audition
   round` adds them. In hand-off mode the server breeds rounds itself.
5. **Ship**: the champion is saved to `.agent-beeps/patches/` and the kit at its measured loudness
   trim; the reveal shows whether the agent and the taste model called it.

## Commands

The table below groups the commands you reach for most. [`docs/cli.md`](docs/cli.md) lists every command with its description, generated from the CLI itself (`node scripts/gen-cli-docs.mjs --write` after adding one), and `beeps capabilities` returns the same list as JSON.

| Command | Does |
|---|---|
| `capabilities` | schema, source types, archetypes, directions, error codes |
| `init` | create `.agent-beeps/` (scale, loudness target) |
| `archetypes`, `generate` | browse sound families and generate diverse candidates that pass lint |
| `family` | one template patch + a table (JSON/CSV/`--row`) -> N validated patches: `{{param}}` placeholders, `/pointer` columns, seeded `a..b` ranges and `--jitter`, `--lint`, `--set`, `--out`, `--dry-run` |
| `new`, `sync`, `batch`, `list` | save patches; mirror a directory of committed patch files into the project (`sync <dir>`, validates all first); atomic create/set/remove/delete with `--dry-run` |
| `render`, `measure`, `look`, `lint`, `export` | render + trim, full features, look images and contact sheets, craft rules, WAV |
| `analyze <audio...>`, `compare <ref> <candidate>` | measure any audio file (WAV, or MP3/Ogg/FLAC through ffmpeg; no project needed): the patch features plus where the sound is, whether and how it repeats (onsets, rate, regularity, level between events, per-band decay of the mean event) and its spectrum; `compare` gives signed deltas and hints for matching a reference ([guide](skills/beeps-compose/references/matching-a-reference.md)) |
| `set create` | render patches you already authored into a candidate set (audition a hand-made kit with `--flow explore`) |
| `mutate`, `crossover` | direction-steered variations; blend two patches |
| `kit list/add/remove/check` | the project's shipped sounds and kit-level rules |
| `predict`, `audition open/wait/round/status/list/close/stats` | the owner's listening loop |
| `audition formats <bundle\|wav...>`, `audition formats-status` | blind-audition delivery formats: encodes the sounds through the compress presets (MP3 CBR/VBR, Ogg Opus) beside a hidden lossless reference and a low-pass anchor, serves a lettered rating page with a device decode check, writes `results.json`, and projects catalog bytes per preset ([guide](docs/delivery-format-audition.md)) |
| `serve` | the LAN audition server (idempotent; `--stop`) |
| `taste show/fit/stats/import` | the learned taste profile and prediction hit rates; `import` logs a game page's thumbs, or a delivery-format audition's `results.json` as delivery preferences (kept apart from the sound model) |
| `instruments`, `instruments rebase <name>` (`--by N` or `--to NOTE`) | bundled instrument patches songs can name; `rebase` prints the song-instrument override that builds one at another register, moving its pitched layers and scaling their filter cutoffs |
| `song new/list/check/render/lint/export` | compose, outline, render (parallel), lint and export music |
| `album open/feedback/list` | progressive LAN song playback: love/keep/dud, tags, whole-track and timestamped moment notes |
| `bundle <dir>` | collect export sidecars under a directory into `index.json`, the game player's catalog |
| `compress <dir> <outDir>` | re-encode an exported bundle as Ogg Opus (about 30x smaller) or, with `--format mp3`, as gapless MP3 for browsers without Ogg Opus, verify frame counts, alignment and loop wraps, write `<outDir>/index.json`; needs ffmpeg (`ffmpeg-static` optional dependency, `BEEPS_FFMPEG` set to the ffmpeg executable's path, or the PATH) |
| `loopcheck <files...>` | decode encoded audio and report frame count against its sidecar and the loop wrap (tick size, level step, and seam metrics: boundary step and slope jump in dB against a typical sample step, last zero-crossing phase, with a warning when the delivered seam is 3 dB worse than the source's); `--engines chromium,firefox,webkit` also decodes each file with `decodeAudioData` in those browsers at 48000 and 44100 Hz and reports frame delta and start lead against the source (the lead needs the source WAV beside the file or `--source`; without one it reads `n/a`, not a number) (non-zero exit on a delta; an engine that is not installed or has no Web Audio is reported, never passed) |
| `song states <song>` | adaptive songs: judge every state as its own piece (loudness, trim, range, seam, register overlaps among its tracks, lint) |
| `song compat <songs...>` | plan crossfades between songs without rendering: tempo relation, phase-lock, estimated key, harmony agreement per pair |
| `build` | incremental audio build from `beeps.build.json`: render, export, compress and bundle only assets whose input hash differs from the committed `audio.lock.json` (or whose outputs are missing or modified); `--check` renders nothing and exits 1 listing what is stale; `--only`, `--all`, `--target web-universal` (default), `web-mp3` or `wav-master`, `--pull` / `--push` with `--store dir:<path>` or `release:<owner/repo>`, `--adopt` (also re-keys a lock of an older toolchain without rendering), `--allow-toolchain-change`, `--verify-determinism` (render each song twice and fail the asset if the renders differ); a recipe's `delivery` (`baked`, `runtime`, `both`) also writes the runtime cue ([docs](docs/build-lock-and-store.md)) |
| `runtime export`, `check`, `verify`, `parity`, `perf`, `live`, `look` | the runtime path: write a patch's cue, lint it at its input corners, verify cues are current, compare baked and live voices (`--engines chromium,firefox`), time voice builds (`--bus`, `--plays N`), move an input mid-note, look at both renders ([docs](docs/runtime.md)) |
| `verify [dir or lock]` | outputs against the lock (sha256), the catalog, and Opus/MP3 container headers (length, tag, encoder id); `--decode` adds the loop checks |
| `store push/pull/status` | the content-addressed audio store (one tar per asset, named by input hash, immutable): a `dir:` directory or GitHub `release:` assets |
| `ci export <dir>` | vendor a zero-dependency `fetch.mjs`: `node fetch.mjs` materialises the audio from the store by hash and verifies it against the lock, no beeps, Chromium or ffmpeg |
| `player export <dir>` | vendor the browser game player (voice budget, priorities, crossfades, adaptive layers, safety clipper) into `<dir>/beeps-player/` |
| `player selftest [dir]` | write `<dir>/beeps-selftest/`: a static page that decodes a known 2 s loop (WAV control, Ogg Opus, MP3) through the vendored player's loader in a realtime and in 48000 and 44100 Hz offline contexts and prints frame delta and lead, with a copyable result; `--serve` serves it on the LAN to open on a real iPhone or Safari |

Every command prints JSON. An error that stops a command prints `{"error":{code,message,pointer?,hint?}}` to stderr
and exits 1, or 2 for a usage error (`E_USAGE`, including an option value that does not parse). A command that
works through several items (a batch render, a set, a family) reports each one in its stdout JSON, with `ok: false`
and an `error` for the ones that failed, and exits 1 if any did. `E_RENDER` is work that ran and failed;
`E_INTERNAL` is a bug in beeps (a `TypeError` or `ReferenceError`), not your input: rerun with `BEEPS_DEBUG=1` to
add the stack, and report it.

`beeps export <patch>` writes the render's own stereo WAV. `--channels 1` writes one channel (identical
channels keep their samples exactly; channels that differ, from the stereo reverb or a panned layer, are averaged and the
command warns), and `--trim-tail <dBFS>` (e.g. `-60`) cuts the near-silent end after the last sample at
that level, with a 10 ms fade over the kept quiet samples; both default off, and the sidecar's
`channels`, `frames` and `durationSec` describe the written file. `beeps build` does not apply them yet.

For game integration, add `--manifest` to `beeps export <patch> --wav audio/cue.wav` or
`beeps song export <song> --wav audio/theme.wav`. It writes an adjacent `<wav>.json` with the
asset's label, description, relative WAV filename, loop flag, exact duration, sample rate,
channels, render identity and measured delivered loudness/true peak. Roles default to `sfx`
for patches and `music` for songs; `--role ambience` overrides the role and requires `--manifest`.
Only songs authored with `loop: true` are labeled as loops. The sidecar marks
`normalizationAlreadyApplied: true`: play the WAV at its delivered level, without reapplying
the render's trim. Loudness names its metric (`momentary-max` for patches, `integrated` for songs).
A sound whose loudness target was moved off its family's stock offset (project `familyOffsets`, patch
`meta.loudnessOffsetDb`) carries `loudnessOffsetDb` (LU, already applied in the samples; informational).
Keep each WAV and its sidecar together when moving them. Without `--manifest`, export is unchanged.
Repeat `--manifest` when updating a previously manifested WAV; an ordinary export leaves any existing sidecar untouched.

`beeps export <patch> --variants --manifest` writes every declared variant as `<stem>.<i>.wav` (there
is no `<wav>` file itself; the sidecar is `<wav>.json`), and that sidecar lists them, their weights,
no-repeat and the patch priority; `beeps bundle` resolves the variant list from the sidecar. `beeps
song export <song> --layers --manifest` also writes each adaptive layer (`<stem>.<layer>.wav`,
loop-folded at the mix's trim) and reports `nullResidualDb`, how closely the layers sum back to the
mix.

`beeps song export <song> --manifest --sections` (or `"sections": true` in a `beeps build` song recipe) adds `sections` to the
sidecar: every played section of the form, in order, as `{ name, start, end, startFrame, endFrame }` in seconds and in sample
frames of the delivered file, so a game can play or loop one region of the song (an engine's markers or loop points). A name repeats
when the form plays that section twice. A song that loops fills the file (the last `endFrame` equals `frames`); a song that does not
loop keeps its reverb tail after the last section, so the file is longer than the form. It is opt-in: without the flag the sidecar and the
build hash are exactly as before, and with it the recipe's export hash changes. `beeps bundle` copies the field into `index.json`,
and `beeps compress` keeps it (it checks the frame count is unchanged).

## Game player

Export SFX and music sidecars into one folder (e.g. `public/audio/`), then `beeps bundle
public/audio` (writes `index.json`) and `beeps player export src/vendor` (vendors
`src/vendor/beeps-player/`). Import it and unlock it from a user gesture:

    import { createPlayer } from './vendor/beeps-player/player/player.js';
    const player = createPlayer({ catalog: '/audio/index.json' }); // wherever the server serves public/audio/
    button.onclick = () => player.unlock();
    document.addEventListener('visibilitychange', () => player.setHidden(document.hidden));

`player.play(id)`, `player.music(id)`/`player.ambience(id)` (crossfading beds) and
`player.setState(state)` (adaptive layers) do the rest: voice budget, priorities and crossfades are
automatic, and the master never hard-limits below its -1.5 dBFS knee. `player.retry()` re-fetches
after failed loads (e.g. on a sound toggle). For long music on phones, `memoryBudgetBytes`, `layerLoading: 'state'`,
`prefetch(ids)`, `unload(id)` and `memory()` bound the decoded audio kept in memory. Full API and error codes:
`skills/beeps-ship/references/game-player.md`.

## Shipping audio

For an app with many recipes, `beeps build` replaces hand-written export loops: a `beeps.build.json`
names the recipes, the output folder and a committed `audio.lock.json`; a build renders and encodes only
what changed, a store keeps every asset by input hash, and CI runs a vendored `fetch.mjs` instead of
rendering. Mechanism, lock schema and failure modes: [`docs/build-lock-and-store.md`](docs/build-lock-and-store.md);
the recipe an agent follows: the `beeps-ship` skill.

### Calling beeps from your own build script

A game repo that keeps its patches in a folder and drives beeps from a script (instead of `beeps build`)
usually runs `beeps sync <patchDir>`, `beeps kit add` per sound, `beeps lint`, `beeps kit check` and
`beeps export ... --seed 1` in turn. Three things to know:

- **Windows**: `beeps` on the PATH is an npm `.cmd` shim, so `spawnSync('beeps', args)` fails without
  `shell: true`, and `shell: true` with an args array prints Node's DEP0190 warning (arguments are not
  escaped). Run the CLI's own script with Node instead: no shell, no quoting, same on every OS.
  ```js
  import { spawnSync } from 'node:child_process';
  import { join } from 'node:path';
  const root = spawnSync('npm root -g', { shell: true, encoding: 'utf8' }).stdout.trim(); // a fixed string: no DEP0190
  const BEEPS_JS = join(root, 'agent-beeps', 'scripts', 'beeps.mjs');
  const beeps = (...args) => spawnSync(process.execPath, [BEEPS_JS, ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });
  ```
- **Exit codes**: every command prints its JSON on stdout. `lint` exits 1 only when a patch has an
  error (a warning alone exits 0), so a gate that also wants warnings reads `errors` and `warnings`
  from the JSON; `notes` lines are informational. Usage errors caught while parsing options exit 2, other failures 1, with
  `{"error":{code,category,retryable,...}}` on stderr (`retryable` is true only for `E_LOCK`, `E_SERVER` and `E_STORE`).
  A command that changed, clamped or ignored something adds a `notices` array; both tables are in [`docs/notices.md`](docs/notices.md).
- **Seeds**: `export` uses `--seed`, else the seed an audition ship recorded in the kit, else 1. `kit add`
  records no seed, so pass `--seed` explicitly when the build must not depend on audition history.
  Renders are bit-exact for a seed (since 0.8.0, on one Chromium build): exporting an unchanged patch
  twice gives the same samples, so a diff of committed WAVs means an input or the toolchain changed.

## Sound engine

Nine source types (`osc` with unison, `noise`, `fm` operators, `additive` partials, `modal`
resonators, Poisson `grains`, the 808 `metal` voice, formant `voice`, and prepared `sample`), per-layer pitch/amp/filter envelopes, LFO,
drive and pan, a generated-impulse reverb and a delay, an opt-in DC blocker (`fx.dcBlock`), and a
transparent safety clipper. Pitched
sources snap to the project scale. The engine is plain browser JavaScript
(`runtime/engine/patch.js`): games can import it and call
`buildPatch(audioContext, patch, { trimDb, variant, seed })`. For a game, prefer `build` from the runtime package
([Runtime path](#runtime-path)): named inputs, live handles and a shared reverb bus on top of the same graph.

Songs use `runtime/engine/song.js`: `buildSong(ctx, song, instruments, { lazy: true })` returns
`advance(t)`, which builds only the notes that start before `t`. Call it a couple of seconds ahead
of the playhead. Offline renders do this with `OfflineAudioContext.suspend()`, and it keeps a
multi-minute song's graph small. Songs are trimmed to `project.musicLoudness` (integrated, −20 LUFS
by default).

`beeps song render aurora-station --sections return` extracts that passage from the full delivered
WAV, preserving inherited mix settings, effects and level. The first request renders the whole
song; later excerpts reuse its cache. `--only pad --sections return` previews the full-length solo's
passage, labeled as a solo. Use `song stems` for parts at the full mix's trim.

## Development

For local Claude Code development, load a checkout for one session with
`claude --plugin-dir /absolute/path/to/agent-beeps`, then run `/agent-beeps:beeps-setup`.
Keep the whole checkout together: the skills resolve scripts and references relative to its root.

For optional cross-browser checks, run `node scripts/setup.js --browsers firefox,webkit`
before `beeps loopcheck --engines`.

```text
npm ci
npm test          # vitest; browser tests run when Playwright's Chromium is installed
npm run typecheck
node scripts/beeps.mjs capabilities
node scripts/gen-cli-docs.mjs --write        # docs/cli.md, after adding or renaming a command
claude plugin eval . --runs 2 --no-publish   # paired with/without-skill evals in evals/
```

The test coordinator supplies `AGENT_BEEPS_SERVER_OWNER` (a private loopback endpoint and random token) and an isolated `AGENT_BEEPS_HOME`. Do not copy this lease into ordinary sessions. Owned daemons acknowledge closure; teardown reports started/drained counts and retains the temporary root if drainage is unconfirmed. Owner disconnect also closes the daemon, with a five-second exit bound. No process-name or port-wide cleanup runs, and old temporary roots are not deleted based on age. A forcibly terminated run may retain its files for inspection.

See the [documentation index](docs/README.md) for build contracts, release checks and historical design notes.

## Runtime path

A patch ships baked (a file the game plays) or as a **cue** the game plays live in its own AudioContext, with named inputs
(speed, size, distance) bound to patch parameters through the optional `xRuntime` block of `beeps/patch@1`, a seed, a shared
reverb bus, and live `set()` while it sounds. Recipes in `beeps.build.json` choose `delivery: baked | runtime | both`; the lock
pins the cue; `beeps verify --parity` proves the cue plays as its bake (bit-exact in Chromium, within 1 LU and 30 Hz of centroid
across browsers). The game installs only the engine, as the generated slim package `agent-beeps-runtime`.

```js
import { build, parseCue, loadCueAssets } from 'agent-beeps-runtime';
const cue = parseCue(cueJson);
// Inside each play button's user-gesture handler:
await ctx.resume();
const samples = await loadCueAssets(ctx, cue, { baseURL: cueURL, signal });
const voice = build(ctx, ctx.destination, cue, { samples }).start(); // fresh on every play
```

Stop/replacement must abort pending loads and guard late completions; cache verified buffers, never
an already-started voice. The complete cancellable handler is in [`docs/runtime.md#playing-it`](docs/runtime.md#playing-it).
`build` remains synchronous with no I/O. `beeps runtime export | check | verify | parity | perf | live | look` author and measure it. When to pick which delivery, the
API, the input format, the measured costs and the compatibility notes: [`docs/runtime.md`](docs/runtime.md). The package and its
`runtime` branch: [`docs/runtime-package.md`](docs/runtime-package.md).


## Share preview links safely

Copy `share.url` from audition/album output into chat, or create a new link with
`beeps preview create --kind session --id <id>` (also `album` and `delivery`).
Links expire after one hour and are read-only by default. Add `--feedback` only
when ratings/notes are wanted; shipping and refinement stay with the owner.
`beeps preview revoke --id <share-id>` immediately invalidates a link.
Use `share.localUrl` on the server host and `share.tailscaleUrl` on the tailnet when
present. Do not share legacy top-level owner URLs: those carry the server token.
See [preview access and the reusable plugin pattern](docs/preview-links.md).
