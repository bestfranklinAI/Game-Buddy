# Math Buddy

Math Buddy is a frontend-only maths game for students aged 6–15. The six
illustrated games work with touch, mouse or keyboard (Tab and Enter or Space).
No account or camera is needed.

## Play

- **Bunny Garden** – Choose counting, addition or subtraction. Pick carrots to
  make the answer. Counting finishes at the target. For sums, use Check and
  adjust the basket with Undo.
- **Shape Match** – Match a shape to its outline.
- **Pattern Train** – Complete a repeating sequence of shapes.
- **More or Less** – Find the bowl with more or fewer strawberries.
- **Pizza Party** – Choose equal slices to make halves, thirds or quarters.
- **Tell the Time** – Match an analogue clock to the digital time.

Each session has five untimed questions. Hints and retries cost no stars.
The answer stays visible until the student chooses Next round or Play again.

Settings include English and Traditional Chinese, optional spoken feedback,
reduced motion, high contrast and Simple home (three games per page).
Gentle uses numbers up to three, pairs of choices, simpler patterns and whole
hours. Standard goes up to six and adds half hours and quarters. Changing levels
restarts the game. The speaker in the top bar mutes sound and speech. The one
beside a question reads it aloud when a browser voice is available. Preferences
are stored locally when possible.

## Optional camera play

Choose the hand icon, Start camera and allow access. Point at an answer for
about 0.85 seconds. Touch and keyboard continue to work. Hand tracking runs
on-device and requires HTTPS or localhost and camera permission.
Home → Camera games opens Apple Catcher, Maths Rain, Bubble Pop,
Air Tracer and Counting Basket. Choose Start camera to see a mirrored live view
or Play by touch to use taps, drags or the keyboard. Air Tracer accepts a continuous
path or individual dots. Counting Basket accepts pinch and release or a short
hold. The camera stops on Home, on switching to touch and when the page is hidden.

Settings → Camera game settings offers session length, movement speed, size,
volume, hand smoothing, pinch and reach controls, custom objects and calibration.
Calibrate with a camera running and the hand in view. The camera games use
the same English and Traditional Chinese interface as the main games.

## Development

Use the Node version in `.nvmrc`. Run `npm ci` and `npm run dev`, then open
the printed URL under `/SEN-GAME/`. Camera games use `?camera`. Older `?classic` links open the same screen.

- `npm test` checks the questions, translations and storage fallback.
- `npm run lint` checks the project.
- `npm run build` type-checks and builds the GitHub Pages site in `dist/`.
- `npm run preview` serves the production build locally.

## Architecture

- React and TypeScript render accessible buttons and original layered garden art.
  The game and question generator live in `src/garden/`.
- `src/utils/handTracker.ts` shares the MediaPipe Hands lite model between
  the garden and camera games. Vite serves the camera files from the same origin.
- The service worker caches the game screens and touch activities. The hand
  model is excluded from the initial offline cache and requires a first online load.
- Camera games use React, SVG artwork and CSS motion in `src/camera/` and
  `src/components/UI/Layout.tsx`. Teacher options use Zustand and IndexedDB.

Before a classroom rollout, verify touch size, dwell accuracy, camera teardown,
speech and temperature during a full session on each intended device.

## License

GNU Affero General Public License v3. See `LICENSE`.
