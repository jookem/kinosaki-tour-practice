# Kinosaki Town Walk

A phone web app for the Visit Kinosaki English town-walk tour, made by Irving Miranda while training as a guide with Toyooka Tourism Innovation.

Live site: https://jookem.github.io/kinosaki-tour-practice/

## Two modes

**Guide training** (for new guides)
- The full guide script for every stop, with pauses, emphasis, questions, story prompts and optional stories
- Cues-only view, read-aloud practice sentence by sentence, pace check and a tour clock
- Tour day page with today's bath house closures, crab season, ropeway and shop hours
- Look up: shops, food and ryokan along the route, with what each place is known for and whether it's open now
- Flashcards with spaced repetition (like Anki): Kinosaki Onsen vocabulary and tour facts
- 3D view and AR camera from each stop's map. In AR, tapping a stop also shows the guide notes: where to stand, target time and cues

**Self-guided tour** (for visitors)
- Narration for each stop in English or Japanese, read aloud
- Follows the visitor's location and moves to the next stop on arrival. "Read aloud when I arrive" is in Settings
- Map, Google Maps and Street View links, 3D view and an AR camera

**AR camera** (both modes, still being field tested)
- Labels on bath houses, landmarks, shops and food, with distance, walking time and whether each place is open now
- An arrow and route line to the next stop
- Tap a label for a photo, the story told at that stop, and a button to read it aloud

The app can be installed to the home screen and works offline after the first visit.

## How the code is organized

Content (what guides and visitors read) is kept apart from the app code, so it can be edited by hand. Every file starts with a note on what it does and how to change it.

| Folder / file | What's in it |
|---|---|
| `index.html` | Page layout: the header buttons, dialogs and screens. A comment at the top maps out every file. |
| `css/app.css` | Styles. Colors, fonts and day / night mode are set at the top. |
| `js/data/` | **Content you can edit by hand** (see below) |
| `js/01-...13-*.js` | The app code, one file per part, loaded in order |
| `3d.html`, `js/3d-data.js` | The 3D town model and its map data |
| `ar.html` | The AR camera view |
| `three.min.js`, `OrbitControls.js`, `BufferGeometryUtils.js` | Three.js 3D library |
| `sw.js` | Offline support |
| `manifest.webmanifest`, `icon-*.png` | Home-screen install settings and icons |
| `img/` | Stop photos and flashcard photos |
| `silence.wav` | Silent audio that lets headset buttons control read-aloud |

### Content files in `js/data/`

| File | What to edit there |
|---|---|
| `stops.js` | The guide script for every stop |
| `visitor-tour.js` | What visitors hear in the self-guided tour, in English and Japanese |
| `places.js` | Places on the stop maps (names and positions) |
| `lookup-places.js` | Shops, food and ryokan in Look up, with opening hours |
| `suggestions.js` | Ready answers to common guest questions |
| `flashcards.js` | The Vocabulary and Tour facts flashcard decks |
| `checklist.js` | The My Kinosaki checklist |
| `translations.js` | Japanese interface text |
| `map-drawing.js` | Icons and the town map drawing (generated, rarely edited) |

Bath house hours and days off are in `js/02-schedule.js` (`BATHS`).

### The app code in `js/`

| File | Part of the app |
|---|---|
| `01-language.js` | Saved settings and the Japanese interface |
| `02-schedule.js` | Bath house and shop hours, crab season, ropeway: what's open today |
| `03-tour-content.js` | Live details in the script, stop photos, map links |
| `04-map.js` | The stop map and quick answers |
| `05-rendering.js` | Stop pages, moving between stops, the tour clock and pace bar |
| `06-guest-tools.js` | Guest interests and notes, pace check, My Kinosaki |
| `07-read-aloud.js` | Read aloud, voices and headset buttons |
| `08-cues.js` | Cues view and script sheets |
| `09-look-up.js` | Look up search and filters |
| `10-settings.js` | Settings, backup and restore |
| `11-3d-and-ar.js` | Opening the 3D view |
| `12-self-guided-tour.js` | App mode and the self-guided tour |
| `13-flashcards.js` | Flashcards and spaced repetition |

## Editing tips

- Change text inside the quotes and keep the commas and brackets around it. After saving, open the app and check the page you changed.
- If something stops working after an edit, a missing comma or quote is the usual cause. The browser's developer console (F12 on a computer) shows the file and line.
- To keep the formatting tidy, you can run [Prettier](https://prettier.io) on the files. The settings are in `.prettierrc`.

## Publishing a change

1. Edit the files on GitHub or in any text editor, and commit.
2. In `sw.js`, raise the number in `CACHE` (for example `kinosaki-tour-v19` to `v20`), so installed phones pick up the new version the next time they open the app online.
3. GitHub Pages updates the live site within a minute or two.

## Data and privacy

- Nothing is sent to a server. Settings, progress, notes and flashcard history are saved only in the phone's browser storage.
- Location and the camera are used only when the visitor turns them on, and stay on the phone.

## Credits

- Map data © OpenStreetMap contributors (ODbL)
- Terrain: Geospatial Information Authority of Japan elevation tiles
- 3D library: Three.js (MIT license)
- Photos belong to their original owners and are used here for training only.
