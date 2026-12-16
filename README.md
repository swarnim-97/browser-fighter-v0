# Ember Clash · Browser Fighter v0

A local, single-player Babylon.js fighting prototype for desktop Chrome. One original low-poly martial artist appears twice, in red and blue. The match runs entirely in the tab. The gameplay brief and the later decisions about disputed entries take precedence over the earlier online notes.

![Chrome gameplay](tests/fight.png)

## Run locally

1. Open Chrome with WebGL enabled. Press Command-O on macOS or Ctrl-O on Windows and select `site/index.html`. Keep the other files under `site/` alongside it.
2. Press Enter to play against the computer. The first Play action enables the Web Audio mixer. Press M for the move list and Escape to close it.
3. Win two rounds to win the match. Each round starts at 144 HP and lasts up to 60 seconds. A double KO or tied timeout awards neither side a point. The next round or final result follows after three seconds.
4. Enter rematches from results. H returns home from results or pause. Leaving the window pauses play and clears the held controls.

No dependency installation, build command, server, network connection or account is required. Only the tests use Node. The browser runtime is bundled locally.

## Keyboard

| Keys | Action |
| --- | --- |
| Left / Right | Walk. Tap twice within 10 ticks to dash. |
| Up / Down | Hold Up for 7 ticks to jump, hold Down to crouch. Tap and release within 6 ticks to step in depth. |
| A / S | Left / right punch, notation 1 / 2 |
| Z / X | Left / right kick, notation 3 / 4 |
| A+Z / S+X | Front throw within 0.8 units. Break with A / S within 12 ticks of contact. |
| Neutral / Back | Guard high and mid. Back also retreats. |
| Down + Back | Guard lows and duck highs. Mid strikes still connect. |
| Direction while down | Roll after tick 20 of knockdown. |
| M / Escape | Toggle the scrollable move list / pause or resume |
| V / − / + | Mute / decrease / increase master level |
| Enter / H | Start, resume or rematch / home from a menu |

With red on the left, move right to close distance. Try S, then Down+Z for a high strike into a low sweep. Use Down+X for a low opener against a stationary guard. Standing still blocks single high and mid attacks, so look for openings during movement and recovery. The CPU uses the same defense.

Button presses within two ticks form a chord. For a string, separate presses by 3 to 20 ticks. The recognizer waits two ticks for a possible chord before starting a move. Directions in the list are relative to facing. FC starts with Down, then move to down-forward. The somersault needs two seconds of crouch before Up+S+Z+X. See [the reference audit](REFERENCES.md) for conditions and damage exceptions.

## Verify

From this folder, using an existing Node installation (tested with Node 24) and an existing desktop Chrome or Chrome for Testing executable, run

```sh
node tests/check.js
node tests/audio.js
node tests/chrome.mjs --screenshots
```

The Chrome runner checks the standard macOS application, the local Puppeteer Chrome for Testing cache and common Linux paths. For other locations set `CHROME` to the executable path. It uses a private DevTools pipe, a fresh profile under tests and software WebGL for the local files only. It removes its own profile on exit. Omit `--screenshots` to avoid replacing [home](tests/home.png), [gameplay](tests/fight.png) and [results](tests/result.png).

- The shared combat suite replays every enabled row on both sides, checks command selection, level, damage data and animation mapping, and exercises collision, throws, guard, timing, rolls, CPU observation and probabilities, round outcomes and complete seeded matches. Replays compare the engine with the catalog. Independent checks cover selected reference entries and actual damage, not a second independent transcription of every row.
- P2 exists only in the tests. I/J/K/L correspond to up/left/down/right and T/Y/G/H to 1/2/3/4. The test invokes the same keyboard decoder for these bindings. The shipped game always runs one human against the CPU.
- Audio tests check the generated samples, levels, lengths and loop. The Chrome test checks WebGL, the shared suite, view projection, keyboard interaction, audio state, blur, UI transitions, a scripted winning result, rematch and an accelerated CPU win. Some cases deliberately set tick, position or health to reach boundary conditions.
- Manual follow-up on the target machine should check sustained frame pacing, multi-key rollover on the physical keyboard, volume balance on speakers, camera comfort, and readability at the desired screen sizes. Automated checks do not judge those.

## Implementation and assets

- `site/combat.js` holds the move catalog, fixed-tick simulation, collision, CPU and clip selector. Combat runs at 60 Hz using an accumulator with a 250 ms catch-up cap per frame. Elapsed time beyond that cap is discarded after severe stalls. Active attacks lock their facing. Free fighters track one another.
- The CPU sees a delayed snapshot of opponent position and action, first at tick 12, then decides every 24 ticks if free. Busy opportunities are skipped. At more than two units the weights are 70/10/10/10 for approach, dash, step and idle. At or below two units they are 45/20/10/15/5/5 for attack, guard, crouch guard, retreat, step and idle. The seven specified attacks have equal weight. Plans use the normal input decoder and combat rules. Neutral guard and idle have the same defensive effect. The CPU never reads keyboard state.
- `site/stage.js` builds the original faceted mesh, articulated poses, shadows, arena floor, mountain and temple backdrop, and perspective tracking camera. The visible circle has radius six. The floor extends beyond it for composition. `index.html` and `style.css` contain the original vector lettering and interface. `game.js` connects the controls, clock, HUD and effects.
- `site/audio.js` synthesizes the sound effects and a 138 BPM, 32-beat electronic loop locally. No samples, commercial game artwork, extracted clips, remote fonts or music files are used.
- The only external runtime is [Babylon.js 9.40.0](https://www.npmjs.com/package/babylonjs/v/9.40.0). Its unchanged browser bundle, [Apache license](site/vendor/license.md) and [notice](site/vendor/NOTICE.md) are under `site/vendor/`. Bundle SHA-256 is `d252dd1d16e568d1194273179c227341c602e5be3536eb84e118b160d72883a0`.

## Gaps and decisions before release

1. The revised fighter has tall swept blond hair, an exposed face, gloves and contrasting red/blue martial-arts uniforms. It is an original character. There is no Paul Phoenix asset, Blender file or GLB. A supplied character model or artwork would be needed for that specific adaptation.
2. [Reference gaps](REFERENCES.md) include all disabled commands, the unreachable tackle tree, ambiguous damage, and the prototype interpretation of special properties. No frame-perfect accuracy is claimed.
3. Procedural poses are placeholders. Idle, walk, crouch, jump, steps, guard, hit, throws, launch, knockdown, roll, rise and KO have state-driven poses. Punch and kick strings reuse the same limb and height families. The double and triple kicks reuse kicks, the two somersault variants use a raised kick, and the throws share reach, catch and fall poses. Reversals use the guard pose. Dashes reuse the walk cycle. Hammer, shoulder, drive and launcher have specialized branches. There is no paired throw choreography, hand-to-body constraint or motion capture. Some poses can intersect at point-blank range.
4. The scenery behind the 3D floor is a fixed illustrated backdrop. Camera tracking favors a side view. Very narrow screens, GPU performance and audio mix need human review. The generated music and effects are placeholders.
5. No publishing, credentials, telemetry, matchmaking, online synchronization, game server or second playable human mode. For static hosting, the document root is **only `site/`**, with `index.html` as the entry point. Retain the relative asset paths and vendor notices, serve JavaScript and CSS with their usual MIME types, and exclude tests and private workspace notes. No deployment target or final publish action has been chosen or performed.
