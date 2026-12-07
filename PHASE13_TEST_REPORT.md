# Phase 13 Gameplay Test Report

Date: 2026-12-07
Project: Desert Relic
Test method: Manual browser testing of the local game

## Results

| Area | Result |
| --- | --- |
| Main menu | Play, Level Selection, How to Play, and Sound controls responded correctly. Dialogs opened and closed as expected. |
| Player movement | Keyboard movement was exercised on Levels 1 and 2. |
| Shifting sand | The warning indicator appeared during the training sand cycle. Level 2 sand hazards were also exercised during play. |
| Sprite collision | The player was blocked by a wall; movement around obstacles remained possible. |
| Relic collection | Training and Sanctuary relics were collected; progress updated to 1/1. |
| HUD | Level, score, objective, relic count, and timer displayed and updated during play. Training displayed NO LIMIT. |
| Timer and pause | Level 2 started at 01:00. Pausing held the timer at 00:59 during a 1.2-second wait; the timer resumed afterward. |
| Lose and restart | Timer expiry displayed the loss dialog at 00:00. Retry restarted Level 2 at 01:00 with 0/1 relics. |
| Route completion | Levels 1 and 2 completed successfully with their relics recovered. |
| Campaign victory | Completing all four routes displayed the victory dialog. |
| Runtime | No JavaScript or browser console errors were reported during validation. |

## Disposition

Levels 1 and 2 are playable. No gameplay bugs were identified, so no source-code changes were needed for this test pass.

This report records the Phase 13 validation only. It does not initialize Git or create a commit.

## Follow-up Code Review

The later architecture and HUD review found and fixed two startup/navigation inconsistencies:

- The home wordmark used `/`, which resolved to the filesystem root when running the game from a local file. It now links to `./index.html`.
- The static HUD fallback showed campaign values before JavaScript initialized. It now matches the default Training Trail: Level 1 of 4, no timer, one relic, and a disabled pause button.

The home link, initial HUD, pause enablement, and browser load were rechecked with no JavaScript errors.
