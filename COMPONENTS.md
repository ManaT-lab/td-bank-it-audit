# LEDGER — Component library

Every component is plain HTML/SVG and CSS from `css/deck.css`, with behaviour from `js/`. A slide is
a `<section data-scene="name">`. Its scene factory lives in `js/scenes.js` and its data in
`data/deck-data.json`.

```
editorial-deck/
├─ index.html              slides (markup + copy)
├─ design-tokens.css       all tokens + @font-face (offline fonts)
├─ css/deck.css            component styles, portrait + print rules
├─ js/ledger-core.js       easing, Counter (CountUp), engine, hand-off, data loader
├─ js/ledger-stepper.js    parts → enter/go/set/reset, SVG + line-draw helpers
├─ js/scenes.js            the five demo scenes (one factory each)
├─ js/deck.js              Reveal config, portrait switch, reading view + ScrollTrigger
├─ data/deck-data.json     ← edit numbers here
├─ data/deck-data.js       generated mirror for file:// (tools/build-data.ps1)
├─ vendor/                 Reveal 5.1, GSAP 3.12.5 + ScrollTrigger, D3 7.9, CountUp 2.8, fonts
└─ tools/                  build-data.ps1 · serve.ps1 · export-pdf.ps1
```

---

## Text components

### Kicker rail
```html
<div class="kicker-rail"><span class="kicker-rail__num">02</span><span class="kicker-rail__rule"></span><span class="kicker">Maize yield index · 2024 = 100</span></div>
```
The slide number, a 56 px rule and an uppercase kicker that states the measure and unit. It appears on every slide, top-left.

### Display / headline with line mask
```html
<h2 class="headline">
  <span class="line"><span>Yields climbed for two decades.</span></span>
  <span class="line"><span>Then the paths <em class="marker">split.</em></span></span>
</h2>
```
Break the lines by hand. Each `.line > span` rises from behind its mask (`Ledger.revealLines`). A second line can be held back to a later step: see the `trend` and `bars` scenes.

### Marker (highlighter)
`<em class="marker">word</em>` gets a yellow wash on its lower 40 %, swept in with `background-size`. Use one per headline at most.

### Dek · Source
`.dek` is the standfirst (serif, ink-2, ≤ 30 ch). `.source` is required on every slide; it says "Illustrative data" when that is the case.

### Scenario tag
```html
<p class="scenario-tag"><span class="scenario-tag__swatch"></span><span class="scenario-tag__text">Business as usual</span></p>
```
A square swatch (never a pill) and an uppercase label. It swaps with `swapText`.

### Toggle (scenario indicator)
```html
<div class="toggle"><span class="toggle__item is-active" data-key="a">…</span><span class="toggle__item" data-key="b">…</span></div>
```
This shows which future the chart is showing. It is driven by steps, not clicks, and the underline slides between items.

## Number components

### Counter (CountUp.js)
```js
const n = new Ledger.Counter(el, { start: 0, signed: true, suffix: "%", decimals: 0 });
n.to(-18);                 // animate from current value
n.jump(6);                 // instant
n.on(tl, 6, "b", 1.05);    // schedule on a GSAP timeline
```
It formats with a true minus, an optional `+`, thousands grouping and a suffix. It works on HTML and SVG `<text>`.

### Hero figure
`<p class="hero-figure"><span data-count="hero" data-handoff-target="key">−18%</span></p>`: the figure face at 330 px, coloured by scenario. Use one per slide.

### Mega year
`.mega-year`: a 300 px light serif in a paper-tinted ink. It is atmosphere, not data, so it is `aria-hidden`.

## Chart components (D3 + SVG)

The size of every chart box is set in CSS px. Scenes read it with `getComputedStyle`, so layout works even while a slide is hidden.

| Component | Scene | Anatomy | Steps |
|---|---|---|---|
| **Fork motif** | `opener` | History polyline that splits into A/B, split dot, end dots | Entrance only |
| **Trend line** | `trend` | Y gridlines, the 100 reference line dashed, a "today" divider, a shaded projection zone, the history path, an event annotation (ring + leader + 2 lines), A/B paths with tip dots and following end labels, gap area | 0 history · 1 event · 2 A · 3 B + gap |
| **Ruler** | `hero` | A vertical scale with ±5 ticks and a stronger zero; one marker per scenario (dot, stem, counter); bracket and gap counter | 0 A · 1 B + gap |
| **Diverging bars** | `bars` | Row names, a top axis, a zero baseline, bars + value labels, ghost ticks for the previous scenario | 0 grow A · 1 morph to B + ghosts · 2 re-sort |
| **Waffle (100)** | `waffle` | A 10×10 grid with a 6 px gap; cells are empty / A / B; legend underneath | 0 fill A · 1 recolour to B |

Shared SVG classes: `.ln .ln--ink|a|b .ln--thick`, `.dot--a|b|ink`, `.grid`, `.grid--ref`, `.baseline`, `.today`, `.zone`, `.tick`, `.tick--strong`, `.annot-title`, `.annot-body`, `.end-name`, `.end-value`, `.bar-value`, `.ghost-tick`, `.gap-fill`, `.cell`.

## Surfaces

- Default: paper.
- `.is-night` on the section, plus `data-background-color="#1D1B19"`: this remaps the ink and rule tokens locally and switches charts to the `*-night` data colours. Use it once per chapter, for the climax.

## Building a new slide

1. Copy the closest archetype's `<section>` in `index.html` and change the copy.
2. Add the slide's numbers to `data/deck-data.json`, then run `tools/build-data.ps1`.
3. Write or reuse a scene in `js/scenes.js`:
   ```js
   Ledger.scene("myscene", (el, data) => {
     const box = el.querySelector('[data-chart="my"]');
     function layout() { /* D3 into box */ }
     layout();
     const api = Ledger.stepper([
       { at: 0, show(){}, hide(){}, in(tl,pos){}, out(){} },
       { at: 1, show(){}, hide(){}, in(tl,pos){}, out(tl,pos){} },
     ]);
     api.resize = () => { layout(); api.set(api._step || 0); };
     return api;
   });
   ```
4. Add one `<span class="fragment step" aria-hidden="true"></span>` per step after 0.
5. Check all four paths: enter, step forward, step back, re-enter from the next slide. Then check `?reduced` and `?print-pdf`.

## Accessibility

- Every chart SVG has `role="img"` and an `aria-label` that states the finding. The speaker notes (`<aside class="notes">`, press **S**) carry the full values as text.
- Identity is never carried by colour alone: direct labels, legends and scenario tags spell it out.
- Reduced motion is honoured (see ANIMATION.md §4).
- Keyboard: ← → steps and slides, **F** fullscreen, **O**/**Esc** overview, **S** speaker notes, **R** reading view, **?** help.
