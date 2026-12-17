# IAmLovey

Portfolio of Lovepreet Bhatia (Lovey): a deep-sea dive through school, side quests and builds, guided by 3D jellyfish.

Built with Next.js 16 (App Router, TypeScript), React 19 and three.js, exported as a fully static site.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm start        # serve ./out locally
```

## Where things live

| Path                   | What it is                                                                                                                                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lib/content.tsx`      | Everything the page says: bio, links, featured builds, dive stops, gear. Edit this to update the portfolio.                                                                                                       |
| `components/`          | The page sections (intro, hero, featured deck, dive, gear, contact, footer).                                                                                                                                      |
| `app/`                 | Layout, page, global styles and the icon.                                                                                                                                                                         |
| `lib/ocean/engine.js`  | The ocean: canvases, jellyfish simulation and their 3D rendering, the intro dive, the trail, ocean sound and small page behaviours. It drives the markup from `components/`, so keep ids and class names in sync. |
| `components/Ocean.tsx` | Starts the engine once the page has loaded.                                                                                                                                                                       |
| `assets/lovey.jpg`     | Profile photo.                                                                                                                                                                                                    |

The jellyfish are drawn to look like real ones (a clear bell with lappets, gonads, ruffled oral arms and fine tentacles). Earlier versions took inspiration from [Pelagia](https://pelagia.caseyjhand.com/) by Casey Hand; all of the code here is original.

three.js is loaded on demand after the page appears. If it can't load, or the browser has no WebGL, the jellyfish are drawn in 2D instead.

## Deploy

**GitHub Pages:** in the repo go to Settings → Pages → Build and deployment and set Source to **GitHub Actions**. Every push to `main` then builds and publishes the site through `.github/workflows/deploy.yml`, at `https://loveyyyy99.github.io/IAmLovey/`.

**Vercel or Netlify:** import the repo. The build command is `npm run build` and the output folder is `out`. No base path is needed there.
