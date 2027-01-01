# Billiards Bank — Rules

## Goal
Clear every target ball in each level. A target counts only when the cue ball reaches it after contacting at least one cushion during the current shot.

## Controls
- Drag from the cue ball in the direction you want it to travel, then release to shoot.
- The farther you drag, the more power the shot has (up to a fixed maximum).
- Use **Reset level** or press **R** to restart. The level selector switches between the two layouts.

## Levels
1. **Corner Practice** — low-hazard teaching room with two targets, 8 shots, 120 seconds, and a short bank-shot hint.
2. **The Double Bank** — three targets; plan cushion rebounds to reach them (10 shots, 75 seconds, warning in the final 10 seconds). Winning Level 1 automatically opens Level 2.

The cue ball slows naturally on the felt. A shot ends when it comes to rest. Targets already cleared stay cleared until the level is reset.

## Game states
The game opens at the menu. Start a selected level to play. Clear all targets after a cushion bank to win; use all shots allowed by that level and the level is lost. Enter or Reset level starts the selected level again.



## Pockets
Six pockets (four corners and two side-middle pockets) capture balls. Pocketed targets are cleared. If the cue ball is potted, it returns to its level's starting position and the shot already taken counts as the foul; the turn ends, and potting the cue ball on the final allowed shot loses the level.


## Aim preview and shot limit
While dragging, a dashed line previews the cue ball path to the first cushion and a second segment previews its reflection. The HUD shows shots remaining out of the selected level shot limit.


## Scoring
Each target cleared after a bank scores 100 points. When you clear the level, each unused shot awards 50 bonus points. The HUD shows your current score; the win message includes the unused-shot bonus.

## Time
Each level starts with its configured countdown when play begins. Time is shown in the HUD and freezes when the level is won or lost. Level 2 has 75 seconds and warns during its final 10 seconds. Reaching zero loses the level.

## Reset
Use the on-screen Reset level button or press R at any time to restart the selected level. Reset restores all balls and pockets, shot count, score, countdown, and timer baseline.

## Win and lose
Win immediately after every target has been cleared. Lose when all shots allowed by the level are used without clearing the targets, or when the countdown reaches zero. Either outcome freezes gameplay and displays a result screen with final score and level stats; press R or Reset level to restart.

## Level 2 shifting geometry
Level 2 has a slow sliding wall. It moves back and forth across the table and gently pushes balls clear of its path; it cannot pin a ball against the outer cushion. Level 1 has no moving hazards.

## Level progression
Level geometry, targets, hints, shot limits, and countdown durations are defined in js/levels.js. Winning Level 1 automatically opens Level 2. The HUD and result screen show the level name, score, and remaining time.

## Effects
A successful bank displays a brief BANK! callout and cushion flash, with short synthesized Web Audio beeps. Audio is optional and generated locally by the browser.


