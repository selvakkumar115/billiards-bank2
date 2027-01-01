# Billiards Bank

A small two-level, single-screen billiards bank-shot game built with a 960×600 HTML canvas and plain JavaScript modules. No build step or third-party dependencies are required.

## Run

Open `index.html` in a modern browser. If the browser blocks ES modules from `file://`, serve this folder locally, for example:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Play

- Choose a level and select **Start game**.
- Drag from the cue ball opposite the direction you want it to travel; release to shoot. A longer drag adds power.
- Targets clear only after the cue ball or target has contacted a cushion during that shot. Direct hits respot the target.
- Avoid the six pockets (four corners and two side middles) with the cue ball. A potted cue ball returns to its starting spot and costs the shot already taken.
- Use **Reset level** or press **R** to restart the selected level, including its score and timer.
- Level 1 has two targets, 8 shots, and 120 seconds. Clear it to advance to Level 2.
- Level 2 has three targets, 10 shots, 75 seconds, a final-10-second warning, and a slow sliding wall.
- Clear every target to win. Running out of shots or time loses the level.

The HUD displays level, score, time, and remaining shots. Successful bank events show a brief visual flash and optional synthesized Web Audio tones.

See [RULES.md](RULES.md) for the full rules.

