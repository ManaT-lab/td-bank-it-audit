/* =====================================================================
   Layout checker: finds overlapping or clipped text on every slide/step.
   Not loaded by the deck. In the browser console on a running deck:
     await fetch('tools/check-layout.js').then(r => r.text()).then(eval);
     await checkLayout();            // all slides, every step
     await checkLayout({ slides: [3] });
   Reports, in stage px (1600×900 or 900×1600):
     text×text   two visible text runs whose boxes intersect
     text×mark   HTML text lying on a chart mark (SVG rect/circle/path)
     clipped     text outside the stage, or HTML text overflowing its box
   Use ?reduced so each step is shown in its final state instantly.
   ===================================================================== */
window.checkLayout = async function ({ slides, settle = 450, tol = 2 } = {}) {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const all = Reveal.getSlides();
  const list = slides || all.map((_, i) => i);
  const cfg = Reveal.getConfig();
  const SW = cfg.width, SH = cfg.height;
  const visible = (el) => {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === "none" || cs.visibility === "hidden" || +cs.opacity < 0.05) return false;
      if (n.tagName === "SECTION") break;
    }
    return true;
  };
  const issues = [];
  for (const h of list) {
    const slide = all[h];
    const steps = slide.querySelectorAll(".fragment").length;
    for (let f = -1; f < steps; f++) {
      Reveal.slide(h, 0, f);
      await wait(settle);
      const sc = Reveal.getScale();
      const sr = slide.getBoundingClientRect();
      const toStage = (r) => ({ l: (r.left - sr.left) / sc, t: (r.top - sr.top) / sc, r: (r.right - sr.left) / sc, b: (r.bottom - sr.top) / sc });
      // Line boxes are taller than the letters: keep a band of 0.94em (ascenders to descenders) around the box centre.
      // Figures (digits, caps, symbols only) have no descenders: 0.76em.
      const ink = (b, el) => {
        const fs = parseFloat(getComputedStyle(el).fontSize) || 16, c = (b.t + b.b) / 2;
        const k = /^[\d\sA-Z$%.,+≈×–\-/]+$/.test(el.textContent.trim()) ? 0.38 : 0.47;
        const h = Math.min((b.b - b.t) / 2, k * fs); return { ...b, t: c - h, b: c + h };
      };
      const name = (el) => (el.getAttribute("class") || el.tagName.toLowerCase()).split(" ")[0] + ":" + (el.textContent || "").trim().slice(0, 18);
      const texts = [], marks = [];
      // HTML text: one box per rendered line of each text node.
      const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
      for (let tn = walker.nextNode(); tn; tn = walker.nextNode()) {
        const el = tn.parentElement;
        if (!tn.textContent.trim() || el.closest("svg, .notes, .fragment") || !visible(el)) continue;
        const range = document.createRange(); range.selectNodeContents(tn);
        // line-clipping masks (.line) hide text by design: clip each rect to the mask
        const mask = el.closest(".line");
        const mr = mask && toStage(mask.getBoundingClientRect());
        [...range.getClientRects()].forEach((r) => {
          let b = ink(toStage(r), el);
          if (mr) b = { l: b.l, r: b.r, t: Math.max(b.t, mr.t), b: Math.min(b.b, mr.b) };
          if (b.b - b.t > 1 && b.r - b.l > 1) texts.push({ el, n: name(el), kind: "html", ...b });
        });
      }
      slide.querySelectorAll("svg text").forEach((el) => {
        if (!el.textContent.trim() || !visible(el)) return;
        texts.push({ el, n: name(el), kind: "svg", ...ink(toStage(el.getBoundingClientRect()), el) });
      });
      slide.querySelectorAll("svg rect, svg circle").forEach((el) => {
        if (el.closest("pattern, defs") || !visible(el)) return;
        const b = toStage(el.getBoundingClientRect());
        if (b.r - b.l > 2 && b.b - b.t > 2) marks.push({ el, n: name(el), ...b });
      });
      const at = `${h + 1}.${f + 1}`;
      const ov = (a, b) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > tol && Math.min(a.b, b.b) - Math.max(a.t, b.t) > tol;
      for (let i = 0; i < texts.length; i++) {
        const a = texts[i];
        if (a.l < -tol || a.t < -tol || a.r > SW + tol || a.b > SH + tol) issues.push(`${at} clipped  ${a.n} [${a.l | 0},${a.t | 0} → ${a.r | 0},${a.b | 0}]`);
        for (let j = i + 1; j < texts.length; j++) {
          const b = texts[j];
          if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
          if (ov(a, b)) issues.push(`${at} text×text ${a.n} ⟷ ${b.n}`);
        }
        if (a.kind === "html") marks.forEach((m) => { if (ov(a, m)) issues.push(`${at} text×mark ${a.n} ⟷ ${m.n}`); });
      }
      // HTML blocks whose text overflows their own box horizontally
      slide.querySelectorAll("p, h1, h2, li, .kicker-rail").forEach((el) => {
        if (visible(el) && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== "visible")
          issues.push(`${at} overflow ${name(el)}`);
      });
    }
  }
  return [...new Set(issues)];
};
