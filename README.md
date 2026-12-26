# Ritesh Kumar Mall — Portfolio

Personal portfolio built with **React + Vite**. No backend, no database:
the contact form opens the visitor's email app with the message pre-filled
(`mailto:`), so there is nothing to host or secure on a server.

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

The production site is created in `dist/`.

## Test

```bash
npm test
```

Tests cover the contact-form mailto link (subject, body, encoding).

## Deploy (free)

**Netlify:** connect the repo, build command `npm run build`, publish
directory `dist`. Or drag the `dist` folder onto Netlify Drop.

**Vercel:** import the repo — Vercel detects Vite automatically
(build `npm run build`, output `dist`).

## Notes

- Dark/light theme toggle, saved in the browser.
- Projects, skills and services live in `src/data.js` — edit there.
- Contact email is set in `src/lib/mailto.js`.

## 3D artwork

The artwork in `public/images/` is rendered by
`tools/render_images.py`, a small SDF raymarcher (numpy + Pillow):
glossy torus/sphere/cube shapes with soft shadows and studio lighting,
exported as lightweight WebP. The hero and project thumbnails also have
seamless animated WebP loops (12 fps; the hero falls back to a still
frame under `prefers-reduced-motion`, and project animations only fade
in on hover/focus). Re-run after tweaking a scene — optionally one
part at a time:

```bash
python3 tools/render_images.py          # everything
python3 tools/render_images.py hero     # hero still + animation
python3 tools/render_images.py thumbs   # project stills + animations
python3 tools/render_images.py extras   # about + service artwork
```
