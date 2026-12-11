# Architecture and assumptions

## Structure

```
src/
  data/        types.ts (domain model), seed.ts (fictional records), knowledge.ts (assistant knowledge base)
  lib/         storeLogic.ts (pure data rules, unit tested), store.tsx (React wrapper and localStorage),
               assistant.ts (mock retrieval), links.ts (QR URLs), useReveal.ts (fade in on scroll)
  components/  Layout, shared UI, ForestHero (landing scene), MiniMap (tiles, satellite toggle, wheel panning),
               SketchMap, CategoryFilter, Select (styled dropdown), GrowthChart
  pages/       one file per route
```

Data flows one way: pages read and write through the `useStore()` hook only. No page touches
localStorage directly, so replacing `store.tsx` with API calls is the single change needed for a real backend.

## Key decisions

* **Single page app, no backend.** The brief asks for a working prototype in about a day. A static app is quick to
  host, easy to review, and free to run.
* **localStorage demo store.** Seed data loads on first visit; every change is saved in the browser. A "Reset demo
  data" button restores the seed. The dashboard labels this clearly.
* **Hash routing.** QR codes contain links like `https://host/#/trees/EGX-T-0001`. Hash routes open correctly on any
  static host without server configuration, which matters because a QR link must never 404.
* **Stable tree IDs.** Each tree has a readable ID (`EGX-T-0001`). The QR encodes that ID inside the URL, so the tag
  stays valid even if the record changes.
* **Monitoring history is append only from the dashboard.** Logging a check adds an entry and updates the tree status,
  which keeps a traceable record instead of overwriting the past.
* **Mock assistant, not an LLM.** Questions are matched to 12 written entries by keyword overlap. Below a threshold
  it answers "I don't know" and suggests the closest topics. Every answer shows its entry ID, source label and match
  strength. This meets the brief (identified knowledge base, cited source, admits unknowns) with no API key, and the
  `ask()` function is the seam where a real retrieval plus LLM service could plug in later.
* **Circle markers on the map.** Coloured by category, which avoids Leaflet's image icon issues in bundlers and works
  as a legend.
* **Landing scene without an animation library.** The forest is drawn procedurally from seeded randomness (African
  juniper, Acacia abyssinica, broadleaf, candelabra euphorbia), then each depth layer is drawn once to a bitmap.
  One passive scroll listener moves four layer groups per frame, which keeps it smooth on low end phones. With
  reduced motion the finished leaf is shown still.
* **Sample sites on open land.** Planting projects were placed on degraded slopes and farmland checked on satellite
  imagery, not on towns. City greening and the waste project stay in town on purpose.
* **Styled dropdown.** The native select list cannot be rounded or themed, so `Select` follows the ARIA combobox and
  listbox pattern (arrow keys, Home and End, type to jump, Escape).
* **Pure data rules.** ID numbering, monitoring, delete guard and stored data validation live in `storeLogic.ts`, apart
  from React, so they are covered by unit tests.

## Assumptions

* Users are the public (browse, scan) and a project manager (dashboard). No accounts in this prototype.
* Place names and coordinates are real so the map is meaningful; projects, people and organisations are invented.
* Knowledge base text is general information written for the demo, not expert reviewed.

## Limitations (honest list)

* Data is per browser. Records created in the dashboard do not appear on other devices, so a QR for a *new* tree
  only opens on the device that created it. Seed trees work everywhere.
* No login, roles or audit log for who changed what.
* The assistant understands keywords only, English only, no follow up context.
* Map tiles need an internet connection (Esri). Satellite imagery is recent, not live.
* Tests cover the assistant and the data rules (`npm test`); the UI is checked by hand at 390 px and desktop widths.

## Next steps for a real version

1. Backend API and database (projects, trees, monitoring entries) with authentication and roles.
2. Photo upload and GPS capture on monitoring checks, for real verification.
3. Retrieval augmented assistant over vetted documents, with citations.
4. Amharic and Afaan Oromo interface.
5. Offline first field app for monitors in low connectivity areas.
