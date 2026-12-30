# Combat and environmental effects by ear

Start by naming what a player must recognize and when. Map the event to the actual
file, gain, pitch range, cooldown, variants and other uses. A weapon might share a
cue with a critical hit or a door. Give it a separate identity before replacing
that file across the game. Keep a baseline and change one thing per comparison.

## Pick the source

- Start in **Beeps** for a one-shot with precise layer starts, swept filters,
  resonances, independent decays or repeat variants. Use [runtime inputs](runtime-inputs.md)
  when a small number of game controls can drive the patch directly.
- Start in **Felucca** for a playable charge, moving noise wash or resonator that
  needs a synth engine. Inspect NOISE, FM6 or PHYS in felucca-synth. Compare
  the dry voice with the simplest Beeps version before adding a dependency.
- For a fixed hybrid, render a checked 48 kHz WAV once. Use the
  [sample workflow](hybrid-sources.md). Import with provenance, prepare with
  the returned normalized ID and a name, then add the timed layers. Keep the
  engine document and bundle the final patch. The same route takes an authorized
  recording when a surface needs more detail. A recorded layer has fixed pitch.

## Listen for the event

The numbers below are starting points. Work on copies and read render notices,
especially scale snapping on nearby pitches. Keep the project scale intact.

| Event | First pass | If it misses |
| --- | --- | --- |
| Energy weapon | Start with `laser` or a copy of `comet-blaster` from the [library](../../../docs/reference.md). Pair a 15–25 ms discharge with a falling saw and a lower FM body. Try an 85 ms sweep over 150 ms of recoil. | A long exposed sweep can sound like a jump. Shorten it while retaining enough movement to distinguish the shot from a kinetic hit. Keep held charge separate so fire responds immediately. |
| Explosion | Try `explosion-heavy`. Put the pressure hit under the first crack, a smaller fracture about 70 ms later, then grains thinning over the rumble. | If it reads as static, close the noise filter faster. If only bass remains on headphones, retain a midrange fracture and check through a small speaker. Save the long collapse for rare events. |
| Psionic blast | Start with `magic-cast`. Replace a bright bell with two close, slowly diverging tones swelling over a low FM pulse. Let a filtered rush open as the pulse recedes. | If it reads as loot, remove stepped pitches. If it reads as another gun, reverse the direction of the spectral movement. Check that mono still carries the pulse. |
| Metal clang | Try `impact-metal` with inharmonic modal ratios 1, 1.47, 2.83 and 4.62. Follow the strike with a quieter second contact around 75 ms. Compare a short Felucca FM6 GLASS BELL layer starting 9 ms late. | A sustained buzzy metal source can obscure the strike. Mute it, then bring back only enough ring to identify the object. If the ring reads as a chime, damp it. |
| Frequent impact | Combine a short high crack, a falling band of noise and a low body. Shorten modal decays to tens of milliseconds. Vary the surface, keep timing stable. | If every contact sounds like a kill, reserve the ring or heavier second contact for breaks. Trigger a burst accent once, even on multiple targets. |

## Make a place

Separate a continuous bed from intermittent details and local machinery. Compare
stereo Beeps noise or grains with Felucca NOISE WIND or RAIN. Use independent
drift and sparse contacts so a drip never announces a loop boundary. If wind
sounds like a passing motor, reduce resonance and modulation depth. Crossfade
inside steady audio and listen across three joins. Move between rooms, stop
the machine and leave the scene. Check that its sound actually ends.

## Run a listening test

1. Export both takes at the same target and compare at similar perceived level.
   Feed the WAVs to an audio-capable host or isolate playback and review the
   captured audio. Starting playback alone proves nothing about audibility.
   Hear the attack, body and tail separately by muting suspect layers.
2. Restore playback gains. Try eight shots with rotating variants, impacts
   just after each shot, the environment underneath and an enemy warning halfway
   through. Use actual event spacing when known. Test the fastest allowed burst,
   pitch extremes and mono. Check the delivered codec and listen for clicks,
   chopped releases, repetitive timing and lost cues.
3. If the warning disappears, compare shorter tails and fewer simultaneous
   contacts first. Then briefly lower competing voices and restore them smoothly.
   Replay with the warning unchanged. Check the summed peak and listen for pumping.
4. Save a short before/after and a busy scene. Record the exact take, one audible
   observation, the edit and what survived replay. Label offline simulations and
   untested devices. Measurements and images support the listening notes. They
   cannot substitute for hearing or for the owner's choice.
