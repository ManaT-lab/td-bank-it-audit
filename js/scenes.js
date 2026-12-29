/* =====================================================================
   LEDGER demo scenes — five slides, five techniques.
     opener  · chapter opener: line-mask headline, year counter, fork motif
     trend   · progressive line draw, annotation, branch-and-follow labels
     hero    · hand-off, oversized number morph, synced ruler + gap bracket
     bars    · bars grow from baseline, morph to a new scenario, re-sort
     waffle  · 100-unit grid filled in sequence, then partially recoloured
   ===================================================================== */
(function () {
  "use strict";
  const L = window.Ledger;
  const S = L.svg;
  const size = (box) => {
    const cs = getComputedStyle(box);
    return [parseFloat(cs.width) || box.clientWidth, parseFloat(cs.height) || box.clientHeight];
  };
  const fmtPct = (v) => L.formatNumber(Math.round(v), { signed: true, suffix: "%" });

  /* Swap the text of an element with a short vertical slip (labels, captions). */
  function swapText(tl, el, text, pos) {
    const d = L.dur("short") / 2;
    tl.to(el, { autoAlpha: 0, y: -10, duration: d, ease: L.ease.exit }, pos)
      .call(() => { el.textContent = text; }, null, ">")
      .fromTo(el, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: d * 1.6, ease: L.ease.arrive }, ">");
    return tl;
  }
  const lineAt = (el, i) => el.querySelectorAll(".line > span")[i];
  const showLine = (s) => gsap.set(s, { yPercent: 0 });
  const hideLine = (s) => gsap.set(s, { yPercent: 108 });
  const inLine = (tl, s, pos) => tl.fromTo(s, { yPercent: 108 }, { yPercent: 0, duration: L.dur("base"), ease: L.ease.arrive }, pos);
  const outLine = (tl, s, pos) => tl.to(s, { yPercent: 108, duration: L.dur("short"), ease: L.ease.exit }, pos);
  const markerIn = (tl, m, pos) => tl.fromTo(m, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: L.dur("base"), ease: L.ease.settle }, pos);

  /* ===================================================================
     1 · OPENER
     =================================================================== */
  L.scene("opener", (el, data) => {
    const d = data.opener;
    const year = new L.Counter(el.querySelector('[data-count="year"]'), { start: d.yearTo, group: false });
    const box = el.querySelector('[data-chart="fork"]');
    const soft = el.querySelectorAll(".kicker-rail, .dek, .source");
    const lines = el.querySelectorAll(".line > span");
    const markers = el.querySelectorAll(".marker");
    let p = {};

    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, "aria-hidden": "true" }, box);
      const n = d.fork.history.length, m = d.fork.a.length;
      const x = d3.scaleLinear([0, n + m - 2], [10, W - 18]);
      const all = [...d.fork.history, ...d.fork.a, ...d.fork.b];
      const y = d3.scaleLinear([d3.min(all) - 4, d3.max(all) + 4], [H - 10, 10]);
      const line = d3.line().x((v) => x(v[0])).y((v) => y(v[1])).curve(d3.curveMonotoneX);
      const h = d.fork.history.map((v, i) => [i, v]);
      const a = d.fork.a.map((v, i) => [n - 1 + i, v]);
      const b = d.fork.b.map((v, i) => [n - 1 + i, v]);
      p.h = S("path", { d: line(h), class: "ln ln--ink" }, svg);
      p.a = S("path", { d: line(a), class: "ln ln--a" }, svg);
      p.b = S("path", { d: line(b), class: "ln ln--b" }, svg);
      p.da = S("circle", { cx: x(a.at(-1)[0]), cy: y(a.at(-1)[1]), r: 7, class: "dot dot--a" }, svg);
      p.db = S("circle", { cx: x(b.at(-1)[0]), cy: y(b.at(-1)[1]), r: 7, class: "dot dot--b" }, svg);
      p.split = S("circle", { cx: x(n - 1), cy: y(h.at(-1)[1]), r: 5, class: "dot dot--ink" }, svg);
    }
    layout();

    const api = L.stepper([{
      at: 0,
      show() {
        year.jump(d.yearTo);
        gsap.set(lines, { yPercent: 0 }); gsap.set(markers, { backgroundSize: "100% 100%" });
        gsap.set(soft, { autoAlpha: 1, y: 0 });
        [p.h, p.a, p.b].forEach(L.drawn);
        gsap.set([p.da, p.db, p.split], { scale: 1, transformOrigin: "50% 50%" });
      },
      hide() {
        year.jump(d.yearFrom);
        gsap.set(lines, { yPercent: 108 }); gsap.set(markers, { backgroundSize: "0% 100%" });
        gsap.set(soft, { autoAlpha: 0 });
        [p.h, p.a, p.b].forEach(L.undraw);
        gsap.set([p.da, p.db, p.split], { scale: 0, transformOrigin: "50% 50%" });
      },
      in(tl, pos) {
        const draw = L.dur("draw");
        tl.addLabel("s", pos);
        L.rise(tl, el.querySelector(".kicker-rail"), "s");
        year.on(tl, d.yearTo, "s+=0.15", draw * 1.1);
        L.revealLines(tl, el, "s+=0.25");
        L.draw(tl, p.h, "s+=0.35", { duration: draw * 0.8 });
        tl.to(p.split, { scale: 1, duration: L.dur("short"), ease: L.ease.arrive }, `s+=${0.35 + draw * 0.75}`);
        L.draw(tl, p.a, `s+=${0.35 + draw * 0.8}`, { duration: L.dur("long"), ease: L.ease.settle });
        L.draw(tl, p.b, `s+=${0.35 + draw * 0.8 + 0.12}`, { duration: L.dur("long"), ease: L.ease.settle });
        tl.to([p.da, p.db], { scale: 1, duration: L.dur("short"), ease: L.ease.arrive, stagger: 0.12 }, `s+=${0.35 + draw * 0.8 + L.dur("long") - 0.1}`);
        markerIn(tl, markers, "s+=1.05");
        L.rise(tl, el.querySelectorAll(".dek, .source"), "s+=1.0");
      },
      out() {},
    }]);
    api.resize = () => { layout(); api.set(0); };
    return api;
  });

  /* ===================================================================
     2 · TREND — history draws, an event is annotated, the future forks
     =================================================================== */
  L.scene("trend", (el, data) => {
    const d = data.trend;
    const box = el.querySelector('[data-chart="trend"]');
    const kicker = el.querySelector(".kicker-rail");
    const line1 = lineAt(el, 0), line2 = lineAt(el, 1);
    const marker = el.querySelector(".marker");
    const source = el.querySelector(".source");
    let c = {};

    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      const m = { l: 58, r: 210, t: 30, b: 46 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const x = d3.scaleLinear([2000, 2050], [0, iw]);
      const y = d3.scaleLinear([60, 112], [ih, 0]);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img",
        "aria-label": `${d.unit}. History 2000 to 2024, then two projections to 2050.` }, box);
      const g = S("g", { transform: `translate(${m.l},${m.t})` }, svg);

      const axes = S("g", { class: "axes" }, g);
      S("rect", { x: x(d.baseYear), y: 0, width: iw - x(d.baseYear), height: ih, class: "zone" }, axes);
      [70, 80, 90, 100, 110].forEach((v) => {
        S("line", { x1: 0, x2: iw, y1: y(v), y2: y(v), class: v === 100 ? "grid grid--ref" : "grid" }, axes);
        S("text", { x: -14, y: y(v), dy: "0.35em", "text-anchor": "end", class: "tick" }, axes).textContent = v;
      });
      [2000, 2010, 2020, 2030, 2040, 2050].forEach((v) => {
        S("text", { x: x(v), y: ih + 34, "text-anchor": "middle", class: "tick" }, axes).textContent = v;
      });
      S("line", { x1: x(d.baseYear), x2: x(d.baseYear), y1: -10, y2: ih, class: "today" }, axes);
      S("text", { x: x(d.baseYear) + 12, y: -12, class: "tick tick--strong" }, axes).textContent = "Projections →";

      const line = d3.line().x((v) => x(v[0])).y((v) => y(v[1])).curve(d3.curveMonotoneX);
      c.hist = S("path", { d: line(d.history), class: "ln ln--ink" }, g);

      // Event annotation
      const ev = d.history.find((v) => v[0] === d.event.year);
      c.event = S("g", { class: "annot" }, g);
      S("circle", { cx: x(ev[0]), cy: y(ev[1]), r: 7, class: "ring" }, c.event);
      c.leader = S("path", { d: `M${x(ev[0])},${y(ev[1]) + 12} V${y(ev[1]) + 74}`, class: "leader" }, c.event);
      const t = S("text", { x: x(ev[0]) + 14, y: y(ev[1]) + 70, class: "annot-title" }, c.event);
      t.textContent = d.event.label;
      S("text", { x: x(ev[0]) + 14, y: y(ev[1]) + 96, class: "annot-body" }, c.event).textContent = d.event.detail;

      // Gap area (under the scenario lines)
      const zipped = d.scenarios.a.points.map((p, i) => [p[0], p[1], d.scenarios.b.points[i][1]]);
      c.gap = S("path", { d: d3.area().x((v) => x(v[0])).y0((v) => y(v[1])).y1((v) => y(v[2])).curve(d3.curveMonotoneX)(zipped), class: "gap-fill" }, g);
      g.insertBefore(c.gap, c.hist);

      // Scenarios: path + tip dot + following label
      ["a", "b"].forEach((k) => {
        const sc = d.scenarios[k];
        const path = S("path", { d: line(sc.points), class: `ln ln--${k} ln--thick` }, g);
        const tip = S("circle", { r: 7, class: `dot dot--${k}`, cx: x(d.baseYear), cy: y(100) }, g);
        const lab = S("g", { class: "end-label" }, g);
        S("text", { x: iw + 22, y: -30, class: `end-name end-name--${k}` }, lab).textContent = sc.label;
        const val = S("text", { x: iw + 20, y: 14, class: "end-value" }, lab);
        if (k === "a") val.setAttribute("data-handoff-source", "yield-a");
        val.textContent = fmtPct(sc.points.at(-1)[1] - 100);
        c[k] = { path, tip, lab, val, end: sc.points.at(-1)[1] };
      });
      c.y = y; c.ih = ih;
    }
    layout();

    // Sync: one tween drives the line, the tip dot, the label position and its number.
    function follow(k) {
      const s = c[k];
      return (prog, len) => {
        const pt = s.path.getPointAtLength(prog * len);
        s.tip.setAttribute("cx", pt.x); s.tip.setAttribute("cy", pt.y);
        s.lab.setAttribute("transform", `translate(0,${pt.y})`);
        s.val.textContent = fmtPct(c.y.invert(pt.y) - 100);
      };
    }
    const scenarioPart = (k, at) => ({
      at,
      show() {
        const s = c[k]; L.drawn(s.path);
        s.tip.setAttribute("cx", s.path.getPointAtLength(s.path.getTotalLength()).x);
        s.tip.setAttribute("cy", c.y(s.end));
        s.lab.setAttribute("transform", `translate(0,${c.y(s.end)})`);
        s.val.textContent = fmtPct(s.end - 100);
        gsap.set([s.tip, s.lab], { autoAlpha: 1 });
        if (k === "b") gsap.set(c.gap, { autoAlpha: 1 });
        if (k === "a") { showLine(line2); gsap.set(marker, { backgroundSize: "100% 100%" }); }
      },
      hide() {
        const s = c[k]; L.undraw(s.path);
        gsap.set([s.tip, s.lab], { autoAlpha: 0 });
        if (k === "b") gsap.set(c.gap, { autoAlpha: 0 });
        if (k === "a") { hideLine(line2); gsap.set(marker, { backgroundSize: "0% 100%" }); }
      },
      in(tl, pos) {
        const s = c[k];
        tl.addLabel(`in${k}`, pos);
        if (k === "a") { inLine(tl, line2, `in${k}`); markerIn(tl, marker, `in${k}+=0.35`); }
        tl.set([s.tip, s.lab], { autoAlpha: 1 }, `in${k}`);
        L.draw(tl, s.path, `in${k}`, { duration: L.dur("long") * 1.4, ease: L.ease.settle, onUpdate: follow(k) });
        if (k === "b") tl.fromTo(c.gap, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base"), ease: L.ease.settle }, ">-0.3");
      },
      out(tl, pos) {
        const s = c[k];
        tl.addLabel(`out${k}`, pos);
        if (k === "b") tl.to(c.gap, { autoAlpha: 0, duration: L.dur("short") }, `out${k}`);
        L.draw(tl, s.path, `out${k}`, { duration: L.dur("base"), ease: L.ease.settle, reverse: true, onUpdate: follow(k) });
        tl.to([s.tip, s.lab], { autoAlpha: 0, duration: 0.15 }, ">-0.1");
        if (k === "a") outLine(tl, line2, `out${k}`);
      },
    });

    const api = L.stepper([
      {
        at: 0,
        show() { gsap.set([kicker, source, box.querySelector(".axes")], { autoAlpha: 1, y: 0 }); showLine(line1); L.drawn(c.hist); },
        hide() { gsap.set([kicker, source, box.querySelector(".axes")], { autoAlpha: 0 }); hideLine(line1); L.undraw(c.hist); },
        in(tl, pos) {
          tl.addLabel("s", pos);
          L.rise(tl, kicker, "s");
          inLine(tl, line1, "s+=0.1");
          tl.fromTo(box.querySelector(".axes"), { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base") }, "s+=0.2");
          L.draw(tl, c.hist, "s+=0.45");
          L.rise(tl, source, "s+=0.8");
        },
        out() {},
      },
      {
        at: 1,
        show() { gsap.set(c.event, { autoAlpha: 1 }); L.drawn(c.leader); },
        hide() { gsap.set(c.event, { autoAlpha: 0 }); L.undraw(c.leader); },
        in(tl, pos) {
          tl.fromTo(c.event, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("short") }, pos);
          L.draw(tl, c.leader, "<", { duration: L.dur("short"), ease: L.ease.settle });
        },
        out(tl, pos) { tl.to(c.event, { autoAlpha: 0, duration: L.dur("short") }, pos); },
      },
      scenarioPart("a", 2),
      Object.assign(scenarioPart("b", 3), { gap: 0 }),
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     3 · HERO — the number from the chart arrives and changes its mind
     =================================================================== */
  L.scene("hero", (el, data) => {
    const d = data.hero;
    const [A, B] = d.states;
    const fig = el.querySelector('[data-count="hero"]');
    const num = new L.Counter(fig, { start: 0, signed: true, suffix: "%" });
    const tagText = el.querySelector(".scenario-tag__text");
    const tagSwatch = el.querySelector(".scenario-tag__swatch");
    const caption = el.querySelector(".hero-caption");
    const soft = el.querySelectorAll(".kicker-rail, .scenario-tag, .hero-caption, .source");
    const box = el.querySelector('[data-chart="ruler"]');
    const col = { a: L.color("--scenario-a"), b: L.color("--scenario-b") };
    let r = {};

    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img",
        "aria-label": `${A.label} ${A.value}%, ${B.label} +${B.value}%` }, box);
      const y = d3.scaleLinear([d.scale.min, d.scale.max], [H - 24, 24]);
      const ax = 70;
      r.axis = S("g", { class: "axes" }, svg);
      S("line", { x1: ax, x2: ax, y1: y(d.scale.min), y2: y(d.scale.max), class: "baseline" }, r.axis);
      d3.range(d.scale.min, d.scale.max + 1, 5).forEach((v) => {
        S("line", { x1: ax - (v === 0 ? 22 : 10), x2: ax, y1: y(v), y2: y(v), class: v === 0 ? "baseline" : "grid" }, r.axis);
        S("text", { x: ax - 30, y: y(v), dy: "0.35em", "text-anchor": "end", class: v === 0 ? "tick tick--strong" : "tick" }, r.axis)
          .textContent = L.formatNumber(v, { signed: true });
      });
      const mk = (k, s) => {
        const g = S("g", { class: `ruler-mark ruler-mark--${k}` }, svg);
        S("line", { x1: ax, x2: ax + 64, y1: 0, y2: 0, class: `stroke-${k}` }, g);
        S("circle", { cx: ax, cy: 0, r: 10, class: `dot dot--${k}` }, g);
        const t = S("text", { x: ax + 78, y: 0, dy: "0.35em", class: "ruler-value" }, g);
        return { g, t, c: new L.Counter(t, { start: 0, signed: true, suffix: "%" }), v: s.value };
      };
      r.a = mk("a", A); r.b = mk("b", B);
      r.bracket = S("path", { d: `M${ax + 214},${y(A.value)} h16 V${y(B.value)} h-16`, class: "bracket" }, svg);
      const gy = (y(A.value) + y(B.value)) / 2;
      r.gapG = S("g", {}, svg);
      r.gapNum = S("text", { x: ax + 250, y: gy + 6, class: "gap-value" }, r.gapG);
      r.gapCounter = new L.Counter(r.gapNum, { start: 0 });
      const lab = S("text", { x: ax + 252, y: gy + 42, class: "annot-body" }, r.gapG);
      lab.textContent = "points between";
      S("text", { x: ax + 252, y: gy + 66, class: "annot-body" }, r.gapG).textContent = "the two futures";
      r.y = y;
    }
    layout();
    const place = (m, v) => m.g.setAttribute("transform", `translate(0,${r.y(v)})`);
    const slide = (tl, m, from, to, pos, dur) => {
      const o = { v: from };
      tl.to(o, { v: to, duration: dur, ease: L.ease.settle, onUpdate: () => place(m, o.v) }, pos);
      m.c.on(tl, to, pos, dur);
    };

    const api = L.stepper([
      {
        at: 0,
        show() {
          num.jump(A.value); gsap.set(fig, { color: col.a, autoAlpha: 1, x: 0, y: 0, scale: 1 });
          tagText.textContent = A.label; caption.textContent = A.caption; tagSwatch.style.background = col.a;
          gsap.set([...soft, r.axis, r.a.g], { autoAlpha: 1, y: 0 });
          place(r.a, A.value); r.a.c.jump(A.value);
        },
        hide() {
          num.jump(0); gsap.set(fig, { color: col.a, autoAlpha: 0, x: 0, y: 0, scale: 1 });
          tagText.textContent = A.label; caption.textContent = A.caption; tagSwatch.style.background = col.a;
          gsap.set([...soft, r.axis, r.a.g], { autoAlpha: 0 });
          place(r.a, 0); r.a.c.jump(0);
        },
        in(tl, pos, h) {
          const dur = L.dur("long");
          tl.addLabel("s", pos);
          if (h && h.key === "yield-a") {
            num.jump(A.value);
            tl.set(fig, { autoAlpha: 1 }, "s");
            L.flyIn(tl, h, "s");
          } else {
            tl.fromTo(fig, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, "s");
            num.on(tl, A.value, "s+=0.1", dur);
          }
          L.rise(tl, el.querySelectorAll(".kicker-rail, .scenario-tag"), "s+=0.15");
          tl.fromTo(r.axis, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base") }, "s+=0.2");
          tl.set(r.a.g, { autoAlpha: 1 }, "s+=0.1");
          slide(tl, r.a, 0, A.value, "s+=0.1", dur);
          L.rise(tl, el.querySelectorAll(".hero-caption, .source"), "s+=0.6");
        },
        out() {},
      },
      {
        at: 1,
        show() {
          num.jump(B.value); gsap.set(fig, { color: col.b });
          tagText.textContent = B.label; caption.textContent = B.caption; tagSwatch.style.background = col.b;
          gsap.set(r.b.g, { autoAlpha: 1 }); place(r.b, B.value); r.b.c.jump(B.value);
          gsap.set(r.a.g, { autoAlpha: 0.38 });
          L.drawn(r.bracket); gsap.set(r.gapG, { autoAlpha: 1 }); r.gapCounter.jump(B.value - A.value);
        },
        hide() {
          gsap.set(r.b.g, { autoAlpha: 0 }); place(r.b, A.value); r.b.c.jump(A.value);
          L.undraw(r.bracket); gsap.set(r.gapG, { autoAlpha: 0 }); r.gapCounter.jump(0);
        },
        in(tl, pos) {
          const dur = L.dur("long");
          tl.addLabel("b", pos);
          swapText(tl, tagText, B.label, "b");
          tl.to(tagSwatch, { background: col.b, duration: L.dur("short") }, "b");
          num.on(tl, B.value, "b", dur);
          tl.to(fig, { color: col.b, duration: dur, ease: L.ease.settle }, "b");
          tl.set(r.b.g, { autoAlpha: 1 }, "b");
          slide(tl, r.b, A.value, B.value, "b", dur);
          tl.to(r.a.g, { autoAlpha: 0.38, duration: L.dur("base") }, "b");
          L.draw(tl, r.bracket, `b+=${dur * 0.55}`, { duration: L.dur("base"), ease: L.ease.settle });
          tl.fromTo(r.gapG, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("short") }, "<");
          r.gapCounter.on(tl, B.value - A.value, "<", L.dur("base"));
          swapText(tl, caption, B.caption, `b+=${dur * 0.3}`);
        },
        out(tl, pos) {
          const dur = L.dur("long");
          tl.addLabel("o", pos);
          swapText(tl, tagText, A.label, "o");
          tl.to(tagSwatch, { background: col.a, duration: L.dur("short") }, "o");
          num.on(tl, A.value, "o", dur);
          tl.to(fig, { color: col.a, duration: dur, ease: L.ease.settle }, "o");
          slide(tl, r.b, B.value, A.value, "o", dur);
          tl.to(r.b.g, { autoAlpha: 0, duration: 0.2 }, `o+=${dur - 0.2}`);
          tl.to(r.a.g, { autoAlpha: 1, duration: L.dur("base") }, "o");
          tl.to(r.gapG, { autoAlpha: 0, duration: L.dur("short") }, "o");
          L.draw(tl, r.bracket, "o", { duration: L.dur("short"), reverse: true });
          swapText(tl, caption, A.caption, "o");
        },
      },
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     4 · BARS — grow from zero, morph to the other scenario, re-sort
     =================================================================== */
  L.scene("bars", (el, data) => {
    const d = data.bars;
    const box = el.querySelector('[data-chart="bars"]');
    const kicker = el.querySelector(".kicker-rail");
    const line1 = lineAt(el, 0), line2 = lineAt(el, 1);
    const marker = el.querySelector(".marker");
    const source = el.querySelector(".source");
    const toggles = el.querySelectorAll(".toggle__item");
    const col = { a: L.color("--scenario-a"), b: L.color("--scenario-b") };
    const sorted = d.crops.map((c, i) => i).sort((i, j) => d.crops[j].b - d.crops[i].b);
    let c = {};

    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      const m = { l: 210, r: 110, t: 44, b: 10 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const x = d3.scaleLinear(d.domain, [0, iw]);
      const band = d3.scaleBand(d3.range(d.crops.length), [0, ih]).paddingInner(0.38);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": d.measure }, box);
      const g = S("g", { transform: `translate(${m.l},${m.t})` }, svg);
      c.axes = S("g", { class: "axes" }, g);
      [-30, -20, -10, 0, 10].forEach((v) => {
        if (v !== 0) S("line", { x1: x(v), x2: x(v), y1: -8, y2: ih, class: "grid" }, c.axes);
        S("text", { x: x(v), y: -18, "text-anchor": "middle", class: v === 0 ? "tick tick--strong" : "tick" }, c.axes)
          .textContent = L.formatNumber(v, { signed: true, suffix: v === 10 ? "%" : "" });
      });
      c.rows = d.crops.map((crop, i) => {
        const row = S("g", { class: "bar-row", transform: `translate(0,${band(i)})` }, g);
        const name = S("text", { x: -m.l, y: band.bandwidth() / 2, dy: "0.35em", class: "row-name" }, row);
        name.textContent = crop.name;
        const ghost = S("line", { x1: x(crop.a), x2: x(crop.a), y1: -6, y2: band.bandwidth() + 6, class: "ghost-tick" }, row);
        const rect = S("rect", { x: x(0), y: 0, width: 0, height: band.bandwidth(), class: "bar", fill: col.a }, row);
        const val = S("text", { x: x(0), y: band.bandwidth() / 2, dy: "0.35em", class: "bar-value" }, row);
        return { crop, row, rect, val, ghost, v: 0, i };
      });
      c.zero = S("line", { x1: x(0), x2: x(0), y1: -8, y2: ih + 4, class: "baseline" }, g);
      c.x = x; c.band = band;
    }
    layout();

    // One proxy value per bar drives the rect and its label: geometry and number share a clock.
    function paint(r, v) {
      const x = c.x, x0 = x(0), xv = x(v);
      r.v = v;
      r.rect.setAttribute("x", Math.min(x0, xv));
      r.rect.setAttribute("width", Math.max(0, Math.abs(xv - x0)));
      const neg = v < 0;
      r.val.setAttribute("x", neg ? xv - 12 : xv + 12);
      r.val.setAttribute("text-anchor", neg ? "end" : "start");
      r.val.textContent = L.formatNumber(Math.round(v), { signed: true });
    }
    // Reads the bar's value when the tween *starts*, so chained steps always morph from what is on screen.
    const tweenBar = (tl, r, to, pos) => {
      let from = 0;
      tl.to({}, {
        duration: L.dur("long"), ease: L.ease.settle,
        onStart() { from = r.v; },
        onUpdate() { paint(r, from + (to - from) * this.ratio); },
        onComplete() { paint(r, to); },
      }, pos);
    };
    const order = (byB) => (r) => c.band(byB ? sorted.indexOf(r.i) : r.i);
    const setToggle = (k) => toggles.forEach((t) => t.classList.toggle("is-active", t.dataset.key === k));

    const api = L.stepper([
      {
        at: 0,
        show() {
          gsap.set([kicker, source, c.axes, ...toggles[0].parentNode.children], { autoAlpha: 1, y: 0 }); showLine(line1);
          setToggle("a");
          c.rows.forEach((r) => { paint(r, r.crop.a); gsap.set(r.rect, { fill: col.a }); gsap.set([r.row, r.val], { autoAlpha: 1 }); });
        },
        hide() {
          gsap.set([kicker, source, c.axes, ...toggles[0].parentNode.children], { autoAlpha: 0 }); hideLine(line1);
          c.rows.forEach((r) => { paint(r, 0); gsap.set(r.val, { autoAlpha: 0 }); });
        },
        in(tl, pos) {
          tl.addLabel("s", pos);
          L.rise(tl, kicker, "s");
          inLine(tl, line1, "s+=0.1");
          tl.fromTo(c.axes, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base") }, "s+=0.2");
          L.rise(tl, toggles[0].parentNode.children, "s+=0.3");
          c.rows.forEach((r, i) => {
            tl.set(r.val, { autoAlpha: 1 }, `s+=${0.45 + i * L.stagger()}`);
            tweenBar(tl, r, r.crop.a, `s+=${0.45 + i * L.stagger()}`);
          });
          L.rise(tl, source, "s+=0.9");
        },
        out() {},
      },
      {
        at: 1,
        show() {
          showLine(line2); gsap.set(marker, { backgroundSize: "100% 100%" }); setToggle("b");
          c.rows.forEach((r) => { paint(r, r.crop.b); gsap.set(r.rect, { fill: col.b }); gsap.set(r.ghost, { autoAlpha: 1 }); });
        },
        hide() {
          hideLine(line2); gsap.set(marker, { backgroundSize: "0% 100%" });
          c.rows.forEach((r) => gsap.set(r.ghost, { autoAlpha: 0 }));
        },
        in(tl, pos) {
          tl.addLabel("m", pos);
          inLine(tl, line2, "m"); markerIn(tl, marker, "m+=0.4");
          tl.call(() => setToggle("b"), null, "m");
          c.rows.forEach((r, i) => {
            const at = `m+=${0.1 + i * L.stagger()}`;
            tl.to(r.ghost, { autoAlpha: 1, duration: L.dur("short") }, at);
            tweenBar(tl, r, r.crop.b, at);
            tl.to(r.rect, { fill: col.b, duration: L.dur("short"), ease: L.ease.settle }, at);
          });
        },
        out(tl, pos) {
          tl.addLabel("o", pos);
          outLine(tl, line2, "o");
          tl.call(() => setToggle("a"), null, "o");
          c.rows.forEach((r, i) => {
            const at = `o+=${i * L.stagger()}`;
            tweenBar(tl, r, r.crop.a, at);
            tl.to(r.rect, { fill: col.a, duration: L.dur("short"), ease: L.ease.settle }, at);
            tl.to(r.ghost, { autoAlpha: 0, duration: L.dur("short") }, at);
          });
        },
      },
      {
        at: 2,
        gap: 0,
        show() { c.rows.forEach((r) => r.row.setAttribute("transform", `translate(0,${order(true)(r)})`)); },
        hide() { c.rows.forEach((r) => r.row.setAttribute("transform", `translate(0,${order(false)(r)})`)); },
        in(tl, pos) {
          c.rows.forEach((r, i) => tl.to(r.row, { attr: { transform: `translate(0,${order(true)(r)})` }, duration: L.dur("long"), ease: L.ease.settle }, i ? "<" : pos));
        },
        out(tl, pos) {
          c.rows.forEach((r, i) => tl.to(r.row, { attr: { transform: `translate(0,${order(false)(r)})` }, duration: L.dur("long"), ease: L.ease.settle }, i ? "<" : pos));
        },
      },
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     5 · WAFFLE — 100 farms, filled one by one; adaptation recolours some
     =================================================================== */
  L.scene("waffle", (el, data) => {
    const d = data.waffle;
    const box = el.querySelector('[data-chart="waffle"]');
    const big = new L.Counter(el.querySelector('[data-count="farms"]'), { start: 0 });
    const prot = new L.Counter(el.querySelector('[data-count="protected"]'), { start: 0 });
    const statement = el.querySelector(".waffle-statement");
    const protBlock = el.querySelector(".waffle-protected");
    const legendB = el.querySelector(".legend__item--b");
    const soft = el.querySelectorAll(".kicker-rail, .waffle-lede, .waffle-statement, .legend__item--a, .legend__item--empty, .source");
    const col = { a: L.color("--scenario-a-night"), b: L.color("--scenario-b-night"), empty: L.color("--rule-on-night") };
    let cells = [];

    function layout() {
      box.innerHTML = "";
      const [W] = size(box);
      const gap = 6, n = 10, s = (W - gap * (n - 1)) / n;
      const svg = S("svg", { viewBox: `0 0 ${W} ${W}`, width: W, height: W, role: "img",
        "aria-label": `${d.atRisk} of ${d.total} farms at risk; ${d.protected} protected by adaptation.` }, box);
      cells = d3.range(d.total).map((i) => S("rect", {
        x: (i % n) * (s + gap), y: Math.floor(i / n) * (s + gap), width: s, height: s, fill: col.empty, class: "cell",
      }, svg));
    }
    layout();
    const risk = () => cells.slice(0, d.atRisk);
    const recolour = () => cells.slice(d.atRisk - d.protected, d.atRisk).reverse(); // last filled first
    const cellStep = () => L.stagger("stagger-cell");

    const api = L.stepper([
      {
        at: 0,
        show() {
          gsap.set(soft, { autoAlpha: 1, y: 0 }); gsap.set(box, { autoAlpha: 1 });
          statement.textContent = d.statement; big.jump(d.atRisk);
          cells.forEach((c, i) => gsap.set(c, { fill: i < d.atRisk ? col.a : col.empty }));
        },
        hide() {
          gsap.set(soft, { autoAlpha: 0 }); gsap.set(box, { autoAlpha: 0 });
          statement.textContent = d.statement; big.jump(0);
          cells.forEach((c) => gsap.set(c, { fill: col.empty }));
        },
        in(tl, pos) {
          const fill = d.atRisk * cellStep() + L.dur("short");
          tl.addLabel("s", pos);
          L.rise(tl, el.querySelectorAll(".kicker-rail, .waffle-lede"), "s");
          tl.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("short") }, "s+=0.1");
          tl.to(risk(), { fill: col.a, duration: L.dur("short"), ease: L.ease.settle, stagger: cellStep() }, "s+=0.45");
          big.on(tl, d.atRisk, "s+=0.45", fill);
          L.rise(tl, el.querySelectorAll(".waffle-statement, .legend__item--a, .legend__item--empty, .source"), `s+=${0.45 + fill * 0.6}`);
        },
        out() {},
      },
      {
        at: 1,
        show() {
          recolour().forEach((c) => gsap.set(c, { fill: col.b }));
          big.jump(d.atRisk - d.protected); prot.jump(d.protected);
          statement.textContent = d.statementAfter; gsap.set([protBlock, legendB], { autoAlpha: 1, y: 0 });
        },
        hide() {
          prot.jump(0); gsap.set([protBlock, legendB], { autoAlpha: 0 });
        },
        in(tl, pos) {
          const dur = d.protected * cellStep() * 1.4 + L.dur("short");
          tl.addLabel("p", pos);
          tl.to(recolour(), { fill: col.b, duration: L.dur("short"), ease: L.ease.settle, stagger: cellStep() * 1.4 }, "p");
          big.on(tl, d.atRisk - d.protected, "p", dur);
          L.rise(tl, [protBlock, legendB], "p");
          prot.on(tl, d.protected, "p", dur);
          swapText(tl, statement, d.statementAfter, "p+=0.1");
        },
        out(tl, pos) {
          const dur = d.protected * cellStep() + L.dur("short");
          tl.addLabel("o", pos);
          tl.to(recolour().reverse(), { fill: col.a, duration: L.dur("short"), stagger: cellStep() }, "o");
          big.on(tl, d.atRisk, "o", dur);
          prot.on(tl, 0, "o", dur);
          tl.to([protBlock, legendB], { autoAlpha: 0, duration: L.dur("short") }, `o+=${dur * 0.6}`);
          swapText(tl, statement, d.statement, "o");
        },
      },
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });
})();
