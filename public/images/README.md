# Product media

The home page uses real captures of the app, stored in `public/app/`. They all
come from one run: the "Beach Doubles" video processed by BumpSetCut in the iOS
simulator (5 rallies, 0:41 cut). The matching numbers live in `lib/demo.ts`.

| File | Used by | What it is |
|---|---|---|
| `hero.mp4`, `hero.jpg` | `Hero.tsx` | Screen recording: processing finishes, then four swipes through the rallies |
| `court.jpg` | `Hero.tsx` | A frame of the game, used as the dark backdrop |
| `tape.jpg` | `Story.tsx` | 48-frame filmstrip of the full video for the game tape |
| `whole-game.jpg`, `processing.jpg`, `done.jpg` | `Story.tsx` | App screens for the first three story beats |
| `rally-1..3.jpg` | `Story.tsx` | Rally viewer screens, swiped away in the last beat |
| `clip-1..5.mp4`, `clip-1..5.jpg` | `SwipeDemo.tsx` | The five rallies, cut at the app's timestamps |
| `trim.jpg`, `timeline.jpg`, `favorites.jpg`, `export.jpg` | `Features.tsx` | App screens for each feature row |
| `clip-3.mp4` | `Community.tsx` | Rally shown in the sample feed post (the post, poll and profile are samples drawn in HTML) |
| `review.jpg`, `gestures.jpg` | unused | Spare captures: review summary and the swipe help overlay |

To change the demo game, process a new video in the app, copy its rally
start/end times into `lib/demo.ts`, and re-export these files from the same run
so the page and the numbers keep matching.
