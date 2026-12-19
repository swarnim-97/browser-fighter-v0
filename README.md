# Ember Clash · Browser Fighter v0

A local, single-player Babylon.js fighting prototype for desktop and touch browsers with WebGL. Choose two of six original low-poly fighters for a local match against the computer. The match runs entirely in the tab. The gameplay brief and the later decisions about disputed entries take precedence over the earlier online notes.

![Fighter selection in Chrome](tests/home.png)

## Choose a matchup

On the home screen use **← / →** to change your fighter and **↑ / ↓** to change the computer’s fighter. On touch screens or with a mouse, use the arrows next to each name. Both models update immediately. Choosing the other fighter swaps sides. Press Enter or tap **Play computer** when ready.

The HUD shows P1 on the left and CPU on the right. The choices last through round resets, rematches and returns to the home screen. Reloading restores Flint versus Rivet. From the pause or results menu, choose Return home to change fighters.

| Fighter | Visual style | Movement |
| --- | --- | --- |
| Flint | Red karate uniform, blond crest | Planted stance and straight punches |
| Tala | Green top, loose trousers, high ponytail | Capoeira sway and sweeping kicks |
| Rivet | Blue armored robot, visor and piston gloves | Compact boxing guard and driving punches |
| Vesper | Hood, long pink scarf and shin guards | Kickboxing guard with a raised lead knee |
| Rook | Heavy build, leather harness and championship belt | Wide wrestling stance and arcing arm motions |
| Fenn | Pointed ears, fox tail and folded jacket | Open-palm kung fu stance and turning kicks |

All six share controls, commands, hitboxes, health, timing and damage. Their fighting styles affect animation only.

[Flint and Rivet](tests/home.png) · [Tala and Vesper](tests/roster-tala-vesper.png) · [Fenn and Rook](tests/roster-fenn-rook.png) · [In combat](tests/fight.png) · [Portrait picker](tests/touch-home.png) · [Landscape picker](tests/touch-roster-wide.png)

## Run locally

1. Open Chrome with WebGL enabled. Press Command-O on macOS or Ctrl-O on Windows and select `site/index.html`. Keep the other files under `site/` alongside it.
2. Tap Play computer or press Enter. The first Play action enables audio. Tap Moves or press M to view the move list.
3. Win two rounds to win the match. Each round starts at 144 HP and lasts up to 60 seconds. A double KO or tied timeout awards neither side a point. The next round or final result follows after three seconds.
4. Tap Rematch or press Enter from results. Tap Return home or press H from results or pause. Leaving the window pauses play and clears the held controls.

No dependency installation, build command, server, network connection or account is required. Only the tests use Node. The browser runtime is bundled locally.

## Touch controls

Open the game in a browser tab on a phone. For phone testing across your local network, serve only `site/` with a static server on a trusted network and open that server’s address. A desktop file URL is local to that computer.

After Play, touch devices show an eight-way pad on the left and attack buttons on the right. Either orientation works. Landscape leaves more horizontal space between the controls.

- Hold left or right to walk, double tap to dash, and slide diagonally for combined directions. Hold up to jump or down to crouch. A brief up/down tap sidesteps. Release the pad for neutral guard or hold down-back for low guard.
- Tap **1 / 2** for left / right punches and **3 / 4** for left / right kicks. Hold down and tap **4** for a low kick. Tap **1**, then **2** for a two-punch string.
- At close range touch **1 + 3** or **2 + 4** together to throw. Break with **1** or **2** respectively. The same input windows apply to keyboard and touch.
- Tap the pause icon, then Resume or Return home. Opening Moves suspends combat while you read. Changing orientation clears held touches.

[Portrait screenshot](tests/touch-portrait.png) · [Landscape screenshot](tests/touch-landscape.png)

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

With P1 on the left, move right to close distance. Try S, then Down+Z for a high strike into a low sweep. Use Down+X for a low opener against a stationary guard. Standing still blocks single high and mid attacks, so look for openings during movement and recovery. The CPU uses the same defense.

Button presses within two ticks form a chord. For a string, separate presses by 3 to 20 ticks. The recognizer waits two ticks for a possible chord before starting a move. Directions in the list are relative to facing. FC starts with Down, then move to down-forward. The somersault needs two seconds of crouch before Up+S+Z+X. See [the reference audit](REFERENCES.md) for conditions and damage exceptions.

## Verify

From this folder, using an existing Node installation (tested with Node 24) and an existing desktop Chrome or Chrome for Testing executable, run

```sh
node tests/check.js
node tests/audio.js
node tests/chrome.mjs --screenshots
node tests/chrome.mjs --mobile --screenshots
```

The Chrome runner checks the standard macOS application, the local Puppeteer Chrome for Testing cache and common Linux paths. For other locations set `CHROME` to the executable path. It uses a private DevTools pipe, a fresh profile under tests and software WebGL for the local files only. It removes its own profile on exit. Omit `--screenshots` to avoid replacing [home](tests/home.png), [gameplay](tests/fight.png) and [results](tests/result.png).

- The `--mobile` run includes the desktop suite, then enables Chrome touch emulation with the iPhone 16 viewport (393 × 852 and 852 × 393 at 3×). It also checks smaller layouts and reduced browser height. With `--screenshots` it writes only the touch screenshots. It uses DevTools touch events for navigation, movement and attacks. For exact combo and damage checks it manually advances the simulation with the CPU disabled in the disposable test tab. The game itself always uses the CPU. This does not verify physical iPhone Safari, browser edge gestures or real device performance.
- The roster checks cycle through all six models, compare starting stances, render a kick and verify its damage for each fighter. They also check exchanging sides, stable scene node counts, HUD names and rematch selections. Mobile checks cover both arrow selectors and rotation before play.
- The shared combat suite replays every enabled row on both sides, checks command selection, level, damage data and animation mapping, and exercises collision, throws, guard, timing, rolls, CPU observation and probabilities, round outcomes and complete seeded matches. Replays compare the engine with the catalog. Independent checks cover selected reference entries and actual damage, not a second independent transcription of every row.
- P2 exists only in the tests. I/J/K/L correspond to up/left/down/right and T/Y/G/H to 1/2/3/4. The test invokes the same keyboard decoder for these bindings. The shipped game always runs one human against the CPU.
- Audio tests check the generated samples, levels, lengths and loop. The Chrome test checks WebGL, the shared suite, view projection, keyboard interaction, audio state, blur, UI transitions, a scripted winning result, rematch and an accelerated CPU win. Some cases deliberately set tick, position or health to reach boundary conditions.
- Manual follow-up on the target machine should check sustained frame pacing, multi-key rollover on the physical keyboard, volume balance on speakers, camera comfort, and readability at the desired screen sizes. Automated checks do not judge those.

## Implementation and assets

- `site/combat.js` holds the move catalog, fixed-tick simulation, collision, CPU and clip selector. Combat runs at 60 Hz using an accumulator with a 250 ms catch-up cap per frame. Elapsed time beyond that cap is discarded after severe stalls. Active attacks lock their facing. Free fighters track one another.
- The CPU sees a delayed snapshot of opponent position and action, first at tick 12, then decides every 24 ticks if free. Busy opportunities are skipped. At more than two units the weights are 70/10/10/10 for approach, dash, step and idle. At or below two units they are 45/20/10/15/5/5 for attack, guard, crouch guard, retreat, step and idle. The seven specified attacks have equal weight. Plans use the normal input decoder and combat rules. Neutral guard and idle have the same defensive effect. The CPU never reads keyboard state.
- `site/fighters.js` defines the six procedural models and style profiles. `site/stage.js` builds their articulated poses, shadows, arena floor, mountain and temple backdrop, and perspective tracking camera. The visible circle has radius six. The floor extends beyond it for composition. `index.html` and `style.css` contain the original vector lettering and interface. `game.js` connects the controls, clock, HUD and effects. `touch.js` tracks each finger and feeds the keyboard decoder. `touch.css` places the controls and accommodates mobile safe areas.
- `site/audio.js` synthesizes the sound effects and a 138 BPM, 32-beat electronic loop locally. No samples, commercial game artwork, extracted clips, remote fonts or music files are used.
- The only external runtime is [Babylon.js 9.40.0](https://www.npmjs.com/package/babylonjs/v/9.40.0). Its unchanged browser bundle, [Apache license](site/vendor/license.md) and [notice](site/vendor/NOTICE.md) are under `site/vendor/`. Bundle SHA-256 is `d252dd1d16e568d1194273179c227341c602e5be3536eb84e118b160d72883a0`.

## Gaps and decisions before release

1. The roster uses procedural Babylon.js geometry and a shared skeleton. Character-specific move lists, statistics and collision shapes remain outside this version.
2. [Reference gaps](REFERENCES.md) include all disabled commands, the unreachable tackle tree, ambiguous damage, and the prototype interpretation of special properties. No frame-perfect accuracy is claimed.
3. Procedural poses are placeholders. Idle, walk, crouch, jump, steps, guard, hit, throws, launch, knockdown, roll, rise and KO have state-driven poses. Punch and kick strings reuse the same limb and height families. The double and triple kicks reuse kicks, the two somersault variants use a raised kick, and the throws share reach, catch and fall poses. Reversals use the guard pose. Dashes reuse the walk cycle. Hammer, shoulder, drive and launcher have specialized branches. There is no paired throw choreography, hand-to-body constraint or motion capture. Some poses can intersect at point-blank range.
4. The scenery behind the 3D floor is a fixed illustrated backdrop. Camera tracking favors a side view. Very narrow screens, GPU performance and audio mix need human review. The generated music and effects are placeholders.
5. No publishing, credentials, telemetry, matchmaking, online synchronization, game server or second playable human mode. For static hosting, the document root is **only `site/`**, with `index.html` as the entry point. Retain the relative asset paths and vendor notices, serve JavaScript and CSS with their usual MIME types, and exclude tests and private workspace notes. No deployment target or final publish action has been chosen or performed.
