# Agent Beeps release notes

[Current release](README.md#what-changed-in-0431) · [All releases on GitHub](https://github.com/ehartye/agent-beeps/releases)

## What changed in 0.43.0

All seven skills now ship with Codex, Gemini CLI and Antigravity manifests alongside Claude Code.
Codex includes starter prompts and a local marketplace. The audio engine and game player are unchanged.

## What changed in 0.42.0

- **`beeps song score <name> --out <file>`** writes a song's compiled score as `beeps/score@1` for another synthesizer to perform,
  without rendering: every note in beats with its written and sounding pitch (track `root`, `transpose` and `fixed` applied),
  sections, a harmony timeline (chord, root, tones, slash bass), an estimated key, mix moves and the `adaptive` block. No existing
  sound changes; no render key moves; the runtime is untouched.

## What changed in 0.41.0

Cleaner handoff to target projects with less release churn. Vendored game-player files (`beeps player export`) now stamp only `(player 5, engine 4)` in file headers and write `{ "player", "engine" }` to `VERSION.json`, dropping the plugin semver so unrelated `agent-beeps` releases diff zero vendored files. The generated `agent-beeps-runtime` package is now versioned independently via `RUNTIME_PACKAGE_VERSION` (`4.0.0`, major matching `ENGINE_VERSION`) in `scripts/build-runtime-package.mjs`, and `scripts/release-check.mjs --remote` validates `origin/runtime` against it and peels annotated release tags. `beeps-ship` documents baked audio files plus `index.json` as the default handoff with no vendored player required and keeps `beeps build --check` / `E_TOOLCHAIN` at authoring time rather than as a target-CI gate. No engine, render-pipeline, or build-hash change: existing locked audio remains reusable.

## What changed in 0.40.0

Sounds with weight. Seven layered archetypes build a sound from a noise crack, a driven noise body,
a short low tone, a struck resonator or grains, and a tail in a room: `gunshot`, `impact-flesh`,
`impact-metal`, `blade`, `explosion-heavy`, `magic-cast` and `creature-roar`. `generate hit`,
`generate explosion` and `generate creature` now sample them with the rest of their family, so
a seed returns a different set than before. Prompts and `mutate --toward` take three more
directions: `heavier`, `noisier` and `grittier` (heavy, thick, noisy, less beepy, gritty, distorted).
Two warnings name the beep: `tonal-impact` for a hit, gunshot or explosion that measures as a
steady pitched tone, and `thin-blast` for a gunshot or explosion with little energy from 60 to
250 Hz. `gunshot` and `blade` have tail ceilings of their own. No engine or pipeline change:
built sounds keep their hashes.

## What changed in 0.39.0

A song track may now play a fixed sample instrument: a patch whose layers include a verified
recorded sample, sequenced at its recorded speed and pitch. Such a track must set `fixed: true`
and may not use a root, a nonzero transpose, pitch expression or velocity transpose mappings;
[the song format](skills/beeps-music/references/song-format.md) has the rules. Sample
dependencies are checked before a cached render is reused, and `song render`, `stems`, `export`,
`album open` and `build` read the project's sample store. Song pipeline 8: every song's build
hash changes. A song with no sample instrument renders the same bits, so `beeps build --adopt`
re-keys a lock without rendering.

## What changed in 0.38.0

The exported [game player](skills/beeps-ship/references/game-player.md#music-transport-and-output-measurement-player-5)
adds music-only pause/resume with a preserved position and a caller-owned terminal
analyser tap after the master clipper. Shared-context audio keeps running during a
music hold. Paused buffers, outgoing crossfades, interrupted loads and tap edges have
explicit cleanup. Player version 5 reports paused state and scheduled/non-loop positions.
Chromium signal tests cover transport and ownership; hardware listening and Safari/iOS
qualification remain separate. Existing exported players require an explicit re-export.

## What changed in 0.37.0

An explicit [locked-toolchain check launcher](docs/locked-runtime-checks.md) selects
a compatible installed managed runtime before checking existing audio delivery.
It verifies receipt/content/platform identity, refuses missing or ambiguous
compatibility, and preserves the checker's full recipe/output hashing. No automatic
render, adoption, runtime installation or global relink occurs. Ordinary launcher
behavior is unchanged; wrappers must opt into the check-only route.

## What changed in 0.36.3

Shared kit, build-lock and server-registry mutations now use real cross-process exclusion and atomic JSON publication. Contention fails with retryable `E_LOCK`; process death releases ownership without age-based lock theft. Kit renders refuse to overwrite changed same-name evidence. Independent registry additions survive startup publication. Read [shared-state rules](docs/shared-state.md) for local-filesystem, cooperating-version and per-slice directory boundaries; daemon startup remains separate.

## What changed in 0.36.2

Pull requests and main pushes now run the full Vitest suite on Ubuntu with two workers and a 25-minute job limit, alongside the existing booth and cross-platform ownership jobs. Chromium audio and FFmpeg MP3/Opus must work before tests start. CI retains the JSON report and names every legitimate skip; unexpected skips and missing golden/hygiene coverage fail the job. Player memory and self-test checks now exercise both 44.1 and 48 kHz devices without assuming the host default.

## What changed in 0.36.1

Test-started audition daemons now retain an authenticated connection to the test coordinator. They drain on teardown or owner disconnect, including cancellation after the starter CLI exits. Tests use an isolated beeps home and loopback ephemeral ports; cleanup confirms drainage before removing only that run's temporary root. Ordinary user audition servers remain persistent.

## What changed in 0.36.0

Build PCM sound sprites from ordered canonical PCM16 WAV files with `kind: "sprite"` recipes and the `wav-master` target. Packing preserves integer samples, inserts fixed 100 ms gaps, and delivers an authenticated `beeps/audio-sprite@1` frame map through build, lock, catalog, store and portable fetch. See [the build contract](docs/build-lock-and-store.md).

## What changed in 0.35.1

- **Plugin listing icon:** the plugin now carries `.claude-plugin/icon.png`, shown in the plugin listing. No code, command or rendered output changes.

## What changed in 0.35.0

- **Section times in song sidecars (opt-in):** `song export --manifest --sections`, and `"sections": true` on a song recipe in `beeps.build.json`, list every played section of the form with its start and end in seconds and in frames. Existing sidecars, lock files and build hashes are unchanged unless a recipe asks for it. `sections` on a patch recipe is a schema error.

## What changed in 0.34.1

- Short SFX now use smaller envelope-analysis windows when a 20 ms window would yield fewer than two observations. This fixes false decode-verification failures for clips shorter than 40 ms.
- Frame-count, loop and signal-quality checks remain in force. Engine and render-pipeline versions are unchanged, so existing locked audio remains reusable.

## What changed in 0.34.0

Acoustic-style and guitar instruments in the library, and `song stems` says which track limits the mix's loudness. No existing sound changes; no render key moves.

- **12 new instruments** (66 in all): `upright-bass`, `brush-snare`, `ride`, `vibraphone`, `organ`, `acoustic-guitar`, `clean-guitar`, `power-chord-muted` and `power-chord-open` (root, fifth and octave in one driven layer: write the root), `lead-guitar`, `dist-bass` and `metal-snare`. They follow the recipe in the guitar and metal reference, render with no lint errors in a song, and were measured, not heard.
- **`song stems` peaks:** the report now has `peaks`: the loudest moments of the mix and, for the ones within 1 dB of the loudest, which track's own stem is on top at each. When the loudness trim stopped at the true-peak ceiling (`peakLimited`), a note names the part to lower first. Before this the report ranked stems by overall level, which says nothing about which part makes the peaks: lowering the loudest stem moved a peak-limited tribute track by under 1 LU.
- **Library instead of copies:** the dinner and pump playlists now name library instruments (`upright-bass`, `punch-kick`, `clap`, `open-hat`) instead of carrying inline copies; the audio-relevant content is identical, and the sealed manifest was refreshed.

## What changed in 0.33.0

A dance-music synth set in the library, and LFOs that keep time with a song. No existing sound changes; no render key or hash moves.

- **26 new instruments** in `library/instruments` (54 in all), the synths written for the tribute album: `supersaw`, `trance-lead`, `prog-pluck`, `rave-stab`, `prog-pad`, `hoover`, `screech`; the basses `acid-bass`, `reese`, `bounce-bass`, `wonk-bass`, `wobble` and `growl`; the chopped vowels `vox-ah`, `vox-oo` and `vox-ee`; and the drums and effects `deep-kick`, `punch-kick`, `snare-dub`, `snare-dnb`, `clap`, `open-hat`, `crash`, `riser`, `sub-boom` and `glitch`. A song names them like any other instrument; `beeps instruments` lists each with its root and what it is for.
- **`lfo.sync`:** an optional field on a layer's LFO, in cycles per beat. A song plays the LFO at `bpm / 60 x sync` Hz (`sync: 2` is eighth notes), so a wobble stays in time at any tempo; `rate` stays as the fallback for a patch played on its own. `wobble` is `sync: 2` and `growl` `sync: 3`; a `{ base, set }` override of `/layers/0/lfo/sync` picks another division. Patches that do not use it are unchanged, and `ENGINE_VERSION` stays 4.
- **Tribute album:** the twelve tribute tracks on the playlists page now use the library instruments instead of carrying their own copies, and were re-rendered with the synced wobbles.

## What changed in 0.32.0

`beeps build` judges expectations for assets it did not rebuild. No sound changes; no render key or hash moves.

- **The gap:** an `xExpect` block is deliberately not part of an asset's input hash (editing one must not re-bake the sound), so a built asset was "unchanged" and was never re-judged: tightening a brief on a built sound passed the build until the sound next changed. The build now renders (from the cache when it is warm, so usually without starting a browser) each unchanged patch that has a block and fails with `E_VERIFY` naming each asset, check and measured value. `build --check` stays render-free and does not judge.
- **Environment:** the dev dependencies this repo declares (`@noble/hashes`) and the optional `ffmpeg-static` were missing from the maintainer's checkout, which hid seven tests behind "known failures" for eleven releases; with `npm install` they pass, and the full suite is green.

## What changed in 0.31.0

`generate` candidates say what they render. No sound changes for a candidate that was already in the scale; no render key or golden hash moves.

- **Scale-snapped sampling:** the archetype sampler draws free frequencies, and the project scale then moved them at render time, so every pitched candidate arrived with `N_SCALE_SNAP` notices (793.33 Hz written, G5 rendered). `sampleArchetype` now takes the project scale (`generate` passes it) and snaps each numeric source pitch and pitch-envelope target to the nearest note of it, so the patch says what it plays. Only the pitches move: every other sampled parameter is exactly what the same seed drew before, and with `scale.snap` off, or with no scale given (the engine graph goldens, `hook prepare`), the output is unchanged. A seeded `generate` set therefore differs from 0.30.0 in its pitches, by at most half a scale step, and is otherwise the same.

## What changed in 0.30.0

Opt-in notification sounds for an agent session. Nothing plays unless you turn it on. No sound or music changes to existing sounds; no render key moves.

- **`beeps hook`:** `prepare` renders four short, quiet sounds (done, success, failure, attention) from library archetypes into the beeps home folder, once, with Chromium; `settings` prints the `settings.json` fragment that runs `beeps hook event` on Stop, Notification and Bash results (the plugin ships no `hooks.json`, because a plugin hook runs for everyone who installs it); `enable` and `disable` write `hooks.json` in the beeps home folder, and `BEEPS_HOOKS=1` or `0` overrides it; `play <name>` and `status` do what they say.
- **Evidence, not hope:** `hook event` maps Stop to done and Notification to attention. A Bash result plays success only for an explicit exit status of 0 and failure only for an explicit non-zero one, and only for build, test and lint commands; a result with no exit status, or any other command, is silent with the reason in the JSON. It always exits 0, plays detached (no waiting) and skips a sound that follows another within 400 ms.
- **Players:** PowerShell's `SoundPlayer` on Windows, `afplay` on macOS, `paplay`, `aplay` or `play` on Linux; with none found it says so and does nothing.
## What changed in 0.29.0

Five archetypes the target use cases were missing. No change to any existing sound; no render key moves.

- **`notification`** (a soft two-note chime, rounder and longer than `confirm`), **`stinger`** (a hard hit with a bell tail), **`fanfare`** (four stepped sawtooth notes, the last held), **`riser`** (noise and a tone that climb together and cut off, 1.5 to 3 s) and **`transition`** (a swell of filtered air over a low body, 0.6 to 1.4 s). Each has its own family, a `recipe` sentence, and is in [`docs/reference.md`](docs/reference.md).
- Each was sampled across 40 seeds and rendered and linted in a test: all 40 pass every error-level craft rule, so `generate` keeps a full set. I looked at their contact sheets; the owner's listen is still the acceptance for how they sound.
- The engine graph golden file gains 60 hashes (546 to 606) for the new archetypes; no existing hash moved.
- Known: `generate` candidates carry `N_SCALE_SNAP` notices, because the sampler draws free frequencies that the project scale then moves (true of every pitched archetype, not only these).

## What changed in 0.28.0

Text readback, a spectrogram difference and a golden-kit gate. The spec had these as 0.28.0 and 0.29.0; they shipped together. No sound or music changes; no render, hash or cache key moves.

- **`beeps song roll <song>`:** a song as text for an agent that cannot view the look image, built from the notes the renderer will play. A step grid for rhythm parts and a piano roll for pitched ones (highest pitch first, one column per sixteenth, `o` starts a note, `#` holds it), 8 bars per call by default (`--section`, `--track`, `--bars 9-16`), with `next` naming the following window and `rowsOmitted` when a part has more than 18 pitches.
- **`beeps sample digest <id|file>`:** the text twin of `sample overview`: one row per time window (`--windows`, 24 by default) with rms and peak dB, centroid, a steady pitch and the events that start in it; `--start` and `--end` narrow it.
- **`beeps diff <a> <b>`:** a signed spectrogram difference between two patches (rendered at their kit seeds) or audio files. The JSON gives mean dB per octave band over the whole sound and per third of it, the feature deltas and hints; the image (`--out`, or under `.agent-beeps/renders/diffs`) is blue-white-red on a frequency by time grid, red where the second sound has more energy.
- **`beeps kit golden bless|check`:** a blessed render of each kit sound in `.agent-beeps/golden/` and a check that classifies today's render as `identical` (same samples), `equivalent` (different samples, every measure inside its tolerance) or `different` (with what moved, by how much, and the timbre distance in dB). Tolerances are in the file and can be overridden per sound. Exit 1 on `different`, on a sound with no blessing and on one that will not render.

## What changed in 0.27.0

Safer outputs, a generated reference, worked examples. No sound or music changes; no render, hash or cache key moves.

- **Path safety:** a command that writes a path it was given checks it first (`src/path-safety.ts`). An output that is, or sits around, an input, or that differs from an existing file only in case (one file on Windows and macOS), is `E_CONFLICT` before anything is written; the wrong extension is `E_USAGE`. Applied to `export` and `song export` (`--wav`), `look --out`, `sample overview --out`, `compress` (the output folder may not be, contain or sit inside the source), `song stems --out`, `family --out` and `runtime export --out`. `compress` now checks before it looks for ffmpeg.
- **Reference:** [`docs/reference.md`](docs/reference.md) is generated from the files: the archetypes with how each is built, the sound collections, the instruments and every craft rule. Every archetype file now carries a required `recipe` sentence (also in `beeps archetypes`); a drift test keeps the page current.
- **Worked examples:** `beeps-compose` opens with the four-step loop and links three complete runs (a UI chime, an impact that must stay short, a training-video bed) with the fields to read at each step; a test checks their commands and flags against the CLI.
- **Song notices:** `N_PARTIAL_ABOVE_NYQUIST` (an instrument partial at the highest written note would sound at or above 0.45 of the sample rate) and `N_CUTOFF_CAPPED` (a keytracked cutoff would pass the engine's 22 kHz cap) in `song check` and `song render`, computed from the document without changing the engine. These were the two items deferred in 0.25.0.

## What changed in 0.26.0

Strict schemas: the step after the warning. **Breaking for a file that carries a key the format does not know.** No sound or music changes; no render, hash or cache key moves.

- **Unknown keys are errors.** For four releases (0.22.0 to 0.25.0) a stray key in `project.json`, an instrument override (`{base, set}`) or a batch operation was stripped and reported as `N_UNKNOWN_KEY`. Now each is `E_SCHEMA`, with the `pointer` of the key and the key as `received`, and every command that reads the project stops on it. A misspelled `scale`, `snap` or `value` can no longer leave a default in silence. Fix: correct or remove the key; the error names it.
- **Song recipes:** `variants` or `seed` on a song recipe in the build config is `E_SCHEMA` (`/<id>/seed`), where it was hashed and never read. Remove it from the recipe; patch recipes are unchanged. A song recipe that carried a non-default `seed` rebuilds once without it, because the seed was part of its hash.
- **Code:** the `N_UNKNOWN_KEY` notice, the tolerant parse that backed it and the queue that carried project-file notices into a command's JSON are gone. `N_OPTION_IGNORED` stays for `init`.

## What changed in 0.25.0

Honest feedback, Phase 3: the small places a command told the caller less than it did. No sound or music changes; no render, hash or cache key moves.

- **Reasons for missing numbers:** a pitch that is `null` carries `pitchReason`; `generate` and `mutate` print the `seed` they used (the random one when none was given); a render with samples that are NaN or infinite fails with the count instead of writing silence or clicks; `taste` says whether it read the project or the global profile only.
- **Lists that left things out:** `album list` names albums it could not read (`unreadable`); `bundle` lists symbolic links and hidden directories holding sidecars that it did not search (`skipped`); `audition status` and `wait` count log lines that could not be read (`malformedEvents`) and say when the agent cursor was unreadable and restarted (`cursorReset`); `lint` notes project patch files that are not valid patches and so were left out of the sibling checks; `family` warns about CSV rows with fewer cells than the header; `audition formats` lists the presets it added (`addedPresets`, the hidden WAV reference).
- **Things that were accepted and did nothing:** `N_UNUSED_FIELD` for `hitBeats` and `note` on a pattern with no `steps` and for extra numbers on a note tuple (`song new`, `song check`, `song render`); `export` reports `replaced` and lists variant files an earlier export left beside the new one (`stale`); `--jobs 0` and `--worst 0` are usage errors instead of a quiet 1 or "all"; `instruments rebase` counts the cutoffs it held at the edge of the range (`clampedCutoffs`).
- **Runtime inputs:** a baked render of a patch with an `xRuntime` block says it used each input at its default (`N_RUNTIME_AT_DEFAULTS`, info).
- **Not changed, on purpose:** keytracked cutoffs capped inside the engine, and song partials above 0.45 of the sample rate, would need per-note engine instrumentation and are covered by `song-register` and the patch-level `nyquist` rule; a set candidate with a project patch's name still resolves to the project patch first (documented in the `loadPatch` hint); archetype sampling redraws are deterministic and fail loudly after ten.

## What changed in 0.24.0

Patch expectations, second step: write the numbers for an existing sound, and keep refinement inside the brief. No sound or music changes; no render, hash or cache key moves.

- **`lint --derive-expect`:** prints, per patch, `derived.xExpect`: a block the sound passes as it measures now, with room around each number (duration 25 % over, attack and tail 50 % over with a floor, centroid within a third of an octave, pitch within 50 cents, direction as measured). Edit it and save it into the patch to hold a sound still. The rules are in [`docs/expectations.md`](docs/expectations.md).
- **`mutate`:** checks every child against the `xExpect` block of the patch it was bred from and drops the ones that miss; the set's `report` counts them (`dropped` with reason `expectation` and the kinds missed, and `expectationMisses`). Children do not carry the block. A direction that contradicts it drops everything and fails with `E_RENDER` and a hint; `--ignore-expect` keeps the children.
- **Skill:** `beeps-compose` mentions both.

## What changed in 0.23.0

Patch expectations: a patch can say how the sound must measure, and the tools that already render it check the claim. No sound or music changes; no render, hash or cache key moves, and no library patch gains an expectation.

- **`xExpect`:** an optional block of strict checks on a patch (`duration`, `attack`, `energy-length`, `tail`, `centroid`, `flatness`, `crest`, `pitch`, `pitch-direction`, `true-peak`, `no-clipping`, `peak-limited`), each reading a feature `beeps measure` already prints, in fixed units. An unknown kind or field, `min` above `max`, or a pitch with no target is an `E_SCHEMA` error with a pointer. Kinds, fields and units: [`docs/expectations.md`](docs/expectations.md), generated from the check registry. Like `xRuntime`, it is not part of a render key and a runtime cue leaves it out, so editing an expectation never re-bakes a sound.
- **The verdict:** `beeps lint` and `beeps kit check` add an `expectations` object per patch that has a block: `passed`, and one check per entry with `outcome` (`pass`, `fail`, or `unmeasurable`, which fails because a contract that cannot be checked is not met), `expected`, `actual`, `unit`, the `pointer` of the entry and a `hint` on which parameters move the measurement. Every declared variant is checked and a failure names the first one that fails. A failed expectation exits 1; it is not a lint error or warning, because lint rules cite sources and an author's brief has none.
- **`build`:** a recipe whose patch fails its expectations is not shipped (`E_VERIFY`, with the verdict in `details`) when the build renders that asset.
- **`capabilities`** lists the kinds (`expectKinds`). **Skills:** `beeps-compose` has a short "Say what the sound must be" section, `patch-format.md` documents the field, and `beeps-craft` says how an expectation differs from a rule.
- **Fix:** `kit check` reported the wrong seed for a sound that came after one that failed to render (0.21.0); each result now carries its own.

## What changed in 0.22.0

Honest feedback, fourth step: unknown keys and the places a song loses something are reported. No sound or music changes; no render, hash or cache key moves.

- **Unknown keys:** the project, an instrument override (`{base, set}`) and a batch operation are strict schemas now. For this release a stray key is stripped and reported (`N_UNKNOWN_KEY`, with a pointer) so an existing file still loads; a misspelled `scale` or `value` no longer leaves a default in silence. From 0.25.0 it is an `E_SCHEMA` error. A project-file notice appears in the `notices` of whichever command read the project.
- **Songs:** `song new`, `song check` and `song render` report a pattern that runs past its section (`N_PATTERN_TRUNCATED`) and a master delay whose tail the render caps at 8 s (`N_DELAY_TAIL_CAPPED`, also for a patch delay in `render`, `export` and `lint`). `song stems` lists `omitted` tracks and marks a silent stem `silent: true` instead of a bare `null`; a silent adaptive state is `silent: true` with `null` levels instead of -99.
- **Build and albums:** `build` returns `warnings` (song-layer sums, channels that differ) and `notices` for `variants` and `seed` set on a song recipe, which were hashed and never used. `album open` ends its progress with the `failures` (index, name, error); `album list` counts `ready` and `failed`.
- **Skill:** the notice guide covers the new codes.

## What changed in 0.21.0

Honest feedback, third step: the state behind a result is reported. No sound or music changes; no render, hash or cache key moves.

- **Loudness trim:** a sound whose trim hit its limit (+24 / -36 dB for patches and songs, +-12 dB for an adaptive state) now says so: `N_TRIM_CLAMPED` in `render`, `measure`, `look`, `lint`, `export`, `kit check` and `song render`, `features.delivered.trimClamped` in the render's `meta.json`, and a warning from a song export with `--layers`. Before, `trimDb` quietly showed the limit.
- **Runtime inputs:** `runtime look` and `runtime live` check `--set` / `--input` / `--to` before rendering anything: a value that is not a number, or an input the patch does not declare, is a usage error. A value outside the declared range is clamped and says so (`N_INPUT_CLAMPED`); `params` echoes what was used.
- **Kit and seeds:** `render`, `measure`, `look`, `lint` and `kit check` now use the seed recorded in the kit for a kit sound, as `export` already did (an explicit `--seed` still wins), and report it; they used seed 1, so a checked sound could differ from the one that shipped. `kit add` on an existing entry keeps its audition seed, returns the entry it replaced as `replaced`, and warns (`N_KIT_REPLACED`) when its priority or trim changed.
- **Names:** a project patch or song with a library name hides the library one; `instruments` marks `shadowedBy`, `song list` marks `shadows`, and `song check` and `song render` warn when a song plays a shadowing patch (`N_NAME_SHADOWED`).
- **Skill:** the notice guide moved to `skills/beeps-compose/references/notices.md`, linked from `beeps-compose`.

## What changed in 0.20.0

Honest feedback, second step: candidate sets and the commands around them now say what they dropped or ignored. No sound or music
changes; no render, hash or cache key moves.

- **`generate` and `mutate`:** the result carries a `report` (`requested`, `kept`, `tried`, `dropped` with a reason each, `notSelected`; `mutate` adds `unchanged` and, with `--like`, `blendFallbacks`) and always `tried = kept + notSelected + dropped.length`. `N_SHORT_SET` says the set is smaller than asked for; `N_STEERING_CANCELLED` and `N_STEERING_UNUSED` say when prompt words steered nothing. A set with nothing in it is `E_RENDER` (with the first drops in `details`), not an empty result. `mutate --count` is checked (1 to 8), and a parent that does not render is an error instead of a quiet "no direction".
- **`batch`:** removing an array entry that is not an index in range is an error naming the operation (it used to remove the first entry); removing a key the patch does not have is listed under `noops`, not `changed`.
- **`init`:** on an existing project, `--scale` and `--target` change nothing and the result says so (`existing`, `ignored`, `N_OPTION_IGNORED`).
- **`look`:** with one ref, `--out` now writes the image there.
- **`compress`, `player selftest`:** a bitrate that is 0 or not a number, and a `--port` that is not an integer, are usage errors instead of quietly using the default.
- **Skill:** `beeps-compose` names the new codes in its "read the notices" block.

## What changed in 0.19.0

Honest feedback: the places where a command quietly did something other than what the caller asked now say so. No sound or
music changes; no render, hash or cache key moves.

- **Notices:** a structured `notices` array (`code`, `severity`, `message`, and `pointer`, `requested`, `applied`, `hint` where they apply), listed in [`docs/notices.md`](docs/notices.md) and `beeps capabilities`. `N_SCALE_SNAP` reports a pitch the project scale moved (in `render`, `measure`, `look`, `lint`, `export` and `kit check`); `N_VARIANTS_IDENTICAL` and `N_NO_VARIANTS` report variants that cannot differ. The `warnings` and `notes` arrays stay.
- **Errors:** every error carries a `category` (`input`, `environment`, `outcome`, `transient`, `bug`) and `retryable`; a patch that fails the schema echoes the rejected value as `received`. Usage errors from option parsing carry them too.
- **`crossover`:** `--t` must be a number from 0 to 1; a blend that is not a valid patch is `E_SCHEMA` instead of a renamed copy of the first parent; an existing name needs `--force` (`E_CONFLICT`); the result lists `parents` and `t`.
- **`kit check`:** a sound that fails to render stays in `sounds` as `ok: false` with its error, and the command exits 1. It used to vanish from the list and the kit rules.
- **Variants:** `measure --variant` and `export --variant` reject an index the patch does not declare (`E_USAGE`); before, they rendered the patch as written.
- **Skill:** `beeps-compose` opens with what to read in `notices` before describing a result.

## What changed in 0.18.1

Fixes and tooling from an internal architecture review; no new sound or music features.

- **Lint:** `reverb-preset-only` accepts every preset the schema does, including `space`.
- **Errors:** a malformed option value is `E_USAGE` (exit 2) instead of `E_RENDER`; a bug in beeps (`TypeError`, `ReferenceError`) is `E_INTERNAL`, with the stack behind `BEEPS_DEBUG=1`. Pointer, rebase and runtime-verification failures carry codes.
- **Discoverability:** `beeps capabilities` lists every runnable command (75, not 37), [`docs/cli.md`](docs/cli.md) is generated from the CLI, every command is mentioned in the README or a skill (tested), and the delivery references now live under the `beeps-ship` skill.
- **Engine:** an unknown source type throws instead of building silence.
- **Game player:** `player.dispose()` stops everything, aborts in-flight loads and clears timers; the loader's `fetcher` receives `{ signal }`.
- **Internals:** Chromium opens lazily (a fully cached `render` no longer starts a browser), one worker pool, one render-cache helper, one JSON-pointer module, shared pitch math and sample limits in the engine.
- **Repository:** tests run under one temp root that is removed afterwards, `docs/RELEASING.md` and `scripts/release-check.mjs` describe and check a release, and a ship eval case joins the evals.

## What changed in 0.18.0

The `song-written-pitch` lint now leads with the cure that keeps the sound: build the instrument at the register it plays, in the song's `instruments` block, with its filter cutoffs scaled to match. `beeps instruments rebase <name> --to F4` (or `--by -12`) prints that override. `fixed`, `root` and `transpose` stay, but the advice now says they change what you hear. Test-suite fixes: a media-position race in the booth browser tests and a justified timeout for the slowest render test.

## What changed in 0.17.0

`beeps sample overview <normalizedId|file>` shows the shape of a recording of up to 120 seconds before
you crop it: an image (waveform, loudness arc, spectrogram, numbered segments) and a list of natural
segments, each at most ten seconds, with peak, loudness, event count and rate, clipping and cut flags
and a ready `sample prepare` line. `--start`/`--end` zoom into a stretch; `--no-image` skips the
browser. It proposes; the owner's ear chooses. [Long recordings](skills/beeps-compose/references/hybrid-sources.md).

## What changed in 0.16.0

Recorded sources can now supply the contact detail in a procedural SFX patch. `beeps sample import`
retains the original and a canonical 48 kHz snapshot; `sample prepare` crops, fades and applies gain
with a replayable frame recipe. Prepare a named patch, add/edit procedural layers, save and
render/lint/look, then `sample bundle` the **final edited patch**. `sample sync` restores it elsewhere.
Bundles default to prepared dependencies only. Explicit `--include-preparation` adds normalized
source snapshots and replay recipes (possibly including outtakes), never original encoded imports,
import receipts or private local paths. [Hybrid workflow and limits](skills/beeps-compose/references/hybrid-sources.md).

The limit is eight layers per patch; a prepared source is 1–480000 frames at 48 kHz, mono/stereo
(up to ten seconds). Imports are at most 64 MiB and normalized snapshots at most 120 seconds.
Samples are finite, unpitched one-shots: sample pitch envelopes/pitch LFOs, loops and stretching
are unsupported. Sample-containing song tracks require `fixed: true` without root, nonzero transpose, pitch expression
or velocity transpose mappings. Gain/cutoff LFOs remain available. Attenuation and an output
true-peak ceiling cannot restore an already clipped recording's transient.

Engine 4 adds verified dependency loading to live cues: resume the context in a user gesture, await
`loadCueAssets`, then build a fresh voice per play. Build/store/standalone Node.js fetch carry each
cue's prepared source closure; baked delivery uses the existing player contract. Rebuild locks/cues
on upgrade. Legacy procedural PCM and golden graphs are unchanged; render keys and cue metadata
change. [Runtime API](docs/runtime.md) · [Delivery](docs/build-lock-and-store.md).

[Hear Fuse](https://ehartye.github.io/agent-beeps/#fuse): three rows and nine takes in the existing
booth, comparing a recording, procedural body and hybrid at measured max-momentary loudness.
[Metal](library/examples/fuse/README.md), [Tommy five bursts](library/examples/fuse-tommy/README.md)
and [M16 one sustained burst](library/examples/fuse-m16/README.md) include portable sources and recipes.
Measurements do not imply owner listening approval.

## What changed in 0.15.0

FM operators now have optional normalized breakpoint envelopes for their modulation index:
linear ramps, steps and exponential decays, independent of the audible amp envelope. The reusable
browser scheduler is the foundation; FM depth is its first application. [Authoring reference](skills/beeps-compose/references/patch-format.md#fm-index-envelopes).

[Hear Flux](https://ehartye.github.io/agent-beeps/#flux): three pairs synthesized live in the existing
booth, with measured max-momentary loudness matching. Download the static and shaped recipes.

Engine 3 prevents an older runtime from silently accepting an enveloped cue. Rebuild audio
locks/cues on upgrade; legacy patch PCM and golden graphs are unchanged. Recorded/hybrid asset
preparation, source resolution and delivery are a separate workflow.

## What changed in 0.14.0

Notes can carry their own pitch and brightness curves. Tracks can map performed velocity to an
instrument's `xRuntime` input, shaping tone, FM index or envelopes as well as loudness. Existing
note tuples still work. [Author expressive notes](skills/beeps-music/references/song-format.md#expressive-notes),
or hear [Touch: eight bars, two performances](https://ehartye.github.io/agent-beeps/#touch).

Song pipeline 7 invalidates cached song renders; rebuild song locks with the new toolchain.
The sound-effect engine version remains 2. MIDI/MPE import and live controller input are future work.

## What changed in 0.13.1

Documentation only (#54): no code, schema, engine or pipeline change, so no render key or lock hash moves.

- `craft/GUIDE.md` section 11 and `skills/beeps-music/references/guitar-and-metal.md`: process notes from building a guitar-driven
  metal score, labeled as notes (no new lint rule). The guitar amp chain (`drive` is `tanh(kx)`, so the input spectrum and the
  filter after it decide the tone, and a power chord is one additive layer), double-tracking, riff notation, the bass floor when
  moving a key, and the render, look and stems loop with the traps it found.
- Craft notes from listening, recorded as heard: a metal draft read as a JRPG overworld because of the writing (relative-major
  chords, an arpeggiated lead), not the pitch or timing; a wailing siren reads as police; a lead over a scored chorus reads as a
  keytar, so some moods want no melody at all; and five variants of one song are not five songs.

## What changed in 0.13.0

Two read-only commands for matching a recording you were given (#52). Additive: `ENGINE_VERSION` stays 2 and
`SONG_PIPELINE_VERSION` stays 6, so no render key and no lock hash changes.

- `beeps analyze <audio...>` measures any audio file, with no project. WAV (16-bit or float) is read directly; MP3, Ogg,
  FLAC and 24-bit WAV go through ffmpeg (`ffmpeg-static`, `BEEPS_FFMPEG` or the PATH) and are resampled to 48 kHz, with
  `sourceSampleRate` saying what the file was. It reports the `measure` features plus the active span, repeated events
  (onsets, per-event level, rate, interval regularity, the level in the gaps between events, repeat strength), the mean
  event per band (peak time, time to fall 10 and 20 dB) and the octave-band spectrum. Rate, interval and gap-level fields
  are `null` when nothing repeats (repeat strength under 0.12) or when the signal above 800 Hz is under -50 dBFS, so an
  engine or drone reports no rate.
- `beeps compare <reference> <candidate>` gives signed deltas (candidate minus reference) and plain-language hints: gap
  level, rate, timing regularity, crest, band share, per-band decay, clipping. Export a patch or song first, then compare
  the WAV. The thresholds come from gunfire clips and synthetic trains; treat the hints as indicators.
- `readWav` accepts `WAVE_FORMAT_EXTENSIBLE`, the header ffmpeg writes for float output.
- Skill guide: `skills/beeps-compose/references/matching-a-reference.md` (what an analysis holds, which patch lever answers
  which number, and how to build a burst of repeating events as a song).

## What changed in 0.10.0

Songs now render reproducibly (#45). Before, one song with one input hash could render several ways (one example song:
five distinct mixes in eight renders, differing by up to 0.08 of full scale). Chromium's garbage collector
ran mid-render, since songs are built while the context is suspended, and disposed nodes the render still needed (a modal
drum's resonators, a delay's feedback loop), while bus filters lost their state when the channel count flipped.
Offline renders now keep their nodes alive and pin each bus's channel count.

- `SONG_PIPELINE_VERSION` is 6 (`ENGINE_VERSION` stays 2). Song render keys change; sound effects keep their render keys,
  and a song-pipeline bump no longer changes a sound effect's lock hash after this one release re-keys them.
  `beeps build` stops with `E_TOOLCHAIN` until you pass `--allow-toolchain-change` or `--adopt`.
- Hash impact, measured on 28 songs from a game project: all 28 now render identically over four renders, two of them with a
  collection forced every 50 ms. The old engine gave 3 to 8 variants per song in eight renders on a loaded machine; the new
  render equals the old most frequent one for 23 of 28 songs and some old variant for 27 of 28. A locked song may therefore
  hold a variant other than the canonical one.
- Migration: `beeps build --adopt` re-keys the lock to the new toolchain with no rendering, keeping the locked files. To
  move songs to the canonical render: `beeps build --only <song ids> --all --allow-toolchain-change --verify-determinism`,
  commit the lock, `--push`. Files change only for songs that held another variant.
- `--verify-determinism` on `build`, `song render` and `song export` renders each song twice and fails with
  `E_NONDETERMINISTIC` when the two differ. Reproducible means bit-identical on one machine and Chromium build; see
  `docs/build-lock-and-store.md`.
- `loopcheck --engines` reports the lead as `n/a` when no source WAV is beside the file; `BEEPS_FFMPEG` errors say it must
  be the path of the executable.

## What changed in 0.9.0

Additive tools from a game project's friction ledger and the delivery backlog (#31 to #43). No engine or pipeline
constant changed (`ENGINE_VERSION` 2, `PIPELINE_VERSION`, `SONG_PIPELINE_VERSION` and `EXPORT_PIPELINE_VERSION`
unchanged), and every new field is optional, so existing patches and songs keep their render keys and bytes.

- Songs: track `fixed` and `transpose`, and a `song-written-pitch` lint (#32).
- Patches: opt-in `stereo` for `noise` and `grains` (#31); a `voice` source and eight `creature*` archetypes (#35);
  a layer `highpass` and a precise `no-dc` fix (#38); project `familyOffsets` and `meta.loudnessOffsetDb` (#40).
- Authoring: `beeps family`, N validated patches from a template and a param table (#34).
- Player (player 4): `memoryBudgetBytes` with LRU eviction, `unload`, `prefetch`, `layerLoading: 'state'`, `memory()` (#37).
- Delivery: `loopcheck --engines` (#33), seam metrics (#36), `player selftest` and encode-rate checks (#41),
  `audition formats` for a blind A/B of delivery formats (#39), `song export --trim-tail` and crest-aware `song stems` (#43),
  and the web delivery guide in the beeps-music skill (#42).

## What changed in 0.8.0

Renders are now bit-exact for a seed (#29). Before, any sound where three or more signals meet in one node
(three or more layers; `metal`, unison, `additive`, `modal` or multi-modulator `fm` sources; reverb plus delay;
every song) could come out 1 LSB different in a few samples from one render to the next, because Chromium sums
the connections into a node in an order that changes between runs. The engine now sums each of those points
through a fixed chain of two-input gains, and song notes through a pool of voice slots.

- `ENGINE_VERSION` is 2, so every render key changes: render caches re-render once, export sidecars and
  manifests carry new `renderKey`s, and `beeps build` stops with `E_TOOLCHAIN` until you pass
  `--allow-toolchain-change` (or `--pull` assets someone already built).
- Existing patches can differ from their 0.7.0 renders by rounding only: 1 LSB in a handful of samples, loudness
  and true peak unchanged to 0.001 dB. Re-exporting is optional; committing the new files once makes later
  re-exports reproduce them byte for byte on the same Chromium build.

## What changed in 0.7.0

Fixes for friction found building a game's audio (#24 to #27). Defaults are unchanged: existing patches render
exactly as before, and engine, pipeline and export versions are not bumped, so render caches and `beeps build`
locks stay valid.

- `beeps sync <dir>` mirrors a folder of committed patch files into the project (adds, replaces changed,
  validates all first, `--dry-run`). `new` is unchanged.
- `variation-on-repeating` counts hand-made sibling patches (`<stem>-<n>` names in one family, or a shared new
  optional `meta.variantOf`), found in the project or on the command line.
- `package.json` approves `ffmpeg-static@5.3.0`'s install script (`allowScripts`), so npm 11 no longer warns.
- `no-dc` names the fixes that work and the likely layers (new pointer `/layers/<i>`); new opt-in
  `fx.dcBlock: true` adds a 10 Hz DC blocker on the layer mix.
- `render`, `look` and `export` summaries carry `features.peakLimited`.
- `lint` output gains an optional top-level `notes` array (informational; never changes the exit code):
  `kit-rules` when a patch is in the kit or has family members (kit-level rules run only in `kit check`), and
  `effect-tail` when reverb or delay leaves 0.2 s or more of near-silence.
- `tail-ceiling` and `no-dc` messages are longer (rule ids and severities unchanged).
- `export --channels 1` (mono; identical channels keep their samples) and `export --trim-tail <dBFS>`
  (cuts a near-silent end); both off by default.
- Docs: calling beeps from a script on Windows, lint exit codes, the export seed rule.
