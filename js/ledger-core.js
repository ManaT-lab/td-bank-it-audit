/* =====================================================================
   LEDGER core — motion tokens, number counters, the step engine and
   cross-slide hand-offs. Plain script (no modules) so the deck runs
   from file:// with no build step.
   ===================================================================== */
(function (global) {
  "use strict";

  const Ledger = (global.Ledger = global.Ledger || {});
  const css = getComputedStyle(document.documentElement);
  const token = (name) => css.getPropertyValue(name).trim();

  /* ---------- Reduced motion ------------------------------------------ */
  const motionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const params = new URLSearchParams(location.search);
  Ledger.isPrint = /print-pdf/i.test(location.search);
  Ledger.reduced = () => motionQuery.matches || params.has("reduced") || Ledger.isPrint;

  /* ---------- Easing: one cubic-bezier solver shared by CSS, GSAP and CountUp */
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const sx = (t) => ((ax * t + bx) * t + cx) * t;
    const sy = (t) => ((ay * t + by) * t + cy) * t;
    const dx = (t) => (3 * ax * t + 2 * bx) * t + cx;
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let t = x;
      for (let i = 0; i < 6; i++) {
        const err = sx(t) - x, d = dx(t);
        if (Math.abs(err) < 1e-5 || Math.abs(d) < 1e-6) break;
        t -= err / d;
      }
      return sy(Math.min(1, Math.max(0, t)));
    };
  }
  const parseBezier = (s) => bezier(...s.slice(s.indexOf("(")).match(/-?\d*\.?\d+/g).map(Number));

  Ledger.ease = {
    arrive: parseBezier(token("--ease-arrive") || "cubic-bezier(.16,.76,.21,1)"),
    settle: parseBezier(token("--ease-settle") || "cubic-bezier(.22,.72,.22,1)"),
    draw:   parseBezier(token("--ease-draw")   || "cubic-bezier(.37,.06,.27,1)"),
    exit:   parseBezier(token("--ease-exit")   || "cubic-bezier(.5,0,.75,0)"),
  };

  /* Durations in seconds (GSAP units). Reduced motion -> 0. */
  const ms = (name, fallback) => {
    const v = token(name);
    return v ? parseFloat(v) / (v.endsWith("ms") ? 1000 : 1) : fallback;
  };
  Ledger.dur = (name) => (Ledger.reduced() ? 0 : ms("--d-" + name, 0.65));
  Ledger.stagger = (name = "stagger") => (Ledger.reduced() ? 0 : ms("--" + name, 0.07));

  /* ---------- Number formatting --------------------------------------- */
  const MINUS = "\u2212";
  Ledger.formatNumber = function (v, { decimals = 0, signed = false, prefix = "", suffix = "", group = true } = {}) {
    const abs = Math.abs(v).toFixed(decimals);
    const [int, frac] = abs.split(".");
    const grouped = group ? int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : int;
    const isZero = Number(abs) === 0;
    const sign = v < 0 && !isZero ? MINUS : signed && !isZero ? "+" : "";
    return sign + prefix + grouped + (frac ? "." + frac : "") + suffix;
  };

  /** Compact money: 57000 -> "US$57k", 6.7e8 -> "US$670m", 3.09e9 -> "US$3.09bn", 1.83e13 -> "US$18.3tn".
      `decimals` may be a number or a map per unit, e.g. { bn: 2, tn: 1 }. */
  Ledger.formatMoney = function (v, { decimals = { k: 0, m: 0, bn: 2, tn: 1 }, prefix = "US$", plus = false } = {}) {
    const a = Math.abs(v);
    const [div, unit] = a >= 1e12 ? [1e12, "tn"] : a >= 1e9 ? [1e9, "bn"] : a >= 1e6 ? [1e6, "m"] : a >= 1e3 ? [1e3, "k"] : [1, ""];
    const d = typeof decimals === "number" ? decimals : decimals[unit] ?? 0;
    const num = String(Number((a / div).toFixed(d))); // "5.00" -> "5", "3.09" stays
    return (v < 0 ? MINUS : "") + prefix + num + unit + (plus ? "+" : "");
  };

  /* ---------- Counter: CountUp.js wrapped so it always animates from its
     current on-screen value, can be scheduled on a GSAP timeline, and can
     jump instantly (print / reduced motion / resize). --------------------- */
  class Counter {
    constructor(el, opts = {}) {
      this.el = el;
      this.fmt = { decimals: 0, signed: false, prefix: "", suffix: "", group: true, ...opts };
      this.value = opts.start ?? 0;
      const settle = Ledger.ease.settle;
      this.cu = new countUp.CountUp(el, this.value, {
        startVal: this.value,
        decimalPlaces: this.fmt.decimals,
        duration: Ledger.dur("long"),
        smartEasingThreshold: 1e12, // never let CountUp change our easing
        easingFn: (t, b, c, d) => b + c * settle(t / d),
        formattingFn: (v) => (this.fmt.format ? this.fmt.format(v) : Ledger.formatNumber(v, this.fmt)),
      });
      this.cu.printValue(this.value);
    }
    /** Animate to v over `seconds` (defaults to --d-long). */
    to(v, seconds) {
      const d = seconds ?? Ledger.dur("long");
      this.value = v;
      if (!d) return this.jump(v);
      this.cu.options.duration = d;
      this.cu.update(v);
    }
    /** Set instantly, cancelling any running count. */
    jump(v) {
      this.value = v;
      this.cu.options.startVal = v;
      this.cu.reset();
      this.cu.endVal = v;
    }
    /** Schedule a count on a GSAP timeline so it stays in sync with chart motion. */
    on(tl, v, position, seconds) {
      tl.call(() => this.to(v, seconds), null, position);
      return tl;
    }
  }
  Ledger.Counter = Counter;

  /* ---------- Small choreography helpers -------------------------------- */
  /** Line-mask reveal for elements marked .line > span (headlines). */
  Ledger.revealLines = function (tl, scope, position = 0) {
    const inner = scope.querySelectorAll(".line > span");
    if (!inner.length) return tl;
    tl.fromTo(inner, { yPercent: 108 }, {
      yPercent: 0, duration: Ledger.dur("base"), ease: Ledger.ease.arrive,
      stagger: Ledger.stagger(),
    }, position);
    return tl;
  };
  /** Marker swipe behind .marker words. */
  Ledger.swipeMarker = function (tl, scope, position) {
    const m = scope.querySelectorAll(".marker");
    if (!m.length) return tl;
    tl.fromTo(m, { backgroundSize: "0% 100%" }, {
      backgroundSize: "100% 100%", duration: Ledger.dur("base"), ease: Ledger.ease.settle,
      stagger: Ledger.stagger(),
    }, position);
    return tl;
  };
  /** Quiet rise for kicker / dek / source — used sparingly, never on data. */
  Ledger.rise = function (tl, targets, position, y = 14) {
    tl.fromTo(targets, { autoAlpha: 0, y }, {
      autoAlpha: 1, y: 0, duration: Ledger.dur("short"), ease: Ledger.ease.arrive,
      stagger: Ledger.stagger(),
    }, position);
    return tl;
  };

  /* ---------- Scene registry & step engine ------------------------------
     A scene is a slide with data-scene="name". Steps are driven by invisible
     Reveal fragments (.fragment.step), so arrow keys, the overview, scroll
     view and PDF export all keep working.

     Scene contract (all optional except build):
       build(el, data)        -> api
       api.reset()            blank, pre-entrance state
       api.enter(step, from)  play entrance into `step`; `from` = handoff info
       api.go(step, prev)     animate between steps (forward or back)
       api.set(step)          jump to step without motion
       api.resize()           re-layout at current step
  ------------------------------------------------------------------------ */
  const registry = {};
  Ledger.scene = (name, factory) => (registry[name] = factory);

  const live = new Map(); // slide element -> api
  const stepOf = (slide) => slide.querySelectorAll(".fragment.step.visible").length;

  Ledger.mount = function (deck, data) {
    deck.getSlides().forEach((slide) => {
      const name = slide.dataset.scene;
      if (!name || !registry[name]) return;
      const api = registry[name](slide, data);
      api._step = 0;
      live.set(slide, api);
      if (Ledger.isPrint) {
        const last = slide.querySelectorAll(".fragment.step").length;
        api.set ? api.set(last) : null;
      } else {
        api.reset && api.reset();
      }
    });

    if (Ledger.isPrint) return;

    const activate = (slide, prev) => {
      const api = live.get(slide);
      if (!api) return;
      const step = stepOf(slide);
      const handoff = Ledger.handoff(prev, slide);
      api._step = step;
      if (Ledger.reduced()) return api.set(step);
      api.reset && api.reset();
      api.enter ? api.enter(step, handoff) : api.set(step);
    };

    // mount() runs after Reveal is ready, so play the current slide now.
    activate(deck.getCurrentSlide(), null);
    deck.on("slidechanged", (e) => {
      // Reset the slide we left so it replays when revisited.
      const left = live.get(e.previousSlide);
      if (left && left.reset) setTimeout(() => { if (deck.getCurrentSlide() !== e.previousSlide) left.reset(); }, 400);
      activate(e.currentSlide, e.previousSlide);
    });
    const onFragment = () => {
      const slide = deck.getCurrentSlide();
      const api = live.get(slide);
      if (!api) return;
      const step = stepOf(slide);
      if (step === api._step) return;
      const prev = api._step;
      api._step = step;
      if (Ledger.reduced()) return api.set(step);
      api.go ? api.go(step, prev) : api.set(step);
    };
    deck.on("fragmentshown", onFragment);
    deck.on("fragmenthidden", onFragment);

    Ledger.relayout = () => live.forEach((api, slide) => {
      if (!api.resize) return;
      api._step = slide === deck.getCurrentSlide() ? stepOf(slide) : 0;
      api.resize();
      if (slide !== deck.getCurrentSlide()) api.reset && api.reset();
    });
    motionQuery.addEventListener("change", () => {
      const slide = deck.getCurrentSlide(), api = live.get(slide);
      if (api) api.set(stepOf(slide));
    });
  };

  /* ---------- Cross-slide hand-off (FLIP) -------------------------------
     If the slide we left has [data-handoff-source="key"] (visible) and the
     new slide has [data-handoff-target="key"], the target starts at the
     source's position and size and glides into place: the number the
     audience was looking at *becomes* the next slide's subject.
  ------------------------------------------------------------------------ */
  Ledger.handoff = function (prevSlide, nextSlide) {
    if (!prevSlide || !nextSlide || Ledger.reduced()) return null;
    const targets = nextSlide.querySelectorAll("[data-handoff-target]");
    for (const target of targets) {
      const key = target.dataset.handoffTarget;
      const source = prevSlide.querySelector(`[data-handoff-source="${key}"]`);
      if (!source) continue;
      const s = source.getBoundingClientRect();
      const visible = s.width > 0 && parseFloat(getComputedStyle(source).opacity) > 0.5;
      if (!visible) continue;
      return { key, target, sourceRect: s };
    }
    return null;
  };
  /** Play a FLIP from the stored source rect onto `target`. Call inside enter(). */
  Ledger.flyIn = function (tl, h, position = 0) {
    const scale = (global.Reveal && Reveal.getScale && Reveal.getScale()) || 1;
    const t = h.target.getBoundingClientRect();
    if (!t.width) return tl;
    const k = h.sourceRect.height / t.height;
    gsap.set(h.target, { transformOrigin: "0 0" });
    tl.fromTo(h.target, {
      x: (h.sourceRect.left - t.left) / scale,
      y: (h.sourceRect.top - t.top) / scale,
      scale: k,
    }, { x: 0, y: 0, scale: 1, duration: Ledger.dur("long"), ease: Ledger.ease.settle }, position);
    return tl;
  };

  /* ---------- Data loading ---------------------------------------------
     Canonical data lives in data/deck-data.json. Browsers block fetch() on
     file://, so tools/build-data.ps1 mirrors it into data/deck-data.js
     (window.DECK_DATA). Served over http the JSON always wins.
  ------------------------------------------------------------------------ */
  Ledger.loadData = async function () {
    const name = document.body.dataset.deck || "deck-data"; // <body data-deck="td-bank">
    if (document.body.hasAttribute("data-bundled") && global.DECK_DATA) return global.DECK_DATA; // single-file build
    if (location.protocol !== "file:") {
      try {
        const r = await fetch(`data/${name}.json`, { cache: "no-store" });
        if (r.ok) return r.json();
      } catch (e) { /* fall through */ }
    }
    if (global.DECK_DATA) return global.DECK_DATA;
    throw new Error("No deck data: serve the folder over http or run tools/build-data.ps1");
  };
})(window);
