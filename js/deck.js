/* =====================================================================
   Deck bootstrap: Reveal config, portrait/landscape stage, reading view
   (scroll) with ScrollTrigger, keyboard extras.

   URL options
     ?view=scroll   reading view: one long scroll, ScrollTrigger effects
     ?print-pdf     print layout, every slide at its final step
     ?reduced       force reduced motion (also follows the OS setting)
   Keys (in addition to Reveal's): F fullscreen · O/Esc overview ·
     R toggle reading view · ? help
   ===================================================================== */
(async function () {
  "use strict";
  const params = new URLSearchParams(location.search);
  const root = document.documentElement;
  const isPortrait = () => innerWidth / innerHeight < 0.85 && !Ledger.isPrint;
  const stage = () => (isPortrait() ? { width: 900, height: 1600 } : { width: 1600, height: 900 });
  root.classList.toggle("is-portrait", isPortrait());
  root.classList.toggle("is-reduced", Ledger.reduced());

  const toggleReading = () => {
    const p = new URLSearchParams(location.search);
    p.get("view") === "scroll" ? p.delete("view") : p.set("view", "scroll");
    location.search = p.toString();
  };

  if (document.fonts && document.fonts.ready) await document.fonts.ready;
  let data;
  try { data = await Ledger.loadData(); }
  catch (e) { document.body.insertAdjacentHTML("afterbegin", `<p class="load-error">${e.message}</p>`); return; }

  await Reveal.initialize({
    hash: true,
    ...stage(),
    margin: 0.02,
    minScale: 0.1,
    maxScale: 4,
    center: false,
    controls: false,
    progress: true,
    slideNumber: "c/t",
    transition: "fade",
    transitionSpeed: "default",
    backgroundTransition: "fade",
    viewDistance: 3,
    pdfSeparateFragments: false,
    pdfMaxPagesPerSlide: 1,
    view: params.get("view") === "scroll" ? "scroll" : null,
    // Reveal would auto-switch narrow screens to scroll view and, on rotation, restore the
    // slides from HTML saved before the charts were drawn (wiping them). Phones stay paged
    // (swipe) on the portrait stage; reading view is opt-in via ?view=scroll.
    scrollActivationWidth: null,
    scrollProgress: true,
    keyboard: { 82: toggleReading },
  });

  Ledger.mount(Reveal, data);

  /* Vertical swipes. Reveal only maps swipe up/down to vertical sub-slides, which this
     deck has none of, so on a phone swiping up did nothing. Swipe up = next step,
     swipe down = previous. Horizontal swipes stay with Reveal. */
  if (!Reveal.isScrollView()) {
    let sx = 0, sy = 0, tracking = false;
    const viewport = document.querySelector(".reveal");
    viewport.addEventListener("touchstart", (e) => {
      tracking = e.touches.length === 1;
      if (tracking) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }
    }, { passive: true });
    viewport.addEventListener("touchend", (e) => {
      if (!tracking) return;
      tracking = false;
      const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
      if (Math.abs(dy) < 40 || Math.abs(dy) <= Math.abs(dx)) return;
      dy < 0 ? Reveal.next() : Reveal.prev();
    }, { passive: true });
  }

  /* Portrait <-> landscape: swap the stage, rebuild charts at the current step. */
  let wasPortrait = isPortrait();
  addEventListener("resize", () => {
    if (isPortrait() === wasPortrait) return;
    wasPortrait = isPortrait();
    root.classList.toggle("is-portrait", wasPortrait);
    Reveal.configure(stage());
    requestAnimationFrame(() => Ledger.relayout && Ledger.relayout());
  });

  /* Reading view: ScrollTrigger owns the scroll-linked effects. */
  if (Reveal.isScrollView && Reveal.isScrollView() && !Ledger.reduced()) {
    gsap.registerPlugin(ScrollTrigger);
    const scroller = document.querySelector(".reveal-viewport") || document.querySelector(".reveal");
    root.classList.add("is-reading");
    // Reveal makes <body> the scrolling element; ScrollTrigger would treat body as the window.
    if (scroller === document.body) {
      ScrollTrigger.scrollerProxy(scroller, {
        scrollTop(v) { if (arguments.length) scroller.scrollTop = v; return scroller.scrollTop; },
        getBoundingClientRect() { return { top: 0, left: 0, width: innerWidth, height: innerHeight }; },
      });
      scroller.addEventListener("scroll", ScrollTrigger.update, { passive: true });
    }
    // Reading rail: the whole story's progress as one hairline.
    const rail = document.querySelector(".reading-rail span");
    const railTo = gsap.quickSetter(rail, "scaleX");
    const onScroll = () => railTo(scroller.scrollTop / Math.max(1, scroller.scrollHeight - scroller.clientHeight));
    scroller.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    // The opener's year drifts slower than the page: depth without decoration.
    document.querySelectorAll(".mega-year").forEach((el) => {
      const page = el.closest(".scroll-page") || el.closest("section");
      gsap.fromTo(el, { yPercent: 0 }, { yPercent: -28, ease: "none",
        scrollTrigger: { trigger: page, scroller, start: "top top", end: "bottom top", scrub: 0.4 } });
    });
    // Kicker rails slide in as each page arrives (scrubbed, so scrolling back reverses them).
    document.querySelectorAll(".kicker-rail__rule").forEach((el) => {
      const page = el.closest(".scroll-page") || el.closest("section");
      gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none",
        scrollTrigger: { trigger: page, scroller, start: "top 85%", end: "top 35%", scrub: true } });
    });
  }
})();
