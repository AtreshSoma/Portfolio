# Atresh — Portfolio

Personal site for Lakshman Atresh Somayajula, Data & AI Engineering Leader.

React 19, TypeScript and Tailwind CSS v4 on Vite, with GSAP (ScrollTrigger, SplitText), Lenis smooth scrolling and a small raw-WebGL engine. The page is prerendered at build time, so content paints before any JavaScript loads. The motion stack loads after first paint.

**Design system.**

- **Type:** Instrument Serif for display, where italics carry emphasis. Schibsted Grotesk for text and UI. JetBrains Mono for data labels.
- **Colour:** warm ink and paper neutrals, plus two semantic accents sampled from the portrait. Cobalt (the shirt) means data and systems. Gold (the brush stroke) means outcomes and decisions.
- **Tokens:** defined in `src/index.css` for dark and light themes. Every text pair passes WCAG AA.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check, client build, server build, then prerender into `dist/index.html` |
| `npm run preview` | Serve `dist/` at http://localhost:4173 |
| `npm test` | Content-integrity unit tests (Vitest) |
| `npm run e2e` | Browser checks against the running preview: hydration, keyboard, theming, reduced motion, overflow at 6 viewports, axe WCAG scan, live external links |
| `npm run lint` / `npm run typecheck` | oxlint / `tsc -b` |
| `npm run images` | Rebuild `public/media` from `assets-src/` (AVIF and WebP at 480, 960 and 1440 wide, plus the portrait cut-out) |
| `npm run og` | Re-render `public/og.jpg` and `public/apple-touch-icon.png` |
| `npm run us-outline` | Regenerate the finale's US outline (`src/components/interests/usOutline.ts`) from `us-atlas`: one national outline, no state borders |

## Editing content

All copy and facts live in typed files under `src/data/`. Components hold no content.

- `site.ts`: identity, hero (identity, focus line, description and the four practice areas in the proof strip; no figures), about, contact, navigation, and **links**.
  - `links.email` and `links.resume` are `null` because no verified public email or résumé was found. Set either one and every résumé or email action appears automatically. For a résumé, put the PDF in `public/` and use `'./resume.pdf'`.
- `experience.ts`: roles (three highlights each) and the four anonymized engineering case studies (no dates or figures). Each case study names the journey `stage` it appears beside.
- `toolkit.ts`: services per stage, plus `techIndex`, the grouped technology index shown under the console. A unit test checks that it covers every core skill.
- `journey.ts`: the Expertise story. Illustrative order 48213 travels the seven stages, with one code-style artifact per stage (payload, pipeline run, bronze path, PySpark, Delta MERGE, DAX + RLS). `architecture.ts` supplies each stage's rule and `toolkit.ts` its services. It is not employer data.
- `toolkit.ts`: the Azure & Fabric platform table. Every service sits under the hero's seven stages, with a "how I use it" line. Keep each line to capabilities you can defend in an interview.
- `about.pillars` in `site.ts`: the three "what I bring" statements.
- `projects.ts`: project case studies, each project's four-fact strip (`facts`, every value verifiable in the project's own code or docs), and its screenshot views (`label` names the view in the switcher).
  - AstraLens is present but `visible: false`, because no repository or deployment was found. Fill it in and flip the flag.

- `interests.ts`: the finale's afternoon (`day`, times for New York in late November), the colour-temperature curve, and four frames. Set a frame's `src` to show your own photograph instead of its colour study.

To add screenshots, drop the originals into `assets-src/<project>/`, run `npm run images`, then reference them as `'<project>/<file-name-without-extension>'`.

## Structure

```
src/
  data/                 typed content (single source of truth)
  components/
    hero/               scroll sequence: HeroSection (sticky stage + GSAP timeline), HeroEngine (raw WebGL), shaders, node layout
    ui/                 FadeIn, AnimatedText, MagneticButton, SectionHeading, Shot, motion tokens
    *.tsx               one component per section
  hooks/                active section, media query, hydration-safe reduced motion
  theme/                ThemeProvider + context (dark/light, persisted, follows OS until chosen)
  entry-server.tsx      prerender entry
scripts/                image pipeline, OG renderer, prerender, screenshot QA
tests/                  content.test.ts (Vitest), e2e.mjs (Playwright + axe-core)
```

## How the hero sequence works

The painted portrait is cut out of its paper background at build time, using an edge flood-fill that stops at the white sticker outline. The hero is a sticky stage inside a section 1.5 screens tall (1.45 on phones), so the morph takes about half a screen of scrolling.

1. **First paint:** the painted image shows on its own, so nothing waits on JavaScript.
2. **First interaction:** the 6 KB WebGL engine loads and samples both paintings into one shared set of points. They land exactly on the image, then give a short "digitize" shimmer.
3. **Scrolling:** one scrubbed GSAP timeline drives everything at once. The copy lifts away. Each point leaves the portrait on its own delay and arc, and settles into the seven-stage data architecture: node clusters, streams flowing along curved edges, and ambient dust. Colour shifts from cobalt (raw data) to gold (decisions). The statement and stage labels resolve last.
4. **Scrolling back** reverses everything exactly, because every visual state is a function of scroll position.

Node positions live in `hero/layout.ts`, as percentages shared by the shader and the DOM labels. Landscape screens read left to right; portrait screens read top to bottom.

Under the hood:

- Tilt and the pointer lens use critically damped springs at a fixed 120 Hz timestep, with a catch-up cap and a NaN guard.
- After 3.5 s without input, the figure drifts on a slow idle path.
- The engine renders only while on screen and while the tab is visible.
- If the first frames run slowly, it lowers its resolution once.
- If the WebGL context is lost, it falls back to the image. On unmount it releases every resource and listener.
- With reduced motion, data-saver, very low memory or no WebGL, the hero is a normal one-screen section with the painted portrait. The architecture is still covered by its own interactive section.

### Two expressions

`assets-src/portrait/` holds two approved paintings: the resting smile and the wink-and-point. `npm run images` cuts out both.

The engine samples both into one particle set. Within each colour class (hair, outline, shirt, brush, skin, other), it walks both paintings in Hilbert-curve order and pairs them proportionally. Neighbouring dots therefore travel together, and the morph reads as one gesture rather than noise.

When the wink plays:
- once, as a greeting shortly after the portrait appears
- while the pointer rests on the portrait
- while "Let's Connect" is hovered or focused

It plays only while the figure is still a portrait. Without WebGL, the two paintings crossfade on the same cues, and the second image is fetched only on first intent.

### The architecture shape

The diagram is defined in `hero/layout.ts`:
- four sources (SQL, APIs, Files, Events) fan in to Ingest
- a straight backbone runs through Lake, Transform, Lakehouse and Semantic
- it fans out to Power BI and AI

Edges are cubic "wires" whose tangents follow the flow, so the backbone stays straight and the fans curve into their nodes. The diagram assembles in pipeline order as you scroll, and each label appears as its stage completes.

## Motion system

`src/motion/runtime.ts` loads GSAP, ScrollTrigger, SplitText and Lenis once, after hydration. It drives Lenis from `gsap.ticker` and refreshes ScrollTrigger after fonts and images settle.

`src/motion/MotionDirector.tsx` wires the rest of the page's choreography from data attributes:

- `data-split`: heading lines rise out of a mask.
- `data-scrub-words`: a statement brightens word by word with scroll.
- `data-reveal`: a group's children rise in, staggered.
- `data-parallax`: an image drifts slightly inside its frame.
- `data-stack-card` / `data-stack-marker`: the project stack's recede.

All of it sits in one `gsap.matchMedia` context: nothing is created under reduced motion, and everything is reverted on unmount. GSAP is the single owner of scroll-driven animation; everything else is CSS transitions.

## Expertise: one order, API to answer

`ExpertiseSection.tsx` tells the platform as one record's journey. On wide screens, the stage notes scroll on the left while a sticky lineage console on the right shows the record at the active stage:

- its role
- the artifact (payload, CDC copy, bronze path, PySpark, Delta MERGE, DAX + RLS, the decision)
- the rule I hold the stage to

Each stage carries focus tags (CDC, Replayable, Performance, Governance, Security and so on). Four stages carry an "In practice" note with the matching anonymized case study. When the stages run out, the technology index takes the console's place. On phones, the console sticks under the nav and the index follows the list. An IntersectionObserver picks the active stage, so there is no pinning and no extra scroll.

## The finale

`interests/InterestsSection.tsx` is one scroll instrument. Its beats are listed in `SEQ`:

1. **Flight:** a plane traces Vizag (Visakhapatnam) → New York across the illustrated globe.
2. **Arrival:** the globe dives toward New York and hands over to an outline of the United States. It is one outline with no state borders, so no visited places are implied.
3. **Descent:** the map tips back into the horizon, and the road, the car and the skyline rise into golden hour.
4. **Light:** the drive runs from golden hour through sunset and blue hour into night. A viewfinder carries the light meter (time, colour temperature, exposure, a frame counter and a ruler), and a shutter blink marks each frame.
5. **Memories:** the four prints rise and develop, and the scene fades into the footer.

Tall screens with motion hold the stage for a 50svh sticky beat (only once the motion runtime adds `.motion-ok`). Short screens run the light while the section scrolls in, with the prints already out. Reduced motion, no-JS and the prerendered HTML show a still: sunset, the four prints, and no hold.

The prints are labelled "Illustrated light studies, not my photographs" until every frame has a real `src`.

## Deployment

The site is static and the build uses a relative base path, so it works on any host and at any sub-path.

**GitHub Pages (workflow included):**

1. Push this folder to a GitHub repository, for example `Portfolio`.
2. In the repository, go to Settings → Pages → Source and choose **GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` lints, tests, builds and deploys.

`SITE_URL` sets the canonical URL, Open Graph tags, sitemap and JSON-LD. The workflow uses `https://atreshsoma.github.io/<repo>/`. For a custom domain, change it there, or build locally with `SITE_URL=https://your.domain/ npm run build`.

**Other static hosts:** build with `npm run build` and upload `dist/`. On Netlify or Vercel, set the build command to `npm run build`, the output directory to `dist`, and add a `SITE_URL` environment variable.
