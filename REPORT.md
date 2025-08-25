# Brief Report — Features, Approach, and Challenges

Date: 25-08-2025  
App: Cricket Scoreboard — HTML/CSS/JS (Two-Innings, Dynamic Batsmen)

## Feature Summary

- Two innings match flow with auto switch after Innings 1 ends.
- Dynamic player names:
  - Prompts for Team A openers at start/reset.
  - On each wicket, prompts to add a new batsman’s name; inserted as the current striker with 0.
  - Prompts for Team B openers at the start of Innings 2.
- Player cap per side: 11 total (2 openers + 9 additions). When exhausted, innings ends.
- Overs cap: 20 overs per innings.
- Accurate extras and free-hit rules:
  - Free Hit: pressing the button adds +1 team run and sets the next delivery as a free hit. The next delivery disallows wicket and does not increment ball count; then clears.
  - No Ball: +1 to team and striker; no ball increment.
  - Wide: +1 to team; no ball increment; not credited to a batter.
  - Bye / Leg Bye: +1 to team; valid delivery increments ball (free-hit delivery still consumes without ball count).
- Striker handling: odd-run deliveries (1,3) auto-switch; optional manual switch button provided.
- Innings end conditions:
  - All out (10 wickets), overs cap reached, or chase surpassed in Innings 2.
  - Chase can end on wides/no-balls/free-hit runs (ball may not increment).
- Final result popup: shows both teams’ totals (runs/wkts/overs) and declares winner (by runs or wickets) or tie.
- Polished UI/UX: responsive layout, light/dark theme, sticky header, clear disabled states, focus rings, and snackbar messages.

## Architecture & State

- Single state object in `script.js` holds the innings context: `inning`, `maxOvers`, `maxPlayersPerSide`, `runs`, `wickets`, `overs`, `balls`, `striker`, batter runs, `bench` (names added), `team1`/`team2` snapshots, `battingTeam`, `target`, `freeHitPending`, `allOut`.
- UI elements are cached once; `updateDisplay()` is the single render path.
- Event handlers encapsulate rules: `addRuns`, `addWide`, `addBye`, `addNoBall`, `markWicket`, `setFreeHit`, `switchStriker`, plus innings helpers `startFirstInnings`, `startNextInnings`, `maybeEndInningsIfNeeded`, `declareWinner`.

## Rules Details

- Ball counting: only valid deliveries increment the ball. Free-hit consumption on the next event prevents ball increment.
- Wicket on free hit: blocked with a toast; ball does not increment.
- Strike switching: only run buttons (1 or 3) switch strike; extras do not.
- Innings end evaluation runs after each scoring event (including wides/no-balls/free-hit) to correctly finish a chase.

## UI/UX Notes

- Glassmorphism cards, tabular numerals, clear striker outline and star.
- Larger tap targets, improved spacing, sticky header for quick access.
- Strong focus rings and better disabled states.
- Theme toggle stored in localStorage.
- Safari support via `-webkit-backdrop-filter` and `-webkit-user-select` fallbacks.

## Challenges & Resolutions

1. Free hit vs ball increment
   - Challenge: Spec requires no ball increment on the next delivery after setting free hit.
   - Resolution: Implemented a `freeHitPending` flag; next event applies runs/extras, blocks wicket, and avoids ball increment.
2. Ending a chase via non-ball events
   - Challenge: Chases can conclude on wides/no-balls/free-hit runs without consuming a ball.
   - Resolution: After such events, explicitly re-check innings end (`maybeEndInningsIfNeeded`).
3. Player cap enforcement and prompts
   - Challenge: Prevent prompting when no players remain and finish the innings gracefully.
   - Resolution: Gate prompts by total players (<=11). When limit reached, set status and end innings.
4. All-out edge case prompt spam
   - Challenge: Avoid showing new-batsman prompts once wickets hit the limit.
   - Resolution: Guard `handleNewBatsmanPrompt()` by wickets limit and force innings end.
5. Cross-browser visuals
   - Challenge: Backdrop blur and user-select in Safari.
   - Resolution: Added `-webkit-` fallbacks.

## Testing Summary

- Verified: overs rollover (0.6→1.0), free-hit consumption, no wicket on free hit, wides/no-balls don’t increment ball, byes/leg byes increment (except when consuming free hit), odd-run strike changes, innings end on 20 overs or all out, player cap enforcement, chase end as soon as target is surpassed, winner popup summary.
- Manual tests on desktop Chromium/Firefox; responsive checks at 880px, 560px.

## Limitations

- Only the two current batters’ runs are tracked at any instant; historical per-batter stats for earlier wickets aren’t persisted in a list.
- Match data is in-memory only; no persistence on refresh.

## Configuration

- `maxOvers` (default 20) and `maxPlayersPerSide` (default 11) can be changed in `script.js`.
- Team labels used in the final summary can be adjusted via `team1.name` / `team2.name` defaults.

## Future Enhancements

- Team setup dialog (team names and overs) before the match.
- Ball-by-ball timeline and undo last ball.
- Persist innings and player list; export/share summary.
