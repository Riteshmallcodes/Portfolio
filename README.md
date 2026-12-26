# Ritesh Kumar Mall — Portfolio

Personal portfolio of Ritesh Kumar Mall, full-stack developer from Gorakhpur, India.

Live: https://riteshmallcodes.github.io/Portfolio/

## Stack

- React 18 + Vite
- three.js with @react-three/fiber and @react-three/drei — the hero desk
  scene is built entirely from code geometry, no external 3D model files
- GSAP ScrollTrigger for scroll reveals
- Tailwind CSS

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
