# LEDGER — Animation system

Motion in LEDGER has one job: **show what changed**. When a slide changes state, persistent elements
travel from their old position and value to the new ones. Nothing pops in from nowhere unless it is new
information.

Stack: **GSAP** timelines own choreography. **CountUp.js** owns standalone numbers. **D3** builds the
geometry. **Reveal.js** fragments define the steps. **ScrollTrigger** handles reading-view scroll effects.

---

## 1 · Tokens

One bezier solver (`Ledger.ease`) feeds CSS, GSAP and CountUp, so a number and the bar it labels share
the same curve.

| Easing | Curve | Use |
|---|---|---|
| `arrive` | `cubic-bezier(.16,.76,.21,1)` | Entrances: headline lines, labels, kicker rails |
| `settle` | `cubic-bezier(.22,.72,.22,1)` | Numbers, bars, morphs, colour changes, markers |
| `draw` | `cubic-bezier(.37,.06,.27,1)` | A line being drawn from the left (slow in, glide) |
| `exit` | `cubic-bezier(.5,0,.75,0)` | The rare outgoing text swap |

| Duration | Value | Use |
|---|---|---|
| `micro` | 180 ms | Hover, focus |
| `short` | 420 ms | Labels, small reveals, text swaps |
| `base` | 650 ms | Headline lines, marker swipe, axes |
| `long` | 1050 ms | Counters, bar morphs, scenario branches |
| `draw` | 1600 ms | A full historical line |
| `stagger` | 70 ms | Between siblings (bars, headline lines) |
| `stagger-cell` | 9 ms | Between waffle cells (64 cells ≈ 0.6 s) |

Read them in JS as `Ledger.dur("long")`, `Ledger.stagger()` and `Ledger.ease.settle`. Under reduced motion
they all return 0.

## 2 · Rules

1. **Animate from the previous value.** Counters call `Counter.to(v)`, which continues from whatever is on screen. Bars read their start value when the tween *starts* (`onStart`), not when the timeline is built.
2. **One clock per mark.** When a number is attached to a mark (bar end, line tip), a *single* tween drives the geometry, the label position and the label text. Detached hero numbers use CountUp, scheduled on the same timeline with the same duration and easing (`counter.on(tl, v, position, seconds)`).
3. **Lines draw progressively.** Use `Ledger.draw(tl, path, pos, { onUpdate })`. The tip dot and the end label ride the tip through `getPointAtLength`, and the label shows the value *at the tip*.
4. **Bars grow from the baseline.** Width or height grows from `x(0)`, never from the left edge of the plot. Diverging bars cross zero smoothly, and the label flips side when the sign changes.
5. **Waffles fill in reading order,** one cell at a time (`stagger-cell`). A partial recolour runs backwards from the last filled cell, so the eye follows the change.
6. **Morph, don't swap.** A chart that changes data keeps its marks. A re-sort tweens the row positions. A scenario change recolours *and* resizes the same rects. A ghost tick keeps the old value visible.
7. **Text swaps slip, they don't fade.** A label leaves upward 10 px and the new one arrives from 10 px below (`swapText`).
8. **Hand-offs across slides.** When the subject of the next slide is a number the audience is already looking at, mark the source `data-handoff-source="key"` and the target `data-handoff-target="key"`. The target starts at the source's screen rect and scale (FLIP) and glides into place over `long`/`settle`. The demo flies "−18%" from the chart's end label to become the 330 px hero.
9. **Sequence, then stagger.** Order inside a slide: kicker rail → headline lines → axes → data → numbers synced with the data → annotation → source line. Overlap the steps by about 0.25 s, so the slide reads as one gesture.
10. **Fade only for chrome.** Opacity alone is reserved for axes, source lines and ghosts. Data never "just fades in".

## 3 · Steps

A step is an invisible Reveal fragment (`<span class="fragment step">`). A scene is a list of parts. Each part has:

```
{ at, show(), hide(), in(tl, pos, handoff), out(tl, pos), gap }
```

`Ledger.stepper(parts)` derives four behaviours from that list:

| Call | When | Behaviour |
|---|---|---|
| `enter(step, handoff)` | Slide becomes current | Hide everything, then play the `in` of every part up to `step` in order. If arriving at step > 0 (navigating back), the timeline runs faster (`timeScale 1 + .45·step`). |
| `go(step, prev)` | Fragment shown/hidden | Snap to `prev`, then play `in` of the new parts (forward) or `out` of the removed parts in reverse order (back). |
| `set(step)` | Print, reduced motion, resize | Instant final state for that step. |
| `reset()` | Slide left (after 400 ms) | Back to blank, so the slide **replays** on the next visit. |

## 4 · Reduced motion

Triggers: `prefers-reduced-motion: reduce`, the `?reduced` URL flag, or print. The engine then calls
`set(step)` instead of animating. Information order is preserved (fragments still reveal step by step),
but there is no movement. CSS duration tokens also collapse to 0.

## 5 · Reading view (ScrollTrigger)

`?view=scroll`, or press **R**, switches Reveal to its scroll view. Steps advance as you scroll through
each pinned page, using the same engine. ScrollTrigger (through a `scrollerProxy`, because Reveal
scrolls `<body>`) adds scrubbed effects there, and only there:
- the opener's mega year drifts at about 0.7× scroll speed;
- kicker-rail rules draw in as each page arrives, and reverse on scroll-up.

The reading-progress hairline (`.reading-rail`) is a plain passive scroll listener. It needs no trigger.

## 6 · Reference timings (demo)

| Slide | Choreography |
|---|---|
| Opener | Kicker 0 s · year 2025→2050 over 1.76 s · headline lines from 0.25 s (70 ms stagger) · history line 0.35 s for 1.28 s · split dot · branches A and B (0.12 s apart) · end dots · marker swipe 1.05 s · dek |
| Trend | Step 0 history draw 1.6 s · step 1 annotation 0.42 s · step 2 branch A 1.47 s with the following label counting 0 → −18 % · step 3 branch B and gap area |
| Hero | Hand-off flight 1.05 s, or a count from 0 · ruler marker slides in sync · step 1: number −18 → +6 while the colour shifts brick → sea, marker B leaves A's position, A dims to 38 %, bracket draws, gap counts 0 → 24 |
| Bars | Bars grow with a 70 ms stagger · step 1 morph to adaptation plus ghost ticks · step 2 re-sort |
| Waffle | 64 cells × 9 ms while the counter climbs 0 → 64 · step 1: 41 cells recolour backwards, the counter falls 64 → 23, and "protected" counts 0 → 41 |

## 7 · Anti-patterns

The same fade-up on every element. Bounce or elastic easing. Motion longer than 1.6 s for a single mark.
Spinning or scaling numbers. Parallax on data. Animating a value from 0 when it was already on screen.
Animations that only play once and cannot be replayed.
