# Simplr landing page

The React and Vite project serves the landing page at `/` and the recorded leasing call at `/demo`.

## Run locally

```sh
npm ci
npm run dev
```

## Deploy

Build with `npm run build` and publish the contents of `dist/` at the domain root. The downloadable project ZIP includes this production build. For static hosts, send application routes such as `/demo` to `/index.html`. The included Vercel configuration supplies the rewrite. Use `npm run preview` to serve a production build locally.

## Edit the walkthrough

The chapter captions live in `src/components/story/chapters.js`. The paper folds and chapter controls live in `WorkOrderStory.jsx`. The camera and animated model transforms live in `renderWorld.js`. The editor-friendly Blender generators are in `scripts/art/`. To regenerate the miniature and fallback film, run these from the project root with Blender 4.3 and Python with Pillow installed:

```sh
blender -b -P scripts/art/property.py
blender -b -P scripts/art/journey.py
python scripts/art/pack-film.py
```

The included art is ready to deploy. Visitors can scroll through the story or select a chapter. The still view also activates automatically for a system reduced-motion preference. Devices without WebGL load the prerendered camera sequence on demand.
