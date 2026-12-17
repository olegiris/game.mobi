---
name: egg-game-port
description: The Python pygame game in this repo was ported to the Expo app; Python files stay as reference only.
metadata:
  node_type: memory
  type: project
  originSessionId: 2bbc20e2-49b9-4ca1-8d90-5ad78a9eac24
  modified: 2026-12-17T16:05:32.035Z
---

The repository's original app is `Catch the Egg`, a pygame game (main.py, buildozer.spec, assets/). It cannot run or preview on Newly, and its Android pipeline is broken (kivy+pygame packaging, a shell syntax error in the CI workflow). The owner chose to rebuild it as the native Expo app.

**Why:** so the game ships as a real phone app instead of a dead Python script.

**How to apply:** the game now lives in `src/features/game/` (engine, store, components) with three tabs Play / Scores / Rules. Leave the Python files untouched as the reference for the rules and the shipped record of 174. Don't try to install kivy/pygame or fix the old workflow unless the owner asks.
