/* =====================================================================
   LEDGER stepper — turns a list of "parts" into a scene that can enter,
   step forward, step back and jump. Each part appears at step `at`.

   part = {
     at:    0,                    // step at which the part is present
     show() / hide(),             // instant states (print, reduced motion)
     in(tl, pos, handoff)         // add entrance tweens to timeline at pos
     out(tl, pos)                 // add exit tweens (used when stepping back)
     gap:   -0.25                 // overlap with previous part (seconds)
   }
   ===================================================================== */
(function (global) {
  "use strict";
  const Ledger = global.Ledger;

  Ledger.stepper = function (parts, hooks = {}) {
    let tl = null;
    const kill = () => { if (tl) { tl.kill(); tl = null; } };

    const applyInstant = (step) => {
      parts.slice().reverse().forEach((p) => { if (p.at > step) p.hide(); });
      parts.forEach((p) => { if (p.at <= step) p.show(); });
    };

    const chain = (list, method, handoff) => {
      tl = gsap.timeline({ defaults: { overwrite: "auto" } });
      let first = true;
      list.forEach((p) => {
        const gap = p.gap ?? -0.25;
        // Relative to the timeline's end, not to the last child added.
        const pos = first ? 0 : (gap >= 0 ? `+=${gap}` : `-=${-gap}`);
        p[method](tl, pos, handoff);
        first = false;
      });
      return tl;
    };

    const api = {
      parts,
      reset() {
        kill();
        parts.slice().reverse().forEach((p) => p.hide());
        hooks.reset && hooks.reset();
      },
      set(step) {
        kill();
        applyInstant(step);
        hooks.set && hooks.set(step);
      },
      enter(step, handoff) {
        kill();
        parts.slice().reverse().forEach((p) => p.hide());
        hooks.beforeEnter && hooks.beforeEnter(step);
        chain(parts.filter((p) => p.at <= step), "in", handoff);
        // Arriving mid-story (e.g. navigating back): replay every step, but brisker.
        if (step > 0) tl.timeScale(1 + 0.45 * step);
      },
      go(step, prev) {
        kill();
        applyInstant(prev);
        if (step > prev) {
          chain(parts.filter((p) => p.at > prev && p.at <= step), "in");
        } else {
          chain(parts.filter((p) => p.at > step && p.at <= prev).reverse(), "out");
        }
        hooks.go && hooks.go(step, prev);
      },
    };
    return api;
  };

  /* ---------- SVG + drawing helpers shared by scenes -------------------- */
  const NS = "http://www.w3.org/2000/svg";
  Ledger.svg = (tag, attrs = {}, parent) => {
    const el = document.createElementNS(NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  };

  /** Hide a path so it can be drawn later, without needing its length yet. */
  Ledger.undraw = (path) => { path.style.strokeDasharray = "1 100000"; path.style.strokeDashoffset = "0"; path.style.opacity = 0; };
  Ledger.drawn = (path) => { path.style.strokeDasharray = "none"; path.style.strokeDashoffset = "0"; path.style.opacity = 1; };

  /** Progressive line draw. Returns the tween so callers can hang syncs on it. */
  Ledger.draw = function (tl, path, pos, { duration, ease, reverse = false, onUpdate } = {}) {
    const L = path.getTotalLength();
    const proxy = { p: reverse ? 1 : 0 };
    const render = () => {
      path.style.strokeDasharray = `${L} ${L}`;
      path.style.strokeDashoffset = String(L * (1 - proxy.p));
      path.style.opacity = proxy.p > 0 ? 1 : 0;
      onUpdate && onUpdate(proxy.p, L);
    };
    tl.add(gsap.to(proxy, {
      p: reverse ? 0 : 1,
      duration: duration ?? Ledger.dur("draw"),
      ease: ease ?? Ledger.ease.draw,
      onStart: render,
      onUpdate: render,
      onComplete: () => { render(); if (!reverse) path.style.strokeDasharray = "none"; },
    }), pos);
    return tl;
  };

  Ledger.color = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
})(window);
