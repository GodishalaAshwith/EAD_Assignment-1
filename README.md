# Cricket Scoreboard — Two-Innings, Dynamic Batsmen, Winner Popup

Responsive, single-page Cricket Scoreboard built with HTML, CSS, and vanilla JavaScript. It supports a complete two-innings flow with dynamic batsmen names, extras, free-hit logic, and a final winner popup.

No external libraries.

## How to Run

1. Download/clone this folder.
2. Serve locally (recommended):
   - VS Code Live Server: Right-click `index.html` → Open with Live Server.
   - Or any static server (Python, XAMPP, etc.).
3. Open `index.html` in your browser.

Works on desktop and mobile modern browsers.

## Key Features

- Live team score `runs/wickets` and overs `O.B` (e.g., `12.3`).
- Individual scores for the two batsmen on crease with clear striker star and highlight.
- Match events via buttons:
  - Runs: 1, 2, 3, 4, 6 (odd runs switch striker).
  - Dismissals: Wicket, LBW.
  - Extras: Wide, Bye, Leg Bye, No Ball, Free Hit.
- Free Hit rules:
  - Pressing Free Hit immediately adds +1 team run and sets the next delivery as a free hit.
  - On the next delivery: no wicket allowed and no ball increment; then free-hit clears.
- No Ball: +1 to team and striker; no ball increment.
- Wide: +1 to team; no ball increment; not credited to a batter.
- Bye/Leg Bye: +1 to team; ball increments on valid delivery; not credited to a batter.

## Two-Innings Flow

- Innings 1 starts by prompting for Team A’s two openers.
- On every wicket, a popup asks for the next batsman’s name; the new batsman replaces the striker with 0 runs.
- Each side can field at most 11 players (2 openers + 9 additional). Once exhausted or after 20 overs, the innings ends.
- Innings 2 prompts for Team B openers and sets a chase target. The chase ends immediately when the target is surpassed (also via wides/no-balls/free-hit runs).
- At the end, a modal alert shows both teams’ scores and announces the winner (by runs or wickets). Ties are supported.

## Controls

- Runs: 1, 2, 3, 4, 6
- Dismissal: Wicket, LBW
- Extras: Wide, Bye, Leg Bye, No Ball, Free Hit
- Utility: Switch Striker, Reset

## Configuration

Open `script.js` and tweak:

- `maxOvers` (default 20)
- `maxPlayersPerSide` (default 11 = 2 openers + 9 new)
- `team1.name` and `team2.name` default labels (used in summary)

## UI/UX

- Larger, touch-friendly buttons; better spacing and focus states.
- Sticky header for quick access.
- Striker highlighting with subtle lift and glow.
- Snackbar notifications for key events.
- Light/Dark themes (toggle saved in localStorage).

## Accessibility

- Live regions on scores (`aria-live="polite"`).
- Clear focus-visible outlines and high-contrast text.

## Files

```
index.html   # Structure and controls
styles.css   # Responsive styles, themes, accessibility improvements
script.js    # Scoring logic, innings engine, prompts, winner popup
README.md    # This document
REPORT.md    # Project notes
```

## License

MIT
