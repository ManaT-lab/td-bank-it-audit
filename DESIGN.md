# LEDGER — Editorial data-story design system

LEDGER is a presentation system for **one argument, told with numbers, in a deliberate order**.
It borrows the grammar of long-form interactive journalism (Bloomberg, Reuters, FT, NYT graphics desks)
and of the CafeF eMagazine piece *"Một năm đầy nghịch lý của chứng khoán Việt Nam"* (27 Dec 2026),
which was studied as the reference. LEDGER is an original system: its own palette, type pairing,
components and motion vocabulary. It copies no assets, layouts or code.

Companion files: [ANIMATION.md](ANIMATION.md) · [COMPONENTS.md](COMPONENTS.md) · [CLAUDE.md](CLAUDE.md) · [design-tokens.css](design-tokens.css)

---

## 1 · What the reference does (Phase 1 analysis)

Inspected in a live browser on 29 Dec 2026: desktop layout at 1024×768, every section scrolled,
and the article's own `style.css` (106 KB) and `script.js` (776 KB) read for exact values.

### Observed (measured or read from source)

| Area | Finding |
|---|---|
| **Type families** | Four roles. Display: *Noto Serif Display* (headlines, italic accent words). Body: *Noto Serif*. UI: *Be Vietnam Pro* (labels, captions, kickers). Numbers: *Roboto Condensed* 700/800 (every statistic). |
| **Type scale** | Fluid `clamp()` throughout. Hero year `clamp(320px,28vw,470px)`; metric numbers `clamp(88px,8.8vw,154px)`; chapter heads ~`clamp(52px,5.2vw,84px)`; body `clamp(17px,1.43vw,20px)`; reading column 740 px; wide column 1280 px. |
| **Colour** | Warm paper `#FFFEFA` / ivory `#F5F2E9`, ink `#252723`, muted `#6F6354`, rules `#D8CFC0`. Data uses only two accents, red `#C0392B` (loss) and green `#28785D` (gain). Highlighter washes `#F1CC66` (yellow) and `#F2AB91` (salmon) sit behind key words. One dark section (`v6-dark-entry`) for the climax. |
| **Structure** | Hero (year + headline + 3-D illustration) → pinned "opening" scroll story with 4 frames (expectation → turn → reality → data) → standfirst → sticky chapter nav (01–04) → four chapters (head numeral + kicker + two-tone headline, body, then a figure) → dark climax → closing. |
| **Chapter intros** | Huge numeral "01" in muted serif; kicker in small caps; headline with one italic red word (*nhưng*, "but"). Each is followed by a two-line "thesis" in large italic serif with highlighter words. |
| **Counters** | `count(el)` parses the printed number and keeps its exact typography (sign, decimals, suffix). It counts 0 → value over **1050 ms**, easing `1-(1-p)^3` (cubic-out), repaints at most every **32 ms**, plays **once** per element (`data-counted`), and snaps to the final value if reduced motion is on, the tab is hidden, or the element is off-screen. |
| **Easing** | Ten custom curves, all the same family of fast-start, long-settle beziers: `cubic-bezier(.16,.76,.21,1)` (entrances), `(.22,.72,.22,1)` (highlight swipes, counters), `(.37,.06,.27,1)` (hero line draw), `(.2,.8,.2,1)` (chart entrances). |
| **Durations** | Typical 0.55–0.92 s; long camera move 1.55 s; counters 1.05 s; hover 0.18–0.2 s. Hero sequence staggered by 0.12, 0.2, 0.74, 0.78, 1.25, 1.74 s. |
| **Scroll triggers** | 19 IntersectionObservers with thresholds 0.18–0.32 and root margins `15%`/`-10% … -12%`. No GSAP, ScrollTrigger, D3 or CountUp: everything is hand-rolled CSS keyframes + rAF. |
| **Pinned/sticky** | The opening scroll story is pinned (`op-pinned`) while frames swap; the chapter nav is sticky; there are 5 `position: sticky` rules. |
| **Charts** | VN-Index daily line with an annotated event marker ("21/9 · Nâng hạng") and a big delta number above it (−10.03%); diverging annual bars (green above, red below zero) with a hero total; a **100-cell liquidity waffle** with a month picker (cells recolour to the chosen month); a card grid of IPO "certificates"; a climax **700-tile dot-matrix** that draws the number "−10%" out of individual stocks, with a four-bucket legend. |
| **Highlighter** | Key words get a wash that grows left→right via `background-size` over 0.58–0.65 s. |
| **Accessibility** | 8 `prefers-reduced-motion` checks; `aria`-labelled hero; an `sr-only` H1. |

### Inferred (not directly verifiable)

- **Frame-swap choreography in the pinned opening.** The screenshots captured the frames in sequence, but I could not record the in-between motion at 60 fps. Crossfades with a camera move are *likely*, judging by the `v8-camera` keyframes (1.55 s).
- **The dot-matrix assembly.** I saw the final "−10%" formation. Whether tiles fly in or fade in place was **not observed**.
- **Exact pacing** comes from the source values above. How it *feels* while scrolling at reading speed is my judgement, not a measurement.
- Some sections render only part of their content on a narrow viewport. I inspected the desktop build only.

### What we keep, what we change

| Keep (principle) | Change (LEDGER's own answer) |
|---|---|
| Four type roles, condensed figures for numbers | Source Serif 4 + Inter + Barlow Condensed |
| Warm paper, near-black ink, two data accents | Brick vs deep sea (colour-blind safe), not red vs green |
| One dark climax per story | `.is-night` surface, used about once per 6 slides |
| Highlighter swipe on one word | Same idea; yellow only, one word per headline |
| Counters that keep exact typography | CountUp.js wrapped so it animates *from the current value* (the reference always counts from 0) |
| Waffle / unit charts | 100-cell waffle that *morphs* between scenarios |
| Scroll-pinned storytelling | Reveal.js fragments = steps; the same steps work in slide mode and in reading view |

---

## 2 · Principles

1. **One message per slide.** The headline states the finding as a sentence. The chart proves it. Nothing else competes.
2. **The number is the hero.** Set the key statistic at 200–330 px in the figure face, before any chart.
3. **Contrast two futures.** Each story is framed as A vs B (worse/better, before/after, plan/actual). Colour carries this, and only this.
4. **Asymmetry with intent.** Compositions sit on 5/7 or 4/8 splits of a 12-column grid. Never centre a slide.
5. **Generous emptiness.** At least 35 % of every slide is empty paper.
6. **Motion explains change.** Every movement answers "what changed?" Decorative motion is a bug (see ANIMATION.md).
7. **Continuity over cuts.** Elements that persist between states *move*. They are never replaced.
8. **Honest by default.** Every slide carries a source line. Illustrative data says so on the slide itself.

---

## 3 · Typography

| Role | Family | Use | Size (1600×900 stage) |
|---|---|---|---|
| Display | **Source Serif 4** (variable, Vietnamese subset) | Headlines, chapter openers, mega year | 92–112 px, weight 500; mega 300 px, weight 300 |
| Body | Source Serif 4 | Dek, captions | 26–34 px, `line-height 1.3` |
| UI | **Inter** (variable) | Kickers, axis labels, legends, annotations | 14–22 px; kickers uppercase, `letter-spacing .12–.16em`, weight 600 |
| Figures | **Barlow Condensed** 500–700 | Every number that matters | 30 px (bar labels) → 330 px (hero) |

Rules:
- **Italic is the accent.** One italic word per headline, optionally with the marker wash or the scenario colour.
- Headline lines are **set by hand** (`<span class="line">`) so the line-mask reveal follows meaning, not the browser's wrapping.
- Use the true minus sign `−` (U+2212). `Ledger.formatNumber` does this for you.
- Axis ticks use `tabular-nums`. Hero figures use proportional figures.

## 4 · Colour

| Token | Hex | Role |
|---|---|---|
| `--paper` | `#F6F2E9` | Default surface |
| `--night` | `#1D1B19` | Climax surface (`.is-night`) |
| `--ink` / `--ink-2` / `--ink-3` | `#1E211F` / `#5E584F` / `#6F685D` | Text tiers |
| `--rule` / `--baseline` | `#D9D1C1` / `#A99F8D` | Gridlines / zero lines and axes |
| `--scenario-a` | `#B6442E` brick | Future A: risk, loss, business as usual |
| `--scenario-b` | `#0E70A0` deep sea | Future B: adaptation, gain, the alternative |
| `--scenario-a-night` / `-b-night` | `#E0714F` / `#3A9FD6` | The same two on `--night` |
| `--context` | `#B9B0A0` | Everything that is not A or B |
| `--marker` | `#EFCB6A` | Highlighter wash (never data) |

**Validated** with the dataviz palette validator (OKLab, CVD simulation) against each pair's own surface.
Light: CVD ΔE ≥ 13.9, normal-vision ΔE 24, both ≥ 3:1 contrast. Dark: CVD ΔE ≥ 17.5, both ≥ 3:1. Re-run it if you change a hue.

Rules:
- **Two data colours per story.** A third series becomes `--context` grey.
- Colour follows the *scenario*, not the sign. A positive bar in future A stays brick.
- Text uses ink tokens. The single exception is the hero figure, which wears its scenario colour at ≥ 200 px. It is large text and meets 3:1.
- Red-vs-green is deliberately avoided. Brick vs blue survives deuteranopia and greyscale print.

## 5 · Grid & space

- Stage **1600×900** (landscape) or **900×1600** (portrait). Reveal scales it to any screen.
- Margins: 112 px horizontal, 88 px vertical (portrait: 64/72).
- 12 columns, 32 px gutter. Kicker rails sit at the top margin. Source lines sit 48 px from the bottom.
- Space scale: 8 · 16 · 24 · 40 · 64 · 104.
- Hairlines are 1 px. Adjacent fills are separated by a 2 px surface gap (6 px in waffles).

## 6 · Slide archetypes

| Archetype | Composition | Demo slide |
|---|---|---|
| **Chapter opener** | Kicker rail, mega numeral or year (tinted), 2-line display headline bottom-left, a motif graphic right | 1 |
| **Trend** | Headline top-left (2 lines, the 2nd revealed later), full-width chart, direct end labels | 2 |
| **Hero number** | Number 330 px left, scenario tag above, caption below, a thin vertical "ruler" right | 3 |
| **Comparison** | Headline, scenario toggle top-right, horizontal diverging bars | 4 |
| **Climax** (`.is-night`) | Number + statement left, unit chart right, legend under the chart | 5 |

## 7 · Don'ts

Rounded cards, drop shadows, gradients and glass. Icons and emojis as decoration. Dashboard grids.
Centred title slides. More than two data colours. Dual axes. Legends where a direct label fits.
A number without its unit. Fading in every element.
