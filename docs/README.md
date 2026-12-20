# Agent Beeps documentation

Start with [installation](../README.md#install) and [your first sound](../README.md#first-sound).
The README covers the current version. See the [changelog](../CHANGELOG.md) for older behavior.

## Make and review audio

| Task | Guide |
| --- | --- |
| Install or repair the runtime | [Setup](../skills/beeps-setup/SKILL.md) |
| Write or edit a sound | [Compose](../skills/beeps-compose/SKILL.md) · [Patch format](../skills/beeps-compose/references/patch-format.md) · [Recordings](../skills/beeps-compose/references/hybrid-sources.md) |
| Check how a sound behaves | [Craft](../skills/beeps-craft/SKILL.md) · [Expectations](expectations.md) · [References](reference.md) |
| Compose a song | [Music](../skills/beeps-music/SKILL.md) · [Song format](../skills/beeps-music/references/song-format.md) |
| Compare takes and review preferences | [Audition](../skills/beeps-audition/SKILL.md) · [Taste](../skills/beeps-taste/SKILL.md) |
| Look up a command | [Generated CLI reference](cli.md) |

## Deliver audio to a game

- [Ship audio](../skills/beeps-ship/SKILL.md) and [compare delivery formats](delivery-format-audition.md).
- [Export a game player](../skills/beeps-ship/references/game-player.md) or [play live cues](runtime.md) with the [runtime package](runtime-package.md).
- [Manage the build lock and store](build-lock-and-store.md), [check a locked runtime](locked-runtime-checks.md) and [coordinate shared state](shared-state.md).

## Maintain the project

[Development](../README.md#development) · [Release checklist](RELEASING.md) · [Notices](notices.md) · [License](../LICENSE)

The [design specifications](superpowers/specs/) and [implementation plans](superpowers/plans/)
are historical records. Commands, version numbers and unfinished checklists there reflect the
dates of those documents. Use the current guides above to run the plugin.
