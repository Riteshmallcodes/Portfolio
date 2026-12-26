# Ritesh Kumar Mall — Portfolio

Personal portfolio of Ritesh Kumar Mall, full-stack developer from Gorakhpur, India.
Space theme: a fixed three.js starfield behind the whole page and a hero black hole
rendered by a custom WebGL fragment shader (accretion disk, photon ring, orbiting
particles) — no external 3D model files, no background video.

Live: https://riteshmallcodes.github.io/Portfolio/

## Stack

- React 18 + Vite
- three.js — starfield points with mouse parallax (lazy-loaded)
- Custom GLSL shader — hero black hole
- GSAP ScrollTrigger for scroll reveals, typewriter role text
- Tailwind CSS, glassmorphism cards

No backend and no database: the contact form opens the visitor's email app
with the message pre-filled (`mailto:`).

## Develop

```bash
npm install
npm run dev
npm test
```

## Build / deploy

```bash
npm run build
```

Build output goes to `docs/` with relative asset paths (`base: './'`), ready
for GitHub Pages (branch `main`, folder `/docs`).
