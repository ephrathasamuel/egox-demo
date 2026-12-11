# E-GOX demo (Ethiopia Green Opportunity Exchange)

A small, working web prototype that makes environmental action visible, accessible and traceable.
Built for the AY Labs E-GOX demo challenge. **All projects, trees, people and organisations are fictional.**

**Live demo:** https://egox-demo.netlify.app  
Try a tree record directly: https://egox-demo.netlify.app/#/trees/EGX-T-0001

## What you can do

| Feature | Where | What to try |
|---|---|---|
| Public website | `#/` | Scroll through the forest: it parts, the path becomes the midrib of a leaf, and the sections branch off that vein |
| Projects | `#/projects` | Search, filter by status or by the category panel; hover a project to find it on the sketch map; filters stay in the URL |
| Interactive climate map | `#/map` | Hover or click a project; switch Map / Satellite to see the land around each site; filter by category |
| Digital tree identity | `#/trees`, `#/trees/EGX-T-0001` | QR code per tree, growth chart, monitoring timeline, **Print tag** prints only the tag |
| AI climate assistant (mock) | `#/assistant` | Ask a question; each answer shows its source entry and match strength; unknown questions get an honest "I don't know" |
| Management dashboard | `#/dashboard` | Create or edit projects and trees, change status inline, log a monitoring check, reset demo data |

## Run locally

Needs Node 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build
npm test           # unit tests (assistant and data rules)
```

To scan a QR code with a phone during local testing, run `npm run dev -- --host` and open the app on your
computer's network address (same WiFi), so the QR link points to an address the phone can reach.

## Deploy

`dist/` is a static site. It uses a hash router and relative asset paths, so it works on Netlify, Vercel,
GitHub Pages or any static host with no rewrite rules.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, React Router (hash), Leaflet with free Esri tiles (topographic map with
English place names, and World Imagery for satellite), qrcode.react, Vitest. No animation library.
No backend, no API keys, no paid services.

See [ARCHITECTURE.md](ARCHITECTURE.md) for structure, decisions, assumptions and limitations.
