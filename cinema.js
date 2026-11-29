/* =========================================================
   Animações cinematográficas — GSAP + ScrollTrigger + Lenis
   ========================================================= */
(() => {
  "use strict";
  const C = window.CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const intro = $("#intro");
  const body = document.body;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- poeira dourada (abertura) ---------- */
  (function dust(canvas, count) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d");
    let w, h, parts = [], raf, on = true;
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const spawn = (init) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 10, r: Math.random() * 1.6 + .4,
      s: Math.random() * .35 + .1, d: (Math.random() - .5) * .3, a: Math.random() * .6 + .2, t: Math.random() * 6.28 });
    resize(); parts = Array.from({ length: count }, () => spawn(true));
    addEventListener("resize", resize);
    const loop = () => {
      if (!on) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.s; p.x += p.d + Math.sin((p.t += .01)) * .15;
        if (p.y < -10) Object.assign(p, spawn(false));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(232,210,160,${p.a * (.4 + (.5 + Math.sin(p.t * 3) * .5) * .6)})`;
        ctx.shadowColor = "rgba(232,210,160,.8)"; ctx.shadowBlur = 6; ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
    window.__stopDust = () => { on = false; cancelAnimationFrame(raf); };
  })($("#dust-intro"), 60);

  /* ---------- música opcional ---------- */
  let audio = null;
  const musicBtn = $("#music");
  if (C.music) {
    audio = new Audio(C.music); audio.loop = true; audio.volume = .55; musicBtn.hidden = false;
    musicBtn.addEventListener("click", () => {
      if (audio.paused) { audio.play(); musicBtn.classList.remove("is-paused"); }
      else { audio.pause(); musicBtn.classList.add("is-paused"); }
    });
  }

  /* ---------- sem GSAP ou com movimento reduzido: versão estática ---------- */
  if (!hasGSAP || reduce) {
    const show = () => {
      intro.classList.add("is-gone"); body.classList.remove("is-locked");
      $$(".reveal").forEach((el) => el.classList.add("is-in"));
      $$(".cine__word, .mask__in").forEach((el) => (el.style.transform = "none"));
      if (window.__stopDust) window.__stopDust();
      if (audio) audio.play().catch(() => {});
    };
    $("#openInvite").addEventListener("click", show);
    if (location.hash && location.hash !== "#inicio") show();
    return;
  }

  document.documentElement.classList.add("has-gsap");
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const mm = gsap.matchMedia();
  const isMobile = () => innerWidth < 900;

  /* ---------- rolagem suave ---------- */
  const lenis = new Lenis({ lerp: .09, smoothWheel: true, wheelMultiplier: .95 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    const el = id.length > 1 && $(id);
    if (!el) return;
    e.preventDefault();
    lenis.scrollTo(el, { duration: 1.6 });
  }));

  /* ---------- cursor ---------- */
  if (matchMedia("(pointer:fine)").matches) {
    const cur = $(".cursor"), dot = $(".cursor__dot"), ring = $(".cursor__ring");
    const dx = gsap.quickTo(dot, "x", { duration: .12 }), dy = gsap.quickTo(dot, "y", { duration: .12 });
    const rx = gsap.quickTo(ring, "x", { duration: .45, ease: "power3" }), ry = gsap.quickTo(ring, "y", { duration: .45, ease: "power3" });
    addEventListener("mousemove", (e) => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); });
    document.addEventListener("mouseover", (e) => cur.classList.toggle("is-hover", !!e.target.closest("a,button,input,textarea,label")));
  }

  /* =========================================================
     ESTADOS INICIAIS
     ========================================================= */
  /* A capa é uma "janela" em arco que muda de tamanho (largura/altura/cantos),
     com a foto fixa no centro da tela. Funciona igual no Safari do iPhone,
     onde animar clip-path arredondado quebra. */
  const stage = $(".cine__stage");
  const W = () => stage.clientWidth, H = () => stage.clientHeight;
  const box = (w, h, top, r) => ({ width: w, height: h, top, borderRadius: `${r}px ${r}px ${Math.min(12, r)}px ${Math.min(12, r)}px` });
  const ARCH = () => isMobile()
    ? box(W() * .66, H() * .54, H() * .52, W() * .33)
    : box(W() * .26, H() * .72, H() * .51, W() * .13);
  const FULL = () => box(W(), H(), H() / 2, 0);
  const DOT = () => box(W() * .04, H() * .05, H() / 2, W() * .02);
  const SHIFT = () => (isMobile() ? -50 : -59); // xPercent da foto (centralizada = -50)

  gsap.set("#cineMedia", DOT());
  gsap.set("#cineImg", { xPercent: -50, yPercent: -50, scale: 1.25 });
  gsap.set(".cine__word", { yPercent: 115 });
  gsap.set("#cineAmp", { scale: .4, opacity: 0, rotate: -15 });
  gsap.set(["#cineMetaL", "#cineMetaR"], { opacity: 0, y: 20 });
  gsap.set(".mask__in", { yPercent: 110 });
  gsap.set(".reveal", { opacity: 0, y: 40, filter: "blur(6px)" });

  /* =========================================================
     ABERTURA
     ========================================================= */
  let heroPlayed = false, heroTl = null;
  const heroIntro = () => {
    if (heroPlayed) return heroTl; heroPlayed = true;
    const tl = (heroTl = gsap.timeline({ defaults: { ease: "expo.out" } }));
    tl.to("#cineMedia", { ...ARCH(), duration: 2.2, ease: "expo.inOut" })
      .to("#cineImg", { scale: 1.12, xPercent: SHIFT(), duration: 2.6, ease: "power2.out" }, 0)
      .to(".cine__word", { yPercent: 0, duration: 1.6, stagger: .18 }, .9)
      .to("#cineAmp", { scale: 1, opacity: 1, rotate: 0, duration: 1.6 }, 1.4)
      .to(["#cineMetaL", "#cineMetaR"], { opacity: 1, y: 0, duration: 1.2, stagger: .1 }, 1.7)
      .to("#cineScroll", { opacity: 1, duration: 1 }, 2.1);
    return tl;
  };

  const finishIntro = () => {
    intro.classList.add("is-gone");
    body.classList.remove("is-locked");
    if (window.__stopDust) window.__stopDust();
    lenis.start();
    ScrollTrigger.refresh();
  };

  const openInvite = () => {
    if (intro.dataset.open) return;
    intro.dataset.open = "1";
    scrollTo(0, 0);
    if (audio) audio.play().catch(() => musicBtn.classList.add("is-paused"));
    const tl = gsap.timeline();
    tl.to(".env-intro__hint, .env-intro__top", { opacity: 0, y: 10, duration: .4 })
      .to("#openInvite", { scale: 1.15, duration: .18, ease: "power1.out" }, 0)
      .to("#openInvite", { scale: 0, opacity: 0, rotate: 40, duration: .45, ease: "back.in(2)" }, .18)
      .to("#envFlap", { rotateX: 180, duration: 1, ease: "power2.inOut" }, .45)
      .set("#envFlap", { zIndex: 1 }, .95)
      .to("#envCard", { yPercent: -58, duration: 1.1, ease: "power3.out" }, 1.15)
      .to(".env__back, .env__front, #envFlap", { yPercent: 55, opacity: 0, duration: 1, ease: "power2.in" }, 2.35)
      .to("#envCard", { yPercent: -20, scale: 1.12, duration: 1, ease: "power2.inOut" }, 2.35)
      .to("#envCard", { opacity: 0, scale: 1.3, filter: "blur(8px)", duration: .7, ease: "power2.in" }, 3.05)
      .to(intro, { opacity: 0, duration: .9, ease: "power2.inOut" }, 3.2)
      .add(heroIntro, 3.35)
      .add(finishIntro, 4.1);
  };
  $("#openInvite").addEventListener("click", openInvite);
  // entrada da abertura
  gsap.from(".env", { y: 60, opacity: 0, rotateX: 18, duration: 1.6, ease: "expo.out", delay: .2 });
  gsap.from(".env-intro__top, .env-intro__hint", { opacity: 0, y: 14, duration: 1.2, stagger: .2, delay: .6 });

  /* =========================================================
     CAPA — presa na tela enquanto a foto cresce
     ========================================================= */
  mm.add({ all: "(min-width: 0px)" }, () => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: ".cine", start: "top top", end: "+=170%", pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true,
        // se a pessoa rolar antes da entrada da capa acabar, a entrada termina na hora
        // (senão ela continuaria animando por cima da rolagem)
        onUpdate: (self) => {
          if (heroTl && heroTl.progress() < 1 && self.progress > 0) {
            heroTl.progress(1);
            self.animation.render(self.animation.time(), false, true);
          }
        },
      },
      defaults: { ease: "none" },
    });
    const fn = (f) => ({ width: () => f().width, height: () => f().height, top: () => f().top, borderRadius: () => f().borderRadius });
    tl.fromTo("#cineMedia", fn(ARCH), { ...fn(FULL), duration: 1, immediateRender: false }, 0)
      .fromTo("#cineImg", { scale: 1.12, xPercent: SHIFT() }, { scale: 1, xPercent: -50, duration: 1, immediateRender: false }, 0)
      .to("#cineL1", { xPercent: -55, opacity: 0, duration: .8 }, 0)
      .to("#cineL2", { xPercent: 55, opacity: 0, duration: .8 }, 0)
      .to("#cineAmpWrap", { scale: 3, duration: .55 }, 0)
      .to("#cineUi", { autoAlpha: 0, duration: .3 }, 0)
      .to("#cineShade", { opacity: 1, duration: .45 }, .6)
      .fromTo("#cineFinal", { opacity: 0, y: 50 }, { opacity: 1, y: 0, duration: .4 }, .8)
      .to({}, { duration: .25 });
  });

  // topbar aparece depois da capa
  ScrollTrigger.create({
    trigger: ".ribbon", start: "top 70%",
    onEnter: () => $("#topbar").classList.add("is-visible"),
    onLeaveBack: () => $("#topbar").classList.remove("is-visible"),
  });
  // barra de progresso
  ScrollTrigger.create({ start: 0, end: "max", onUpdate: (s) => gsap.set("#progress", { scaleX: s.progress }) });

  /* ---------- faixa em movimento ---------- */
  gsap.fromTo("#ribbon1", { xPercent: 0 }, {
    xPercent: -40, ease: "none",
    scrollTrigger: { trigger: ".ribbon", start: "top bottom", end: "bottom top", scrub: .6 },
  });

  /* =========================================================
     CONVITE — palavra por palavra
     ========================================================= */
  const big = $("#letterBig");
  (function splitWords(el) {
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(" "));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = part; frag.appendChild(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
  })(big);
  gsap.fromTo("#letterBig .w", { opacity: .12, y: 8 }, {
    opacity: 1, y: 0, stagger: .08, ease: "none",
    scrollTrigger: { trigger: big, start: "top 82%", end: "bottom 48%", scrub: .5 },
  });
  gsap.from("#dateBlock .date-block__day", {
    scale: .4, opacity: 0, duration: 1.6, ease: "expo.out",
    scrollTrigger: { trigger: "#dateBlock", start: "top 85%" },
  });
  gsap.from("#dateBlock .date-block__side", {
    opacity: 0, x: (i) => (i ? 40 : -40), duration: 1.4, ease: "expo.out", delay: .2,
    scrollTrigger: { trigger: "#dateBlock", start: "top 85%" },
  });

  // fotos em arco: abrem como cortina + paralaxe
  $$(".letter__photo").forEach((fig) => {
    const inner = $(".letter__photo-inner", fig), img = $("img", fig);
    gsap.fromTo(inner, { clipPath: "inset(100% 0% 0% 0%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut",
      scrollTrigger: { trigger: fig, start: "top 80%" },
    });
    gsap.fromTo(img, { yPercent: -12, scale: 1.15 }, {
      yPercent: 0, scale: 1, ease: "none",
      scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  /* =========================================================
     HISTÓRIA — cenas de filme
     ========================================================= */
  const scenes = $$(".scene");
  scenes.forEach((s, i) => {
    if (i) gsap.set(s, { clipPath: "inset(100% 0% 0% 0%)" });
    if (i) gsap.set($$(".scene__text > *", s), { y: 70, opacity: 0 });
  });
  const filmNum = $("#filmNum"), filmBar = $("#filmBar");
  const filmTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: "#filmStage", start: "top top", end: () => "+=" + (scenes.length - 1) * innerHeight * 1.1,
      pin: true, scrub: 1, anticipatePin: 1,
      onUpdate: (st) => {
        const n = Math.min(scenes.length, Math.floor(st.progress * (scenes.length - 1) + .5) + 1);
        filmNum.textContent = String(n).padStart(2, "0");
        gsap.set(filmBar, { scaleX: st.progress });
      },
    },
  });
  filmTl.fromTo($("img", scenes[0]), { scale: 1.15 }, { scale: 1, duration: 1 }, 0);
  for (let i = 1; i < scenes.length; i++) {
    const t = i - 1;
    filmTl
      .to(scenes[i], { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power2.inOut" }, t)
      .fromTo($("img", scenes[i]), { scale: 1.35, yPercent: 8 }, { scale: 1, yPercent: 0, duration: 1.4 }, t)
      .to($("img", scenes[i - 1]), { yPercent: -12, scale: 1.05, duration: 1 }, t)
      .to($$(".scene__text > *", scenes[i - 1]), { y: -50, opacity: 0, stagger: .05, duration: .45 }, t)
      .to($$(".scene__text > *", scenes[i]), { y: 0, opacity: 1, stagger: .08, duration: .5 }, t + .55);
  }
  filmTl.to({}, { duration: .4 });
  // primeira cena entra com o título
  gsap.from($$(".scene__text > *", scenes[0]), {
    y: 60, opacity: 0, stagger: .1, duration: 1.4, ease: "expo.out",
    scrollTrigger: { trigger: "#filmStage", start: "top 60%" },
  });

  /* ---------- títulos com máscara + reveals ---------- */
  $$(".mask").forEach((m) => {
    gsap.to($(".mask__in", m), {
      yPercent: 0, duration: 1.5, ease: "expo.out",
      scrollTrigger: { trigger: m, start: "top 90%" },
    });
  });
  ScrollTrigger.batch(".reveal", {
    start: "top 90%",
    onEnter: (b) => gsap.to(b, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.2, stagger: .12, ease: "power3.out", overwrite: true }),
  });

  /* ---------- contagem ---------- */
  gsap.fromTo("#countBg", { yPercent: -10 }, {
    yPercent: 10, ease: "none",
    scrollTrigger: { trigger: "#contagem", start: "top bottom", end: "bottom top", scrub: true },
  });
  gsap.from(".timer__box", {
    y: 60, opacity: 0, rotateX: -60, duration: 1.3, stagger: .1, ease: "expo.out",
    scrollTrigger: { trigger: "#timer", start: "top 85%" },
  });

  /* ---------- programação ---------- */
  gsap.fromTo(".timeline__line span", { scaleY: 0 }, {
    scaleY: 1, ease: "none",
    scrollTrigger: { trigger: "#timeline", start: "top 72%", end: "bottom 60%", scrub: true },
  });
  $$(".tl").forEach((li) => {
    gsap.from(li, {
      x: -40, opacity: 0, duration: 1.2, ease: "expo.out",
      scrollTrigger: { trigger: li, start: "top 82%", onEnter: () => li.classList.add("is-in") },
    });
  });

  /* ---------- dress code gigante ---------- */
  gsap.fromTo("#dressBig span", { xPercent: 22 }, {
    xPercent: -22, ease: "none",
    scrollTrigger: { trigger: "#traje", start: "top bottom", end: "bottom top", scrub: .6 },
  });

  /* ---------- final ---------- */
  const outroTl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: ".outro", start: "top top", end: "+=130%", pin: true, scrub: 1 },
  });
  outroTl.fromTo("#outroMedia", { clipPath: "circle(14% at 50% 50%)" }, { clipPath: "circle(78% at 50% 50%)", duration: 1 }, 0)
    .fromTo("#outroMedia img", { scale: 1.3 }, { scale: 1, duration: 1 }, 0)
    .fromTo("#outroContent", { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: .4 }, .65)
    .to({}, { duration: .2 });

  /* ---------- atualizações de layout ---------- */
  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  addEventListener("load", refresh);

  // link direto para uma seção (ex.: ...#rsvp) pula a abertura
  if (location.hash && location.hash !== "#inicio" && $(location.hash)) {
    gsap.set(intro, { opacity: 0 });
    heroIntro().progress(1);
    finishIntro();
    requestAnimationFrame(() => lenis.scrollTo(location.hash, { immediate: true }));
  } else {
    scrollTo(0, 0);
  }
})();
