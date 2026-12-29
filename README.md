# The IT Audit Files: the TD Bank case

An interactive editorial deck of 10 slides on the 2024 TD Bank anti-money-laundering case, written for a CISA training session. It is built on **LEDGER**, a small design system for editorial data stories.

**View it:** https://manat-lab.github.io/td-bank-it-audit/

**Single file for offline use:** [`dist/TD-Bank-IT-Audit.html`](dist/TD-Bank-IT-Audit.html). Download it and double-click it; it needs no internet connection.

## Using the deck

| Action | Key / gesture |
|---|---|
| Next / previous step | → ← on a keyboard. On a phone: swipe up or left for next, down or right for previous |
| Fullscreen | F |
| Reading view (one long scroll) | R, or add `?view=scroll` to the address |
| No motion | add `?reduced` to the address (it also follows your system setting) |

The deck works on desktop, tablet and phone. On a portrait screen it switches to a 900×1600 layout.

## What is in this repository

| Path | Contents |
|---|---|
| `index.html` | The TD Bank deck |
| `data/td-bank.json` | Every figure the deck shows. `data/*.js` are generated copies so the deck also works when opened from disk |
| `js/scenes-td.js`, `css/td-bank.css` | The TD Bank slides |
| `js/ledger-*.js`, `css/deck.css`, `design-tokens.css` | The LEDGER engine and components |
| `DESIGN.md`, `ANIMATION.md`, `COMPONENTS.md` | The design system: look, motion and parts |
| `demo.html` | The original five-slide LEDGER technique demo (illustrative data) |
| `tools/` | PowerShell scripts: local server, data mirror, single-file bundle, PDF export |
| `vendor/` | Bundled libraries and fonts, so nothing loads from a CDN |

To rebuild after editing:

```powershell
powershell -File tools\build-data.ps1   # after changing data/*.json
powershell -File tools\bundle.ps1       # rebuild dist/TD-Bank-IT-Audit.html
powershell -File tools\serve.ps1        # preview at http://localhost:8765
```

## Sources

The case figures come from public releases by the US Department of Justice, the OCC, FinCEN and the Federal Reserve (October 2024), and from TD Bank Group filings. Each slide names its sources. The CISA domain names follow ISACA's CISA job practice. The mapping of the case to those domains on the last slide is a teaching aid, not an ISACA publication.

## Third-party components

These keep their own licences: [reveal.js](https://revealjs.com) (MIT), [GSAP](https://gsap.com) with ScrollTrigger (GSAP standard licence), [D3](https://d3js.org) (ISC), [CountUp.js](https://github.com/inorganik/countUp.js) (MIT). Fonts: Source Serif 4, Inter and Barlow Condensed (SIL Open Font License), via Fontsource.
