/* =====================================================================
   TD Bank case — scenes. Numbers come from data/td-bank.json.
     td-opener    year counter, coverage strip (hand-off source "unseen")
     td-coverage  100-cell waffle, 92 cells fill in sequence (night)
     td-magnitude log-scale dot strip; hero counter morphs between values
     td-fines     four bars → one stack → overlap removed (3.76bn → 3.09bn)
     td-aftermath asset cap hero, remediation bars + range, 3-year monitor
     td-timeline  Gantt bars drawn left→right, plea line
     td-causes    four-link chain, one link per step
     td-audit     four audit questions, one row per step
     td-closing   three counters, closing line
     td-hook      audience question, five CISA-domain answers, hand-back line
   ===================================================================== */
(function () {
  "use strict";
  const L = window.Ledger;
  const S = L.svg;
  const size = (box) => {
    const cs = getComputedStyle(box);
    return [parseFloat(cs.width) || box.clientWidth, parseFloat(cs.height) || box.clientHeight];
  };
  const portrait = () => document.documentElement.classList.contains("is-portrait");
  const money = (v, plus) => L.formatMoney(v, { plus });
  const pct = (v) => Math.round(v) + "%";
  const col = () => ({
    a: L.color("--scenario-a"), b: L.color("--scenario-b"), ink: L.color("--ink"),
    an: L.color("--scenario-a-night"), bn: L.color("--scenario-b-night"), emptyN: L.color("--rule-on-night"),
    soft: L.color("--scenario-a-soft"), context: L.color("--context"), rule: L.color("--rule"),
  });

  /* ---------- part builders ------------------------------------------- */
  const lines = (el) => el.querySelectorAll(".line > span");
  const lineIn = (tl, s, pos) => tl.fromTo(s, { yPercent: 108 }, { yPercent: 0, duration: L.dur("base"), ease: L.ease.arrive, stagger: L.stagger() }, pos);
  const lineOut = (tl, s, pos) => tl.to(s, { yPercent: 108, duration: L.dur("short"), ease: L.ease.exit }, pos);
  const markIn = (tl, m, pos) => tl.fromTo(m, { backgroundSize: "0% 100%" }, { backgroundSize: "100% 100%", duration: L.dur("base"), ease: L.ease.settle }, pos);

  /** Elements that simply rise in at step `at` (and sink out when stepping back). */
  function soft(at, els, extra = {}) {
    els = [].concat(els).filter(Boolean);
    return {
      at, gap: extra.gap,
      show() { gsap.set(els, { autoAlpha: 1, y: 0 }); extra.show && extra.show(); },
      hide() { gsap.set(els, { autoAlpha: 0 }); extra.hide && extra.hide(); },
      in(tl, pos, h) { tl.addLabel(`soft${at}`, pos); L.rise(tl, els, `soft${at}`); extra.in && extra.in(tl, `soft${at}`, h); },
      out(tl, pos) { tl.addLabel(`sout${at}`, pos); tl.to(els, { autoAlpha: 0, y: 8, duration: L.dur("short"), ease: L.ease.exit }, `sout${at}`); extra.out && extra.out(tl, `sout${at}`); },
    };
  }
  /** Headline line `i` (with its marker, if any) arriving at step `at`. */
  function headLine(el, i, at, gap) {
    const s = lines(el)[i];
    const m = s && s.querySelector(".marker");
    return {
      at, gap,
      show() { gsap.set(s, { yPercent: 0 }); m && gsap.set(m, { backgroundSize: "100% 100%" }); },
      hide() { gsap.set(s, { yPercent: 108 }); m && gsap.set(m, { backgroundSize: "0% 100%" }); },
      in(tl, pos) { tl.addLabel(`hl${i}`, pos); lineIn(tl, s, `hl${i}`); m && markIn(tl, m, `hl${i}+=0.4`); },
      out(tl, pos) { lineOut(tl, s, pos); },
    };
  }
  /** Kicker + source + first headline line: every slide's step 0. */
  const intro = (el) => [soft(0, [el.querySelector(".kicker-rail"), el.querySelector(".source")]), headLine(el, 0, 0, -0.5)];

  /* ===================================================================
     1 · OPENER
     =================================================================== */
  L.scene("td-opener", (el, data) => {
    const d = data.opener;
    const year = new L.Counter(el.querySelector('[data-count="year"]'), { start: d.yearTo, group: false });
    const box = el.querySelector('[data-chart="strip"]');
    let c = {};
    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": `${d.unmonitoredPct}% of transaction volume unmonitored` }, box);
      const seenW = W * (100 - d.unmonitoredPct) / 100;
      S("text", { x: 0, y: 26, class: "end-name" }, svg).textContent = "Transaction volume, Jan 2018 – Apr 2024";
      c.seen = S("rect", { x: 0, y: 46, height: 38, width: seenW, fill: L.color("--scenario-b") }, svg);
      c.unseen = S("rect", { x: seenW + 2, y: 46, height: 38, width: W - seenW - 2, fill: L.color("--scenario-a") }, svg);
      c.seenW = seenW; c.unseenW = W - seenW - 2;
      c.seenLab = S("text", { x: 0, y: 124, class: "annot-body" }, svg); c.seenLab.textContent = `${100 - d.unmonitoredPct}% monitored`;
      c.big = S("text", { x: W, y: 180, "text-anchor": "end", class: "end-value", "data-handoff-source": "unseen", style: "font-size:88px" }, svg);
      c.bigCounter = new L.Counter(c.big, { start: d.unmonitoredPct, format: pct });
      c.bigLab = S("text", { x: W, y: 216, "text-anchor": "end", class: "annot-body" }, svg); c.bigLab.textContent = "unmonitored";
      c.labels = [c.seenLab, c.big, c.bigLab];
    }
    layout();
    const markers = el.querySelectorAll(".marker");
    const api = L.stepper([{
      at: 0,
      show() {
        year.jump(d.yearTo); gsap.set(lines(el), { yPercent: 0 }); gsap.set(markers, { backgroundSize: "100% 100%" });
        gsap.set(el.querySelectorAll(".kicker-rail, .dek, .source"), { autoAlpha: 1, y: 0 });
        c.seen.setAttribute("width", c.seenW); c.unseen.setAttribute("width", c.unseenW); gsap.set(c.labels, { autoAlpha: 1 });
        c.bigCounter.jump(d.unmonitoredPct);
      },
      hide() {
        year.jump(d.yearFrom); gsap.set(lines(el), { yPercent: 108 }); gsap.set(markers, { backgroundSize: "0% 100%" });
        gsap.set(el.querySelectorAll(".kicker-rail, .dek, .source"), { autoAlpha: 0 });
        c.seen.setAttribute("width", 0); c.unseen.setAttribute("width", 0); gsap.set(c.labels, { autoAlpha: 0 });
        c.bigCounter.jump(0);
      },
      in(tl, pos) {
        tl.addLabel("s", pos);
        L.rise(tl, el.querySelector(".kicker-rail"), "s");
        year.on(tl, d.yearTo, "s+=0.15", 1.7);
        L.revealLines(tl, el, "s+=0.25");
        tl.to(c.seen, { attr: { width: c.seenW }, duration: L.dur("base"), ease: L.ease.settle }, "s+=0.5");
        tl.to(c.unseen, { attr: { width: c.unseenW }, duration: L.dur("draw"), ease: L.ease.settle }, "s+=0.75");
        tl.to(c.labels, { autoAlpha: 1, duration: L.dur("short") }, "s+=0.75");
        c.bigCounter.on(tl, d.unmonitoredPct, "s+=0.75", L.dur("draw"));
        markIn(tl, markers, "s+=1.1");
        L.rise(tl, el.querySelectorAll(".dek, .source"), "s+=1.0");
      },
      out() {},
    }]);
    api.resize = () => { layout(); api.set(0); };
    return api;
  });

  /* ===================================================================
     2 · COVERAGE — waffle, night surface
     =================================================================== */
  L.scene("td-coverage", (el, data) => {
    const d = data.coverage, k = col();
    const fig = el.querySelector('[data-count="pct"]');
    const big = new L.Counter(fig, { start: 0, format: pct });
    const usd = new L.Counter(el.querySelector('[data-count="usd"]'), { start: 0, format: (v) => L.formatMoney(v, { decimals: { tn: 1, bn: 0 } }) });
    const box = el.querySelector('[data-chart="waffle"]');
    let cells = [];
    function layout() {
      box.innerHTML = "";
      const [W] = size(box);
      const gap = 6, n = 10, s = (W - gap * (n - 1)) / n;
      const svg = S("svg", { viewBox: `0 0 ${W} ${W}`, width: W, height: W, role: "img", "aria-label": `${d.unmonitoredPct} of 100 squares unmonitored` }, box);
      cells = d3.range(100).map((i) => S("rect", { x: (i % n) * (s + gap), y: Math.floor(i / n) * (s + gap), width: s, height: s, fill: k.emptyN, class: "cell" }, svg));
    }
    layout();
    const un = () => cells.slice(0, d.unmonitoredPct), mon = () => cells.slice(d.unmonitoredPct);
    const lede = el.querySelectorAll(".kicker-rail, .cov-lede");
    const after = el.querySelectorAll(".cov-statement, .legend, .source");
    const api = L.stepper([
      {
        at: 0,
        show() { gsap.set([...lede, ...after, box, fig], { autoAlpha: 1, y: 0, x: 0, scale: 1 }); big.jump(d.unmonitoredPct);
          un().forEach((c) => gsap.set(c, { fill: k.an })); mon().forEach((c) => gsap.set(c, { fill: k.bn })); },
        hide() { gsap.set([...lede, ...after, box, fig], { autoAlpha: 0 }); big.jump(0); cells.forEach((c) => gsap.set(c, { fill: k.emptyN })); },
        in(tl, pos, h) {
          const step = L.stagger("stagger-cell"), dur = d.unmonitoredPct * step + L.dur("short");
          tl.addLabel("s", pos);
          L.rise(tl, lede, "s");
          tl.fromTo(box, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("short") }, "s+=0.1");
          if (h && h.key === "unseen") { big.jump(d.unmonitoredPct); tl.set(fig, { autoAlpha: 1 }, "s"); L.flyIn(tl, h, "s"); }
          else { tl.set(fig, { autoAlpha: 1 }, "s+=0.4"); big.on(tl, d.unmonitoredPct, "s+=0.45", dur); }
          tl.to(un(), { fill: k.an, duration: L.dur("short"), ease: L.ease.settle, stagger: step }, "s+=0.45");
          tl.to(mon(), { fill: k.bn, duration: L.dur("short"), ease: L.ease.settle, stagger: 0.03 }, `s+=${0.45 + dur - 0.2}`);
          L.rise(tl, after, `s+=${0.45 + dur * 0.6}`);
        },
        out() {},
      },
      soft(1, el.querySelector(".cov-extra"), {
        show: () => usd.jump(d.unmonitoredUsd), hide: () => usd.jump(0),
        in: (tl, pos) => usd.on(tl, d.unmonitoredUsd, pos, L.dur("long") * 1.3),
        out: (tl, pos) => usd.on(tl, 0, pos, L.dur("short")),
      }),
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     3 · MAGNITUDE — log scale; the hero counter carries each value
     =================================================================== */
  L.scene("td-magnitude", (el, data) => {
    const d = data.magnitude, P = d.points;
    let plus = P[0].plus;
    const fig = el.querySelector('[data-count="mag"]');
    const counter = new L.Counter(fig, { start: P[0].value, format: (v) => money(v, plus) });
    const label = el.querySelector(".mag-label");
    const box = el.querySelector('[data-chart="magnitude"]');
    const k = col();
    let c = {};
    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      const ax = H - 66;
      const x = d3.scaleLog(d.domain, [0, W]);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Amounts on a logarithmic scale" }, box);
      c.axis = S("g", { class: "axes" }, svg);
      S("line", { x1: 0, x2: W, y1: ax, y2: ax, class: "baseline" }, c.axis);
      [1e4, 1e6, 1e8, 1e10, 1e12, 1e14].forEach((v, i) => {
        S("line", { x1: x(v), x2: x(v), y1: ax, y2: ax + 10, class: "baseline" }, c.axis);
        if (portrait() && i % 2) return;   // narrow axis: label every other step so labels never touch
        S("text", { x: x(v), y: ax + 44, "text-anchor": v === 1e14 ? "end" : v === 1e4 ? "start" : "middle", class: "tick" }, c.axis)
          .textContent = L.formatMoney(v, { decimals: 0 });
      });
      // Portrait is too narrow for two label rows: give every point its own height.
      // Label = name (caps) above a value; the ratio sits under the last value.
      const heights = portrait() ? [ax - 60, ax - 190, ax - 320, ax - 480] : [ax - 60, ax - 200, ax - 60, ax - 232];
      c.pts = P.map((p, i) => {
        const g = S("g", { class: "mag-pt" }, svg);
        const px = x(p.value), ly = heights[i], anchor = px > W - 260 ? "end" : "start", tx = anchor === "end" ? px - 14 : px + 14;
        const stem = S("line", { x1: px, x2: px, y1: ax, y2: ly - 50, class: "mag-stem" }, g);
        const dot = S("circle", { cx: px, cy: ax, r: 10, class: i === P.length - 1 ? "dot dot--a" : "dot dot--ink" }, g);
        S("text", { x: tx, y: ly - 24, "text-anchor": anchor, class: "mag-name" }, g).textContent = p.short;
        S("text", { x: tx, y: ly + 44, "text-anchor": anchor, class: "mag-value" }, g).textContent = money(p.value, p.plus);
        return { g, stem, dot };
      });
      const last = P[P.length - 1], ref = P[1];
      // The ratio reads as a caption of the hero figure above the chart.
      c.ratio = S("text", { x: 0, y: portrait() ? -34 : -26, class: "mag-ratio" }, svg);
      c.ratio.textContent = `≈${d3.format(",")(Math.round(last.value / ref.value / 1000) * 1000)}× the sum laundered`;
    }
    layout();
    const setLabel = (i) => { label.textContent = P[i].label; };
    const ptShow = (i) => { gsap.set(c.pts[i].g, { autoAlpha: 1 }); gsap.set(c.pts[i].dot, { scale: 1, transformOrigin: "50% 50%" }); L.drawn(c.pts[i].stem); };
    const ptHide = (i) => gsap.set(c.pts[i].g, { autoAlpha: 0 });
    const ptIn = (tl, i, pos) => {
      tl.set(c.pts[i].g, { autoAlpha: 1 }, pos);
      tl.fromTo(c.pts[i].dot, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: L.dur("short"), ease: L.ease.arrive }, pos);
      L.draw(tl, c.pts[i].stem, pos, { duration: L.dur("base"), ease: L.ease.settle });
    };
    const valueTo = (tl, i, pos) => {
      tl.call(() => { plus = P[i].plus; }, null, pos);
      counter.on(tl, P[i].value, pos, L.dur("long"));
      tl.to(label, { autoAlpha: 0, y: -8, duration: 0.18 }, pos).call(() => setLabel(i), null, ">")
        .fromTo(label, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: L.dur("short"), ease: L.ease.arrive }, ">");
    };
    const pointPart = (i) => ({
      at: i, gap: i === 0 ? undefined : 0,
      show() { ptShow(i); plus = P[i].plus; counter.jump(P[i].value); setLabel(i); gsap.set(label, { autoAlpha: 1, y: 0 }); gsap.set(fig, { autoAlpha: 1 }); },
      hide() { ptHide(i); if (i === 0) { gsap.set([fig, label], { autoAlpha: 0 }); counter.jump(0); } },
      in(tl, pos) {
        tl.addLabel(`p${i}`, pos);
        if (i === 0) { tl.set(fig, { autoAlpha: 1 }, `p${i}`); setLabel(0); }
        ptIn(tl, i, `p${i}`);
        valueTo(tl, i, `p${i}`);
      },
      out(tl, pos) {
        tl.addLabel(`o${i}`, pos);
        tl.to(c.pts[i].g, { autoAlpha: 0, duration: L.dur("short") }, `o${i}`);
        valueTo(tl, i - 1, `o${i}`);
      },
    });
    const parts = [
      ...intro(el),
      soft(0, c.axis, { gap: -0.4 }),
      ...P.map((p, i) => pointPart(i)),
      soft(P.length - 1, c.ratio, { gap: -0.6 }),
      headLine(el, 1, P.length - 1, -0.6),
    ];
    // keep parts in step order for the stepper
    parts.sort((a, b) => a.at - b.at);
    const api = L.stepper(parts);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     4 · FINES — rows → one stack → overlap removed
     =================================================================== */
  L.scene("td-fines", (el, data) => {
    const d = data.fines, A = d.authorities, k = col();
    const sum = A.reduce((s, a) => s + a.value, 0);
    const totalEl = el.querySelector('[data-count="total"]');
    const total = new L.Counter(totalEl, { start: 0, format: (v) => L.formatMoney(v, { decimals: { bn: 2, m: 0 } }) });
    const caption = el.querySelector(".fines-total__caption");
    const totalBox = el.querySelector(".fines-total");
    const note = el.querySelector(".fines-note");
    const box = el.querySelector('[data-chart="fines"]');
    let c = {};
    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      // Portrait: names sit above each bar, so the bars get the full width.
      const tall = portrait();
      const nameW = tall ? 0 : Math.min(610, W * 0.45);
      const x = d3.scaleLinear([0, 3.9e9], [0, W - nameW - 40]);
      const band = d3.scaleBand(d3.range(A.length), tall ? [90, H - 60] : [0, H - 40]).paddingInner(tall ? 0.55 : 0.42);
      const nameY = (i) => (tall ? band(i) - 42 : band(i) + band.bandwidth() / 2 - 6);
      const noteY = (i) => (tall ? band(i) - 12 : band(i) + band.bandwidth() / 2 + 26);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Penalties by authority" }, box);
      const defs = S("defs", {}, svg);
      const pat = S("pattern", { id: "hatch-fines", width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
      S("rect", { width: 9, height: 9, fill: L.color("--paper") }, pat);
      S("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: k.a, "stroke-width": 3 }, pat);
      const g = S("g", { transform: `translate(${nameW},0)` }, svg);
      const stackY = band(1), stackH = band.bandwidth() * 2.2;
      let cum = 0;
      // Stack labels: try below/above the stack, then further lines above, so none collide.
      const placed = [], fs = 21, line = 28;
      const estW = (s) => s.length * fs * 0.72; // caps + .1em tracking
      const slot = (i, label, x0, x1) => {
        const pref = i % 2 ? "below" : "above", other = pref === "below" ? "above" : "below";
        const tries = [[pref, 0], [other, 0], ["above", 1], ["above", 2]];
        for (const [side, k] of tries) {
          const hit = placed.some((p) => p.side === side && p.k === k && x0 < p.x1 + 16 && x1 > p.x0 - 16);
          if (!hit) { placed.push({ side, k, x0, x1 }); return side === "below" ? stackY + stackH + 34 : stackY - 16 - k * line; }
        }
        return stackY - 16 - 3 * line;
      };
      c.rows = A.map((a, i) => {
        const r = {
          a, y: band(i), h: band.bandwidth(), w: x(a.value), sx: x(cum), sy: stackY, sh: stackH,
          name: S("text", { x: -nameW, y: nameY(i), class: "fine-name" }, g),
          note: S("text", { x: -nameW, y: noteY(i), class: "fine-note" }, g),
          rect: S("rect", { x: 0, y: band(i), width: 0, height: band.bandwidth(), fill: k.a, stroke: L.color("--paper"), "stroke-width": 3 }, g),
          val: S("text", { x: 12, y: band(i) + band.bandwidth() / 2, dy: "0.35em", class: "bar-value" }, g),
        };
        r.name.textContent = a.name; r.note.textContent = a.note; r.val.textContent = L.formatMoney(a.value, { decimals: { bn: 2, m: 1 } });
        const label = `${a.short} ${L.formatMoney(a.value, { decimals: { bn: 2, m: 1 } })}`, w = estW(label);
        const nearEnd = x(cum) + w > x.range()[1]; // keep the last labels inside the chart
        const lx0 = nearEnd ? x(cum + a.value) - w : x(cum) + 6;
        r.short = S("text", { x: nearEnd ? x(cum + a.value) : x(cum) + 6, y: slot(i, label, lx0, lx0 + w), class: "fine-short", "text-anchor": nearEnd ? "end" : "start" }, g);
        r.short.textContent = label;
        cum += a.value;
        return r;
      });
      c.zero = S("line", { x1: 0, x2: 0, y1: -6, y2: H - 30, class: "baseline" }, g);
      // Headline bar under the stack. The hatched gap is the overlap removed by credits;
      // it is not attributed to any one agency (only the Fed credit is itemised publicly).
      c.over = S("g", {}, g);
      const hy = stackY + stackH + 66, hh = stackH * 0.55;
      S("rect", { x: 0, y: hy, width: x(d.headline), height: hh, fill: k.ink }, c.over);
      S("text", { x: 14, y: hy + hh / 2, dy: "0.35em", class: "fine-short", style: "fill:#fff" }, c.over).textContent = `Headline penalty ${L.formatMoney(d.headline)}`;
      S("rect", { x: x(d.headline) + 3, y: hy, width: x(sum) - x(d.headline) - 3, height: hh, fill: "url(#hatch-fines)" }, c.over);
      S("line", { x1: x(sum), x2: x(sum), y1: stackY, y2: hy + hh, stroke: k.ink, "stroke-width": 1, "stroke-dasharray": "3 4" }, c.over);
      const ol = S("text", { x: x(sum), y: hy + hh + 40, "text-anchor": "end", class: "overlap-label" }, c.over);
      ol.innerHTML = `<tspan class="em">≈${L.formatMoney(sum - d.headline, { decimals: { bn: 2 } })} overlap</tspan> · agencies credit each other’s amounts`;
      c.x = x; c.sum = sum;
    }
    layout();
    const rowState = (r) => { gsap.set(r.rect, { attr: { x: 0, y: r.y, width: r.w, height: r.h } }); gsap.set([r.name, r.note, r.val], { autoAlpha: 1 }); gsap.set(r.val, { attr: { x: r.w + 12 } }); gsap.set(r.short, { autoAlpha: 0 }); };
    const stackState = (r) => { gsap.set(r.rect, { attr: { x: r.sx, y: r.sy, width: r.w, height: r.sh } }); gsap.set([r.name, r.note, r.val], { autoAlpha: 0 }); gsap.set(r.short, { autoAlpha: 1 }); };
    const swapCaption = (tl, text, pos) => tl.to(caption, { autoAlpha: 0, duration: 0.15 }, pos).call(() => { caption.textContent = text; }, null, ">").to(caption, { autoAlpha: 1, duration: L.dur("short") }, ">");

    const api = L.stepper([
      ...intro(el),
      {
        at: 0, gap: -0.4,
        show() { c.rows.forEach(rowState); },
        hide() { c.rows.forEach((r) => { gsap.set(r.rect, { attr: { x: 0, y: r.y, width: 0, height: r.h } }); gsap.set([r.name, r.note, r.val, r.short], { autoAlpha: 0 }); }); },
        in(tl, pos) {
          tl.addLabel("rows", pos);
          c.rows.forEach((r, i) => {
            const at = `rows+=${i * L.stagger() * 1.5}`;
            L.rise(tl, [r.name, r.note], at);
            tl.to(r.rect, { attr: { width: r.w }, duration: L.dur("long"), ease: L.ease.settle }, at);
            tl.fromTo(r.val, { autoAlpha: 0, attr: { x: 12 } }, { autoAlpha: 1, attr: { x: r.w + 12 }, duration: L.dur("long"), ease: L.ease.settle }, at);
          });
        },
        out() {},
      },
      {
        at: 1, gap: 0,
        show() { c.rows.forEach(stackState); gsap.set(totalBox, { autoAlpha: 1, y: 0 }); total.jump(c.sum); caption.textContent = "Sum of the four actions"; },
        hide() { gsap.set(totalBox, { autoAlpha: 0 }); total.jump(0); },
        in(tl, pos) {
          tl.addLabel("stack", pos);
          c.rows.forEach((r, i) => {
            const at = `stack+=${i * 0.08}`;
            tl.to([r.name, r.note, r.val], { autoAlpha: 0, duration: 0.25 }, at);
            tl.to(r.rect, { attr: { x: r.sx, y: r.sy, height: r.sh }, duration: L.dur("long"), ease: L.ease.settle }, at);
            tl.to(r.short, { autoAlpha: 1, duration: L.dur("short") }, `stack+=${L.dur("long")}`);
          });
          caption.textContent = "Sum of the four actions";
          L.rise(tl, totalBox, "stack");
          total.on(tl, c.sum, "stack", L.dur("long") + 0.3);
        },
        out(tl, pos) {
          tl.addLabel("unstack", pos);
          c.rows.forEach((r) => {
            tl.to(r.short, { autoAlpha: 0, duration: 0.2 }, "unstack");
            tl.to(r.rect, { attr: { x: 0, y: r.y, height: r.h }, duration: L.dur("long"), ease: L.ease.settle }, "unstack");
            tl.to([r.name, r.note, r.val], { autoAlpha: 1, duration: L.dur("short") }, `unstack+=${L.dur("long") * 0.6}`);
          });
          tl.to(totalBox, { autoAlpha: 0, duration: L.dur("short") }, "unstack");
          total.on(tl, 0, "unstack", L.dur("short"));
        },
      },
      headLine(el, 1, 1, -1.2),
      {
        at: 2, gap: 0,
        show() { gsap.set([c.over, note], { autoAlpha: 1, y: 0 }); total.jump(d.headline); caption.textContent = "Headline penalty, after credits between agencies"; },
        hide() { gsap.set([c.over, note], { autoAlpha: 0 }); },
        in(tl, pos) {
          tl.addLabel("ov", pos);
          tl.fromTo(c.over, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base"), ease: L.ease.settle }, "ov");
          total.on(tl, d.headline, "ov+=0.2", L.dur("long"));
          swapCaption(tl, "Headline penalty, after credits between agencies", "ov+=0.2");
          L.rise(tl, note, "ov+=0.9");
        },
        out(tl, pos) {
          tl.addLabel("ovo", pos);
          tl.to([c.over, note], { autoAlpha: 0, duration: L.dur("short") }, "ovo");
          total.on(tl, c.sum, "ovo", L.dur("long"));
          swapCaption(tl, "Sum of the four actions", "ovo");
        },
      },
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     5 · AFTERMATH — asset cap, remediation spend, three-year monitor
     =================================================================== */
  L.scene("td-aftermath", (el, data) => {
    const d = data.aftermath, k = col();
    const cap = new L.Counter(el.querySelector('[data-count="cap"]'), { start: 0, format: (v) => L.formatMoney(v, { decimals: { bn: 0, m: 0 } }) });
    const rbox = el.querySelector('[data-chart="remediation"]'), mbox = el.querySelector('[data-chart="monitor"]');
    let c = {};
    function layout() {
      rbox.innerHTML = ""; mbox.innerHTML = "";
      const [W, H] = size(rbox);
      const y = d3.scaleLinear([0, 600e6], [H - 62, 30]);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Remediation spend FY2025 and 2026 guidance" }, rbox);
      const defs = S("defs", {}, svg);
      const pat = S("pattern", { id: "hatch-rem", width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, defs);
      S("rect", { width: 9, height: 9, fill: L.color("--paper") }, pat);
      S("line", { x1: 0, y1: 0, x2: 0, y2: 9, stroke: k.a, "stroke-width": 3 }, pat);
      c.axis = S("g", { class: "axes" }, svg);
      [0, 200e6, 400e6, 600e6].forEach((v) => {
        S("line", { x1: 0, x2: W, y1: y(v), y2: y(v), class: v ? "grid" : "baseline" }, c.axis);
        S("text", { x: W, y: y(v) - 10, "text-anchor": "end", class: "tick" }, c.axis).textContent = v ? L.formatMoney(v, { decimals: 0 }) : "0";
      });
      const bw = 112, x1 = 6, x2 = 214;
      const [lo, hi] = d.remediation.guide2026;
      c.y = y; c.base = y(0);
      c.b1 = { rect: S("rect", { x: x1, width: bw, y: y(0), height: 0, fill: k.a }, svg), to: d.remediation.fy2025 };
      c.b2 = { rect: S("rect", { x: x2, width: bw, y: y(0), height: 0, fill: k.soft }, svg), to: lo };
      c.range = S("rect", { x: x2, width: bw, y: y(hi), height: y(lo) - y(hi), fill: "url(#hatch-rem)" }, svg);
      c.v1 = S("text", { x: x1 + bw / 2, y: y(d.remediation.fy2025) - 16, "text-anchor": "middle", class: "bar-value" }, svg);
      c.v1c = new L.Counter(c.v1, { start: 0, format: (v) => L.formatMoney(v, { decimals: 0 }) });
      c.v2 = S("text", { x: x2 + bw / 2, y: y(hi) - 16, "text-anchor": "middle", class: "bar-value" }, svg);
      c.v2.textContent = `US$${lo / 1e6}–${hi / 1e6}m`;
      c.l1 = S("text", { x: x1 + bw / 2, y: H - 22, "text-anchor": "middle", class: "tick tick--strong" }, svg); c.l1.textContent = "FY2025 actual";
      c.l2 = S("text", { x: x2 + bw / 2, y: H - 22, "text-anchor": "middle", class: "tick tick--strong" }, svg); c.l2.textContent = "2026 guidance";

      const [MW, MH] = size(mbox);
      const msvg = S("svg", { viewBox: `0 0 ${MW} ${MH}`, width: MW, height: MH, role: "img", "aria-label": "Independent compliance monitor for three years" }, mbox);
      c.mTitle = S("text", { x: 0, y: 20, class: "end-name" }, msvg); c.mTitle.textContent = "Independent compliance monitor";
      const n = d.monitorYears, gap = 6, w = (MW - gap * (n - 1)) / n;
      c.years = d3.range(n).map((i) => {
        const r = S("rect", { x: i * (w + gap), y: 38, width: w, height: 46, fill: k.context }, msvg);
        S("text", { x: i * (w + gap) + 14, y: 61, dy: "0.35em", class: "annot-body", style: "fill:#fff;font-weight:600" }, msvg).textContent = `Year ${i + 1}`;
        return r;
      });
      c.mNote = S("text", { x: 0, y: 126, class: "annot-body" }, msvg); c.mNote.textContent = "Board and regulators receive certifications";
    }
    layout();
    const grow = (tl, b, pos) => tl.to(b.rect, { attr: { y: c.y(b.to), height: c.base - c.y(b.to) }, duration: L.dur("long"), ease: L.ease.settle }, pos);
    const api = L.stepper([
      ...intro(el),
      soft(0, el.querySelectorAll(".after-tag, .after-figure, .after-caption"), {
        show: () => cap.jump(d.assetCap), hide: () => cap.jump(0),
        in: (tl, pos) => cap.on(tl, d.assetCap, `${pos}+=0.1`, L.dur("long") * 1.2),
      }),
      headLine(el, 1, 1, 0),
      {
        at: 1, gap: -0.5,
        show() { gsap.set([el.querySelector(".after-chart-title"), c.axis, c.l1, c.l2, c.v1, c.v2, c.range], { autoAlpha: 1, y: 0 });
          [c.b1, c.b2].forEach((b) => gsap.set(b.rect, { attr: { y: c.y(b.to), height: c.base - c.y(b.to) } })); c.v1c.jump(d.remediation.fy2025); },
        hide() { gsap.set([el.querySelector(".after-chart-title"), c.axis, c.l1, c.l2, c.v1, c.v2, c.range], { autoAlpha: 0 });
          [c.b1, c.b2].forEach((b) => gsap.set(b.rect, { attr: { y: c.base, height: 0 } })); c.v1c.jump(0); },
        in(tl, pos) {
          tl.addLabel("r", pos);
          L.rise(tl, [el.querySelector(".after-chart-title"), c.axis, c.l1, c.l2], "r");
          tl.set(c.v1, { autoAlpha: 1 }, "r+=0.3"); grow(tl, c.b1, "r+=0.3"); c.v1c.on(tl, d.remediation.fy2025, "r+=0.3", L.dur("long"));
          grow(tl, c.b2, "r+=0.45");
          tl.fromTo([c.range, c.v2], { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base") }, `r+=${0.45 + L.dur("long") - 0.2}`);
        },
        out(tl, pos) {
          tl.to([el.querySelector(".after-chart-title"), c.axis, c.l1, c.l2, c.v1, c.v2, c.range], { autoAlpha: 0, duration: L.dur("short") }, pos);
          [c.b1, c.b2].forEach((b) => tl.to(b.rect, { attr: { y: c.base, height: 0 }, duration: L.dur("base"), ease: L.ease.settle }, "<"));
        },
      },
      {
        at: 2, gap: 0,
        show() { gsap.set(mbox, { autoAlpha: 1 }); c.years.forEach((r) => gsap.set(r, { fill: k.b })); },
        hide() { gsap.set(mbox, { autoAlpha: 0 }); c.years.forEach((r) => gsap.set(r, { fill: k.context })); },
        in(tl, pos) {
          tl.fromTo(mbox, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("short") }, pos);
          tl.to(c.years, { fill: k.b, duration: L.dur("base"), ease: L.ease.settle, stagger: 0.25 }, ">-0.1");
        },
        out(tl, pos) { tl.to(mbox, { autoAlpha: 0, duration: L.dur("short") }, pos); },
      },
    ]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     6 · TIMELINE — Gantt rows drawn from their start year
     =================================================================== */
  L.scene("td-timeline", (el, data) => {
    const d = data.timeline, k = col();
    const box = el.querySelector('[data-chart="timeline"]');
    const groups = [[0], [1], [2, 3], [4, 5]]; // rows revealed per step
    let c = {};
    function layout() {
      box.innerHTML = "";
      const [W, H] = size(box);
      // Portrait: each label sits above its bar, so bars use the full width.
      const tall = portrait();
      const labW = tall ? 0 : Math.min(640, W * 0.47);
      const x = d3.scaleLinear(d.domain, [labW, W - 190]);
      const band = d3.scaleBand(d3.range(d.rows.length), [tall ? 100 : 56, H - 10]).paddingInner(tall ? 0.6 : 0.45);
      const labY = (i) => (tall ? band(i) - 18 : band(i) + band.bandwidth() / 2);
      const svg = S("svg", { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: "img", "aria-label": "Timeline of the TD Bank case, 2014 to 2026" }, box);
      c.axis = S("g", { class: "axes" }, svg);
      for (let yr = 2014; yr <= 2026; yr += tall ? 4 : 2) {
        S("line", { x1: x(yr), x2: x(yr), y1: 34, y2: H - 10, class: "grid" }, c.axis);
        S("text", { x: x(yr), y: 22, "text-anchor": "middle", class: "tick" }, c.axis).textContent = yr;
      }
      c.rows = d.rows.map((r, i) => {
        const g = S("g", {}, svg);
        const cy = band(i) + band.bandwidth() / 2;
        const lab = S("text", { x: 0, y: labY(i), dy: tall ? 0 : "0.35em", class: "tl-label" }, g); lab.textContent = r.label;
        const point = r.from === r.to;
        const fill = { a: k.a, b: k.b, context: k.context, ink: k.ink }[r.tone];
        const mark = point
          ? S("circle", { cx: x(r.from), cy, r: 11, fill, class: "dot" }, g)
          : S("rect", { x: x(r.from), y: cy - band.bandwidth() / 2, height: band.bandwidth(), width: 0, fill }, g);
        const end = x(r.to) + (point ? 22 : 14);
        const val = S("text", { x: end, y: cy, dy: "0.35em", class: "tl-value" }, g); val.textContent = r.value;
        return { g, lab, mark, val, point, w: x(r.to) - x(r.from) };
      });
      const plea = d.rows.find((r) => r.from === r.to);
      c.plea = S("line", { x1: x(plea.from), x2: x(plea.from), y1: 30, y2: H - 10, class: "tl-plea" }, svg);
      svg.insertBefore(c.plea, svg.childNodes[1]);
    }
    layout();
    const rowShow = (r) => { gsap.set([r.lab, r.val], { autoAlpha: 1 }); r.point ? gsap.set(r.mark, { scale: 1, transformOrigin: "50% 50%" }) : gsap.set(r.mark, { attr: { width: r.w } }); };
    const rowHide = (r) => { gsap.set([r.lab, r.val], { autoAlpha: 0 }); r.point ? gsap.set(r.mark, { scale: 0, transformOrigin: "50% 50%" }) : gsap.set(r.mark, { attr: { width: 0 } }); };
    const hasPlea = (ids) => ids.some((i) => c.rows[i].point);
    const stepPart = (ids, at) => ({
      at, gap: at === 0 ? -0.4 : 0,
      show() { ids.forEach((i) => rowShow(c.rows[i])); if (hasPlea(ids)) gsap.set(c.plea, { autoAlpha: 1 }); },
      hide() { ids.forEach((i) => rowHide(c.rows[i])); if (hasPlea(ids)) gsap.set(c.plea, { autoAlpha: 0 }); },
      in(tl, pos) {
        tl.addLabel(`t${at}`, pos);
        ids.forEach((i, j) => {
          const r = c.rows[i], p = `t${at}+=${j * 0.25}`;
          L.rise(tl, r.lab, p);
          if (r.point) tl.fromTo(r.mark, { scale: 0, transformOrigin: "50% 50%" }, { scale: 1, duration: L.dur("short"), ease: L.ease.arrive }, p);
          else tl.to(r.mark, { attr: { width: r.w }, duration: L.dur("long") * 1.2, ease: L.ease.draw }, p);
          tl.fromTo(r.val, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("short") }, `${p}+=${r.point ? 0.2 : L.dur("long")}`);
        });
        if (hasPlea(ids)) tl.fromTo(c.plea, { autoAlpha: 0 }, { autoAlpha: 1, duration: L.dur("base") }, `t${at}`);
      },
      out(tl, pos) {
        ids.forEach((i) => { const r = c.rows[i]; tl.to([r.lab, r.val], { autoAlpha: 0, duration: L.dur("short") }, pos);
          r.point ? tl.to(r.mark, { scale: 0, duration: L.dur("short") }, "<") : tl.to(r.mark, { attr: { width: 0 }, duration: L.dur("base"), ease: L.ease.settle }, "<"); });
        if (hasPlea(ids)) tl.to(c.plea, { autoAlpha: 0, duration: L.dur("short") }, "<");
      },
    });
    const api = L.stepper([...intro(el), soft(0, c.axis, { gap: -0.4 }), ...groups.map((ids, at) => stepPart(ids, at))]);
    api.resize = () => { layout(); api.set(api._step || 0); };
    return api;
  });

  /* ===================================================================
     7 · CAUSES — one link of the chain per step
     =================================================================== */
  L.scene("td-causes", (el) => {
    const rows = [...el.querySelectorAll(".chain__row")];
    const rule = el.querySelector(".chain__rule");
    const frac = (i) => (i + 1) / rows.length;
    const active = (i) => rows.forEach((r, j) => r.classList.toggle("is-active", j === i));
    const rowPart = (i) => soft(i, rows[i], {
      gap: i === 0 ? -0.3 : 0,
      show: () => { gsap.set(rule, { scaleY: frac(i) }); active(i); },
      hide: () => { gsap.set(rule, { scaleY: i ? frac(i - 1) : 0 }); if (i) active(i - 1); else active(-1); },
      in: (tl, pos) => { tl.call(() => active(i), null, pos); tl.to(rule, { scaleY: frac(i), duration: L.dur("base"), ease: L.ease.settle }, pos); },
      out: (tl, pos) => { tl.call(() => active(i - 1), null, pos); tl.to(rule, { scaleY: i ? frac(i - 1) : 0, duration: L.dur("short") }, pos); },
    });
    return L.stepper([
      ...intro(el), headLine(el, 1, 0, -0.4),
      ...rows.map((r, i) => rowPart(i)),
      soft(rows.length, el.querySelector(".chain__conclusion"), { gap: 0 }),
    ]);
  });

  /* ===================================================================
     8 · AUDIT — one question per step
     =================================================================== */
  L.scene("td-audit", (el) => {
    const rows = [...el.querySelectorAll(".audit__row")];
    return L.stepper([...intro(el), headLine(el, 1, 0, -0.4), ...rows.map((r, i) => soft(i, r, { gap: i === 0 ? -0.2 : 0 }))]);
  });

  /* ===================================================================
     9 · CLOSING — three counters, then the line
     =================================================================== */
  L.scene("td-closing", (el, data) => {
    const fmts = {
      money: (v) => L.formatMoney(v, { decimals: { bn: 2, m: 0 } }),
      pct: pct,
      years: (v) => `≈${Math.round(v)} yrs`,
    };
    const cols = [...el.querySelectorAll(".trio__col")];
    const counters = data.closing.map((t, i) => new L.Counter(el.querySelector(`[data-count="t${i}"]`), { start: 0, format: fmts[t.format] }));
    const trio = {
      at: 0, gap: -0.4,
      show() { gsap.set(cols, { autoAlpha: 1, y: 0 }); counters.forEach((c, i) => c.jump(data.closing[i].value)); },
      hide() { gsap.set(cols, { autoAlpha: 0 }); counters.forEach((c) => c.jump(0)); },
      in(tl, pos) {
        tl.addLabel("trio", pos);
        cols.forEach((col, i) => {
          L.rise(tl, col, `trio+=${i * 0.18}`);
          counters[i].on(tl, data.closing[i].value, `trio+=${i * 0.18 + 0.1}`, L.dur("long") * 1.2);
        });
      },
      out() {},
    };
    return L.stepper([
      soft(0, [el.querySelector(".kicker-rail"), el.querySelector(".source")]),
      trio,
      headLine(el, 0, 1), headLine(el, 1, 1, -0.45),
    ]);
  });

  /* ===================================================================
     10 · HOOK — question, five lettered answers (one per CISA domain),
          every bar fills ("no wrong letter"), then the hand-back line
     =================================================================== */
  L.scene("td-hook", (el) => {
    const opts = [...el.querySelectorAll(".hook-opt")];
    const bars = opts.map((o) => o.querySelector(".hook-opt__bar"));
    const optsPart = {
      at: 1, gap: 0,
      show() { gsap.set(opts, { autoAlpha: 1, y: 0 }); },
      hide() { gsap.set(opts, { autoAlpha: 0 }); },
      in(tl, pos) { tl.addLabel("opts", pos); opts.forEach((o, i) => L.rise(tl, o, `opts+=${i * 0.12}`)); },
      out(tl, pos) { tl.to(opts, { autoAlpha: 0, y: 8, duration: L.dur("short"), ease: L.ease.exit }, pos); },
    };
    const fillPart = soft(2, el.querySelector(".hook-verdict"), {
      gap: 0,
      show: () => gsap.set(bars, { "--fill": 1 }),
      hide: () => gsap.set(bars, { "--fill": 0 }),
      in: (tl, pos) => tl.fromTo(bars, { "--fill": 0 }, { "--fill": 1, duration: L.dur("long"), ease: L.ease.draw, stagger: 0.12 }, pos),
      out: (tl, pos) => tl.to(bars, { "--fill": 0, duration: L.dur("short") }, pos),
    });
    // At the verdict the question has been answered: it fades and the verdict takes its place.
    const question = el.querySelector(".hook-question");
    const qOut = {
      at: 2, gap: 0,
      show() { gsap.set(question, { autoAlpha: 0 }); },
      hide() { gsap.set(question, { autoAlpha: 1 }); },
      in(tl, pos) { tl.to(question, { autoAlpha: 0, duration: L.dur("short"), ease: L.ease.exit }, pos); },
      out(tl, pos) { tl.to(question, { autoAlpha: 1, duration: L.dur("base") }, pos); },
    };
    return L.stepper([
      ...intro(el), headLine(el, 1, 0, -0.4),
      optsPart, qOut, fillPart,
      headLine(el, 2, 3),
    ]);
  });
})();
