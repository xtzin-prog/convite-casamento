/* Página especial dos padrinhos */
(() => {
  "use strict";
  const C = window.CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasGSAP = !!(window.gsap && window.ScrollTrigger);
  const intro = $("#intro"), body = document.body;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  /* ---------- poeira dourada ---------- */
  let stopDust = () => {};
  (function dust(canvas, count) {
    if (!canvas || reduce) return;
    const ctx = canvas.getContext("2d"); let w, h, raf, on = true, parts;
    const resize = () => { const d = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const spawn = (i) => ({ x: Math.random() * w, y: i ? Math.random() * h : h + 10, r: Math.random() * 1.6 + .4, s: Math.random() * .35 + .1, d: (Math.random() - .5) * .3, a: Math.random() * .6 + .2, t: Math.random() * 6.28 });
    resize(); parts = Array.from({ length: count }, () => spawn(true)); addEventListener("resize", resize);
    const loop = () => {
      if (!on) return; ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.s; p.x += p.d + Math.sin((p.t += .01)) * .15; if (p.y < -10) Object.assign(p, spawn(false));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(232,210,160,${p.a * (.4 + (.5 + Math.sin(p.t * 3) * .5) * .6)})`; ctx.shadowColor = "rgba(232,210,160,.8)"; ctx.shadowBlur = 6; ctx.fill();
      }
      raf = requestAnimationFrame(loop);
    };
    loop(); stopDust = () => { on = false; cancelAnimationFrame(raf); };
  })($("#dust-intro"), 55);

  /* ---------- música (mesma do site) ---------- */
  let audio = null; const musicBtn = $("#music");
  if (true) {
    audio = new Audio("musica-padrinhos.mp3"); audio.loop = true; audio.volume = .55; musicBtn.hidden = false;
    musicBtn.addEventListener("click", () => {
      if (audio.paused) { audio.play(); musicBtn.classList.remove("is-paused"); } else { audio.pause(); musicBtn.classList.add("is-paused"); }
    });
  }

  /* ---------- toast ---------- */
  const toast = $("#toast"); let tt;
  const showToast = (m) => { toast.textContent = m; toast.classList.add("is-show"); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove("is-show"), 2600); };

  /* ---------- confirmação → WhatsApp ---------- */
  const form = $("#spForm");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = form.nome.value.trim(), field = form.nome.closest(".field");
    if (nome.length < 2) { field.classList.add("is-invalid"); $("#spError").textContent = "Por favor, escreva seu nome."; form.nome.focus(); return; }
    field.classList.remove("is-invalid"); $("#spError").textContent = "";
    const papel = form.papel.value, par = form.par.value.trim(), msg = form.msg.value.trim();
    let text = `Olá, ${C.name1} e ${C.name2}! 💍\nAceito com muita alegria ser ${papel.toLowerCase()} de vocês!\n\n👤 Nome: ${nome}`;
    if (par) text += `\n👥 Vou com: ${par}`;
    if (msg) text += `\n\n💌 Recado: ${msg}`;
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    showToast("Que alegria! Finalize o envio no WhatsApp.");
  });

  /* ---------- sem animação ---------- */
  const finish = () => { intro.classList.add("is-gone"); body.classList.remove("is-locked"); stopDust(); };
  if (!hasGSAP || reduce) {
    $("#openInvite").addEventListener("click", () => { finish(); if (audio) audio.play().catch(() => {}); });
    return;
  }

  /* ---------- com animação ---------- */
  document.documentElement.classList.add("has-gsap");
  gsap.registerPlugin(ScrollTrigger);
  const lenis = new Lenis({ lerp: .09 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  lenis.stop();

  const photoIn = $("#spPhoto .letter__photo-inner");
  gsap.set(photoIn, { clipPath: "inset(100% 0% 0% 0%)" });

  const heroIn = () => {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(photoIn, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.8, ease: "expo.inOut" })
      .fromTo("#spPhoto img", { scale: 1.25 }, { scale: 1, duration: 2.4, ease: "power2.out" }, 0)
      .fromTo(".sp-hero .sp-in", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.3, stagger: .12 }, .5);
  };

  $("#openInvite").addEventListener("click", () => {
    if (intro.dataset.open) return; intro.dataset.open = "1";
    scrollTo(0, 0);
    if (audio) audio.play().catch(() => musicBtn.classList.add("is-paused"));
    gsap.timeline()
      .to(".env-intro__hint, .env-intro__top", { opacity: 0, y: 10, duration: .4 })
      .to("#openInvite", { scale: 1.15, duration: .18 }, 0)
      .to("#openInvite", { scale: 0, opacity: 0, rotate: 40, duration: .45, ease: "back.in(2)" }, .18)
      .to("#envFlap", { rotateX: 180, duration: 1, ease: "power2.inOut" }, .45)
      .set("#envFlap", { zIndex: 1 }, .95)
      .to("#envCard", { yPercent: -58, duration: 1.1, ease: "power3.out" }, 1.15)
      .to(".env__back, .env__front, #envFlap", { yPercent: 55, opacity: 0, duration: 1, ease: "power2.in" }, 2.35)
      .to("#envCard", { yPercent: -20, scale: 1.12, duration: 1, ease: "power2.inOut" }, 2.35)
      .to("#envCard", { opacity: 0, scale: 1.3, filter: "blur(8px)", duration: .7, ease: "power2.in" }, 3.05)
      .to(intro, { opacity: 0, duration: .9, ease: "power2.inOut" }, 3.2)
      .add(heroIn, 3.3)
      .add(() => { finish(); lenis.start(); ScrollTrigger.refresh(); }, 4.1);
  });
  gsap.from(".env", { y: 60, opacity: 0, rotateX: 18, duration: 1.6, ease: "expo.out", delay: .2 });
  gsap.from(".env-intro__top, .env-intro__hint", { opacity: 0, y: 14, duration: 1.2, stagger: .2, delay: .6 });

  // entradas ao rolar
  gsap.utils.toArray(".sp-gift .sp-in, .sp-rsvp .sp-in").forEach((el) => {
    gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1.2, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } });
  });
  gsap.fromTo(".sp-gift__icon", { scale: .4, rotate: -20 }, { scale: 1, rotate: 0, duration: 1.4, ease: "elastic.out(1,.5)", scrollTrigger: { trigger: ".sp-gift", start: "top 75%" } });
})();
