<p align="center">
  <img src="public/buddy.svg" width="80" alt="">
</p>

<h1 align="center">Game Buddy</h1>

<p align="center">
  18 interactive maths games for phones, tablets and computers.<br>
  <a href="https://franklin.is-a.dev/Game-Buddy/"><strong>Play Game Buddy</strong></a> · No account or installation needed.
</p>

<!-- Replace docs/phone.png and docs/ipad.png to refresh these previews. -->
<table>
  <tr>
    <th width="27%">Phone</th>
    <th width="73%">iPad</th>
  </tr>
  <tr>
    <td align="center"><img src="docs/phone.png" width="100%" alt="Game Buddy in portrait with a two-column game library"></td>
    <td align="center"><img src="docs/ipad.png" width="100%" alt="Game Buddy in landscape with the practice slider and three columns of games"></td>
  </tr>
</table>

Share a pizza to explore fractions, trace a shape to count its sides, or balance a pair of scales to find a missing number.

## Play at your own pace

- **Choose a level.** Start with Gentle, Standard or Challenge. Pick Step up to increase difficulty as you play.
- **Take your time.** Rounds are untimed. Tap the light bulb for a visual hint and try again without losing stars.
- **Choose your controls.** Use touch, a keyboard or a mouse. Optional hand tracking processes camera video on your device.
- **Make it comfortable.** Adjust sound, motion, contrast and automatic round changes in Settings.

Play in English, Traditional Chinese (繁體中文) or Urdu (اردو). Spoken prompts use a matching voice on your device, including Cantonese for Traditional Chinese.

## Design and technology

Each game focuses on one question at a time. Large targets and visual feedback help players connect what they do with the maths. In Air Tracer, for example, each side gets a number as you finish drawing it.

Game Buddy runs entirely in the browser. It uses **React** and **TypeScript** for the games, **SVG** and **CSS** for illustrations and animation, **MediaPipe Hands** for gesture controls, and **Vite** for development and builds.

## Run locally

Use Node.js 22.17.0 as specified in [`.nvmrc`](.nvmrc).

```sh
git clone https://github.com/bestfranklinAI/Game-Buddy.git
cd Game-Buddy
npm ci
npm run dev
```

Open the local URL printed by Vite. Camera controls require localhost or HTTPS and your permission.

## Hosting

In **Settings → Pages**, choose **GitHub Actions** as the source. The [workflow](.github/workflows/deploy.yml) checks pull requests and deploys passing builds from `main` to `/Game-Buddy/`.

To preview the site locally, run `npm run build`, `npm run check:pages` and `npm run preview`. If you host it at a different path, update `base` in [vite.config.ts](vite.config.ts) and the expected path in [the Pages check](scripts/check-pages.mjs).

## Contributing

Game ideas, translations, accessibility improvements and bug fixes are welcome. [Open an issue](https://github.com/bestfranklinAI/Game-Buddy/issues) to discuss an idea or report a bug. For bugs, include your device, browser and steps to reproduce.

Before opening a pull request, run `npm test`, `npm run lint` and `npm run build`. For interface changes, check a small screen and include a screenshot without personal information.

## License

[GNU Affero General Public License v3.0](LICENSE). Third-party licences are included in the build as `NOTICES.txt` and `THIRD-PARTY-LICENSES.md`.
