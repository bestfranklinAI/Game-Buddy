# Math Buddy

Math Buddy is a frontend-only maths game for students aged 5–15. The
illustrated games work with touch, mouse or keyboard (Tab and Enter or Space).
No account or camera is needed.

## Play

Scroll through the 18 games by topic. The title and practice slider stay above the list.
Tap a card to start by touch. Home and browser Back return to your place in the list.
Use the light bulb for a clue at any time. Asking for help keeps the current attempt.

- **Bunny Garden** – Choose counting, addition or subtraction. Pick carrots to
  make the answer. Counting finishes at the target. For sums, use Check and
  adjust the basket with Undo.
- **Shape Match** – Match a shape to its outline.
- **Pattern Train** – Complete a repeating sequence of shapes.
- **More or Less** – Compare bowls of strawberries and read < and >.
- **Pizza Party** – Choose equal slices to make halves, thirds, quarters or fifths. Challenge links each slice to a percentage.
- **Tell the Time** – Match an analogue clock to the digital time.
- **Apple Catcher** – Catch the number shown or work it out from a sum.
- **Counting Basket** – Tap an object or drag it into the basket. A missed drop keeps the object in play.
- **Star Trails** – Link stars in order, then practise skip counting.
- **Maths Rain** – Add numbers with a visual counting aid.
- **Air Tracer** – Trace a shape and count its sides.
- **Bubble Pop** – Sort objects and identify shapes by their properties.
- **Mirror Wings** – Reflect the spots, then double a number or divide the total between two wings.
- **Moon Shop** – Add coins to buy rocket fuel. Subtract the amount paid to find the balance.
- **Bee Pilot** – Follow directions, then locate a flower by its coordinates.
- **Reef Rescue** – Predict where a submarine lands after a jump on a number line.
- **Panda Scales** – Balance the pans by finding a missing number or solving for x.
- **Tile Bloom** – Plant equal rows of flowers to explore repeated addition, multiplication and division.

Sessions default to five untimed questions. Hints and retries cost no stars.
After spoken feedback finishes, the bar inside **Next round** fills over two seconds.
Tap it to move on sooner. Opening settings or leaving the page resets the countdown. Turn off **Auto next round** to wait for a manual choice.
The last result stays visible until the student chooses Play again or Home.

Use the globe to switch between English, Traditional Chinese (Cantonese)
and Urdu. Urdu menus read right to left. Number lines, sums, clock faces
and coordinate grids keep their mathematical orientation.

The **Practice level** slider on the home screen also works by tapping a
level name or using the arrow keys. The same slider is available in Settings.
Settings also include spoken feedback, reduced motion, high contrast and
Simple home (one game per row).
The default **Step up** level starts gently and increases difficulty within a set.
Choose **Gentle**, **Standard** or **Challenge** to practise at a fixed level.
Gentle uses small quantities, whole hours and simple matching.
Standard includes skip counting, quarter hours and sums that cross ten.
Challenge includes two-step sums, five-minute intervals, percentages,
coordinates, signed numbers and equations with several equal unknowns.
Changing levels restarts the game. The speaker in the top bar mutes sound and speech. The one
beside a question reads it aloud when a matching browser voice is available.
Traditional Chinese uses an explicit Cantonese or Hong Kong Chinese voice.
Urdu prefers a Pakistani Urdu voice. If no matching voice is available,
Settings explains how to enable one. Visual cues and nonverbal sound effects
remain available. Preferences are stored locally when possible.

## Optional camera play

In the six original touch games, choose the hand icon, Start camera and allow access. Point at an answer for
about 0.85 seconds. Touch and keyboard continue to work. Hand tracking runs
on-device and requires HTTPS or localhost and camera permission.

In the other twelve games, use the hand icon for the mirrored camera view. Choose Play by touch to return to the same question.
Only the thumb and index finger are marked. Open your fingers between pinches.

- Pinch to select in Apple Catcher, Maths Rain and Bubble Pop.
- In Counting Basket, pinch an item, move it to the basket and open your
  fingers there. Hovering never selects an item. Brief interruptions keep
  the item in place. Losing tracking for half a second cancels the grab.
- In Air Tracer, point along the path or touch individual dots.
- In Star Trails, link numbers in order and practise skip counting.
- Pinch the arrows, spots, coins or answers in the other activities.

The camera stops on Home, on switching to touch and when the page is hidden.

Settings → Camera game settings offers session length, movement speed, size,
volume, hand smoothing, pinch and reach controls, custom objects and calibration.
Calibrate with a camera running and the hand in view. The camera games use
the same three languages and practice settings as the main games.

## Teaching with Math Buddy

Use these curriculum stages as broad examples. Choose the level for the individual
skill. Step up changes difficulty by round number and does not assess mastery.
For explicit teaching, use a fixed practice level and turn off Auto next round.
Model one example, let the learner try, then use the completed picture to explain
the equation. A retry or assisted answer earns the same star.

| Approximate age | Suggested starting point | One question to ask |
| --- | --- | --- |
| 5–7 | Gentle Mirror Wings or Apple Catcher. Match each object to one number. | Can you touch each spot once as you count? |
| 7–9 | Mirror Wings or Tile Bloom. Compare addition with equal groups. | How does 3 + 3 give the same total as 2 × 3? |
| 9–12 | Pizza Party or Tile Bloom. Explore equivalent fractions, percentages and grouping. | If one slice is 20%, how many slices make 60%? |
| 12–15 | Challenge Reef Rescue, Panda Scales or Bee Pilot. Practise signed numbers, unknowns and coordinates. | Two boxes and 3 weigh 9. What do the boxes weigh together? |

These examples cover selected skills. They are neither a full syllabus nor a
validated assessment. A learner may need different levels across topics.
To check transfer, try another example using counters, coins or a paper number
line. Permit pointing, tapping or speaking as appropriate.

### Curriculum and teaching references

- [Hong Kong Education Bureau, Kindergarten Education Curriculum Guide, section 2.6.3](https://www.edb.gov.hk/attachment/en/curriculum-development/major-level-of-edu/preprimary/ENG_KGECG_2017.pdf)
- [Hong Kong Education Bureau, primary and junior secondary mathematics curriculum documents](https://www.edb.gov.hk/en/curriculum-development/kla/ma/curr/index2.html)
- [Hong Kong Education Bureau, mathematics learning progression for students with intellectual disabilities, P1–S3 (2021, Chinese)](https://www.edb.gov.hk/attachment/tc/curriculum-development/major-level-of-edu/special-educational-needs/P1-S3/Four%20Strands%20and%20Performance%20Examples/MTH_ID_LPF_June%202021.pdf)
- [What Works Clearinghouse, elementary maths intervention guide (2021)](https://ies.ed.gov/ncee/wwc/PracticeGuide/26) informed the use of visual representations, clear language and number lines.

## Development

Use the Node version in `.nvmrc`. Run `npm ci` and `npm run dev`, then open
the printed URL under `/SEN-GAME/`. Older `?camera`, `?more` and `?classic` links all open the same game list.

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

Before a classroom rollout, verify touch size, pinch and dwell accuracy, camera teardown,
speech and temperature during a full session on each intended device.

## License

GNU Affero General Public License v3. See `LICENSE`.
