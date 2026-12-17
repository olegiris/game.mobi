# game.mobi — design plan

## The subject

**Catch the Egg** is a basket game: decorated eggs fall out of the dark, you slide a
woven basket under them, miss three and it's over. It arrived here as a pygame sketch
(a maroon field, checkered eggs and basket, particle bursts, a speed that climbs every
ten points), and it is rebuilt for the phone from those same rules.

- **Who uses it:** someone with three spare minutes and one thumb — on the bus, in a
  queue, on the sofa. The original's author, Олег «СТК», and everyone he hands it to.
- **Core action:** drag the basket sideways, under a falling egg.
- **Moment of use:** one hand, portrait, sound usually on, restarting immediately after
  a run ends. Nothing may sit between "again" and the next run.
- **The world's materials:** a dark oxblood night field, a woven gold basket, an egg
  shell the colour of paper with black zigzags, and a yolk-amber flash when things
  speed up.

## Three directions (one line each)

1. **Night field** — oxblood ground, cream egg, wicker gold basket, one amber accent;
   the game fills the screen with nothing else on it. Physical, quiet, a little folk-art.
2. **Kitchen morning** — cream and egg-white, light wood, everything soft and bright.
   Charming and safe, but a falling egg disappears against a white field: it loses the
   tension that is the whole game.
3. **Neon arcade** — black, electric cyan and magenta, scanlines and glow. Reads as a
   template arcade clone, and fights the hand-drawn egg art shipped in the repo.

**Picked: 1, Night field.** Direction 2 can't draw the sprite, and 3 contradicts the
art the app already owns. The dark field is also what the original game chose: it keeps
the white egg high-contrast and puts all the light on the thing you must not drop.

## Palette (6 named colours)

| Name        | Hex       | Token                        |
| ----------- | --------- | ---------------------------- |
| Oxblood     | `#2B1418` | `--background` (dark)        |
| Crate cream | `#F6EDDD` | `--background` (light)       |
| Shell ink   | `#241417` | `--foreground` (light), `--surface` (dark) |
| Eggshell    | `#FFFBF2` | `--surface` (light), `--foreground` (dark) |
| Yolk        | `#F5B133` | `--accent`                   |
| Wicker      | `#D9C77E` | basket fill, `--warning`     |
| Muted rose  | `#A98C90` | `--muted` (dark) / `#6E5A5D` (light) |

Success `#7FD28F` (caught), danger `#E4584E` (missed) replace the defaults. Dark mode is
the app's home; light mode is the same game under a paper lamp — never an inversion.

## Type

SF Pro for UI copy. **SF Rounded for every number that matters** (`font-rounded`): the
score, the best, the multiplier. Big, tabular-feeling numerals are the game's voice. No
display face, no custom font load: a game about timing should start instantly.

## Photographic / imagery style

No photography. The imagery is the game's own: the app ships **the repository's real egg
sprite** (`assets/Яйцо.png`) — a cream shell with black zigzag bands — scaled to the egg
body. The basket is redrawn natively as woven wicker (alternating light/dark slats,
rounded bowl) rather than the low-resolution checkered PNG, so it stays crisp at any
size and echoes the sprite's pattern. Sound is generated (catch, golden, miss, level-up).

## Shell

```
┌──────────────────────────────────────┐
│  ●●●  12            best 174   ⏸     │   HUD floats on the field
│                                      │
│            ( egg )                   │
│                                      │   the arena is the screen:
│      ( egg )                         │   no cards, no labels,
│                                      │   no chrome but the HUD
│            ══════▼══════             │   basket at the thumb
│  ┌──────────────────────────────┐    │
│  │  Play   ·   Scores   ·   Rules │  │   native glass tab bar,
│  └──────────────────────────────┘    │   content never hides under it
└──────────────────────────────────────┘
```

## Screens

**Play (`src/app/index.tsx`)** — the thesis: open on the arena itself, an egg already
falling, nothing else. Two ways to open it were sketched: (a) a title card with rules and
a Start button, (b) straight into the field with a compact difficulty strip at the bottom.
Kept **(b)**: a game about reflexes should never make you read before the first run; the
difficulty choice lives where the thumb already is, and the first run starts on Medium.

```
  Play                                      Play (running)
┌─────────────────────────────┐        ┌─────────────────────────────┐
│ game.mobi                   │        │ ●●●  12        best 174  ⏸  │
│                             │        │                             │
│        ( egg )              │        │        ( egg )              │
│                             │        │                             │
│   ┌───────────────────────┐ │        │                             │
│   │  ○ Easy  ● Med  ○ Hard│ │        │        ══▼══                │
│   │   [ Start catching ]  │ │        │                             │
│   └───────────────────────┘ │        │                             │
│      best 174 · medium      │        │      speed ×1.2             │
└─────────────────────────────┘        └─────────────────────────────┘
```

**Scores (`src/app/scores.tsx`)** — records, not a stat grid: the best run is one big
egg-shell card with the number in SF Rounded and the difficulty under it; then the last
runs as rows, each showing score, difficulty and when. Empty state invites a first run.

**Rules (`src/app/rules.tsx`)** — how to play in the game's own words (drag, three eggs,
speed climbs every ten, golden eggs are worth three), plus the settings rows that belong
to a game: sound, haptics, and clearing the scoreboard behind a confirm.

## Signature moment — "The Crack"

The catch. On contact the basket squashes and settles, the shell shatters into eight
paper-white shards that fly out and fade, a `+1` (or `+3` for golden) rises and fades,
the score numerals stamp down in SF Rounded with a success haptic, and the catch sound
plays. Golden catches add a brief amber ring. Every tenth point the field takes one
beat of amber and a "Speed up ×1.1" banner crosses; the final life lost flashes the field
red; a new personal best triggers one celebration (an amber ring + the record card
landing). All timing from the motion tokens, no springs.

## Unmistakable

A cream, black-zigzagged egg hanging in an oxblood night above one woven gold basket,
with the score in fat rounded numerals — there is no other app that looks like this.

## Anti-default notes

- No settings-page layout on any screen; Score and Rules are the only card surfaces and
  they are a scoreboard and a short rulebook, not rows of like-entries.
- No starter magenta: the accent is yolk amber; the field is oxblood.
- No emoji anywhere — SF Symbols for pause, hearts are egg-shaped dots drawn
  in the theme (the sprite's silhouette), tabs use SF Symbols.
- Seed data is this game's own: the shipped records (174, 84, 76) become the ghost to
  beat, labelled as the original author's.
