# CLAUDE.md — working on LEDGER presentations

This folder is an editorial data-story deck built on the LEDGER design system.
Read **DESIGN.md** (look), **ANIMATION.md** (motion) and **COMPONENTS.md** (parts) before changing anything.

## Run

```powershell
powershell -File tools\serve.ps1          # http://localhost:8765  (JSON fetched live)
powershell -File tools\build-data.ps1     # after editing data/deck-data.json (keeps file:// working)
powershell -File tools\bundle.ps1         # dist\TD-Bank-IT-Audit.html — ONE self-contained file (the deliverable)
powershell -File tools\export-pdf.ps1     # optional: export\deck.pdf via headless Edge/Chrome
```
Decks: `index.html` = TD Bank case (data/td-bank.json, js/scenes-td.js, css/td-bank.css);
`demo.html` = the original five-technique demo (data/deck-data.json, js/scenes.js).
Each page picks its data with `<body data-deck="name">`.
Opening `index.html` directly from disk also works. It reads `data/deck-data.js`, so rebuild that file after any data edit.
URL flags: `?view=scroll` (reading view), `?reduced` (no motion), `?print-pdf` (print layout).

No build step and no CDN: everything is vendored in `vendor/`. Keep it that way, because the deck must work offline.

## Rules for new slides

- **One message per slide**, written as a sentence in the headline. The chart proves it.
- Use the archetypes in DESIGN.md §6. Don't invent a dashboard grid, cards, icons, gradients or emoji.
- **Two data colours only** (`--scenario-a`, `--scenario-b`). Everything else is `--context` or ink. Never hard-code a hex in a component; use a token.
- Every slide needs a kicker rail with its measure and unit, and a `.source` line. If the data is not real, the slide says so.
- Numbers use `Ledger.formatNumber` or `Ledger.Counter`: true minus, explicit `+` for change.
- Numbers live in `data/deck-data.json`. Copy lives in `index.html`. Don't put figures in JS.

## Rules for motion

- Steps are invisible Reveal fragments. Scenes are `Ledger.stepper([...parts])`. Every part implements `show`, `hide`, `in` and `out`, so forward, back, replay, print and reduced motion all work.
- Animate *from the on-screen value*. A mark and its label share one tween.
- Use only the duration and easing tokens. Nothing longer than 1.6 s for a single mark. No bounce.
- A new chart type is done only when all of these pass in the browser: enter · step forward · step back · leave and re-enter from the next slide (fast replay) · `?reduced` · `?print-pdf` page.

## Verification checklist

1. `tools/serve.ps1`, then open each slide; step through with → and back with ←.
2. Check the console for errors: `NaN` or `undefined` in transforms means a scale got a bad value.
3. `?reduced`: every slide shows its final state per step, with no movement.
4. `tools/export-pdf.ps1`, then check the 5 pages show final states with nothing clipped.
5. Resize to a portrait window: the stage switches to 900×1600 and the charts rebuild.
6. If you change a data colour, re-run the palette validator against the surface it renders on.

## Gotchas

- `fetch()` is blocked on `file://`. That is why `data/deck-data.js` exists.
- Changing only the URL hash doesn't reload the page. Hard-reload after editing JS.
- Print mode wraps slides in `.pdf-page`, so use descendant selectors (`section.scene`), not `> section`.
- Chart box sizes must be px in CSS: hidden slides have no layout box to measure.
- Headless PDF export uses a fresh profile each run, to avoid stale cached CSS.
- Keep `scrollActivationWidth: null` in deck.js. Reveal's automatic scroll view on narrow screens restores slide HTML saved before the charts were drawn when the phone rotates, which wipes every chart. Phones stay in paged swipe mode on the 900×1600 stage.
- Charts that need a different portrait layout check `portrait()` in their `layout()`. That code reruns on rotation.
