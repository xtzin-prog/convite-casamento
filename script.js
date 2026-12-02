(() => {
  "use strict";
  const C = window.CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Fill content from config ---------- */
  const date = new Date(C.date || "2027-05-15T16:00:00-03:00");
  const months = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
  const weekdays = ["Domingo","Segunda-feira","Terça-feira","Quarta-feira","Quinta-feira","Sexta-feira","Sábado"];
  const tz = { timeZone: "America/Sao_Paulo" };
  const part = (o) => new Intl.DateTimeFormat("pt-BR", { ...tz, ...o }).format(date);
  const dd = part({ day: "2-digit" }), mm = part({ month: "2-digit" }), yyyy = part({ year: "numeric" });
  const hh = part({ hour: "2-digit", hour12: false }), mi = part({ minute: "2-digit" }).padStart(2, "0");
  const monthIdx = Number(mm) - 1;
  const wd = new Date(`${yyyy}-${mm}-${dd}T12:00:00`).getDay();

  const values = {
    name1: C.name1, name2: C.name2, monogram: C.monogram,
    names: `${C.name1} &amp; ${C.name2}`,
    dateShort: `${dd} · ${mm} · ${yyyy}`,
    day: dd, month: months[monthIdx], year: yyyy, weekday: weekdays[wd],
    time: `${hh}:${mi}`, city: C.city, venueName: C.venueName, venueAddress: C.venueAddress,
    rsvpDeadline: C.rsvpDeadline, pixKey: C.pixDisplay || C.pixKey, pixDeadline: C.pixDeadline,
  };
  $$("[data-cfg]").forEach((el) => {
    const v = values[el.dataset.cfg];
    if (v != null && v !== "") el.innerHTML = String(v).replace(/&(?!amp;|lt;|gt;|nbsp;)/g, "&amp;");
  });
  document.title = `${C.name1} & ${C.name2} · Convite de Casamento`;

  // Links
  const ll = `${C.lat},${C.lng}`;
  const q = encodeURIComponent(C.mapsQuery || ll);
  $("#mapsLink").href = C.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${q}`;
  $("#wazeLink").href = `https://waze.com/ul?ll=${ll}&navigate=yes`;
  const mapFrame = $("#mapFrame");
  // load map only when near viewport
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting) { mapFrame.src = `https://www.google.com/maps?q=${q}&z=16&output=embed`; o.disconnect(); }
  }, { rootMargin: "400px" }).observe(mapFrame);

  /* ---------- 7. Countdown ---------- */
  const tEls = { d: $('[data-t="d"]'), h: $('[data-t="h"]'), m: $('[data-t="m"]'), s: $('[data-t="s"]') };
  const set = (el, v) => {
    if (el.textContent === v) return;
    el.textContent = v; el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  };
  const tick = () => {
    let diff = Math.max(0, date - Date.now());
    const d = Math.floor(diff / 864e5); diff -= d * 864e5;
    const h = Math.floor(diff / 36e5); diff -= h * 36e5;
    const m = Math.floor(diff / 6e4); diff -= m * 6e4;
    const s = Math.floor(diff / 1e3);
    set(tEls.d, String(d)); set(tEls.h, String(h).padStart(2, "0"));
    set(tEls.m, String(m).padStart(2, "0")); set(tEls.s, String(s).padStart(2, "0"));
  };
  tick(); setInterval(tick, 1000);

  /* ---------- 8. Add to calendar (.ics) ---------- */
  const fmt = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = new Date(date.getTime() + (C.durationHours || 8) * 36e5);
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Convite//PT-BR", "BEGIN:VEVENT",
    `UID:${fmt(date)}-casamento@convite`, `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(date)}`, `DTEND:${fmt(end)}`,
    `SUMMARY:Casamento ${C.name1} & ${C.name2}`,
    `LOCATION:${(C.venueName + " - " + C.city).replace(/,/g, "\\,")}`,
    `GEO:${C.lat};${C.lng}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Amanhã é o casamento!", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  $("#addCalendar").href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));

  /* ---------- 9. Gallery marquee (duplicate for seamless loop) + lightbox ---------- */
  $$(".marquee__track").forEach((t) => {
    $$(".ph", t).forEach((ph) => { const c = ph.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; t.appendChild(c); });
  });
  const lb = $("#lightbox"), lbImg = $("img", lb);
  const closeLb = () => { lb.classList.remove("is-open"); setTimeout(() => (lb.hidden = true), 400); };
  $$(".ph").forEach((ph) => ph.addEventListener("click", () => {
    lbImg.src = ph.dataset.full; lbImg.alt = $("img", ph).alt;
    lb.hidden = false; requestAnimationFrame(() => lb.classList.add("is-open"));
  }));
  lb.addEventListener("click", closeLb);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

  // Touch: pause marquee while finger is on it
  $$(".marquee").forEach((m) => {
    const t = $(".marquee__track", m);
    m.addEventListener("touchstart", () => (t.style.animationPlayState = "paused"), { passive: true });
    m.addEventListener("touchend", () => (t.style.animationPlayState = ""), { passive: true });
  });

  /* ---------- 10. Toast + PIX copy ---------- */
  const toast = $("#toast");
  let toastT;
  const showToast = (msg) => {
    toast.textContent = msg; toast.classList.add("is-show");
    clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("is-show"), 2600);
  };

  /* ---------- Presente: copiar PIX + enviar comprovante ---------- */
  const pixBtn = $("#pixCopy");
  if (pixBtn) {
    pixBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(C.pixKey); }
      catch {
        const ta = document.createElement("textarea"); ta.value = C.pixKey; document.body.appendChild(ta);
        ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
      }
      $("#pixLabel").textContent = "Chave copiada ✓";
      showToast("Chave PIX copiada. Obrigado pelo carinho!");
      setTimeout(() => ($("#pixLabel").textContent = "Copiar chave"), 3000);
    });
    const recText = `Olá, ${C.name1} e ${C.name2}! 💍\nFiz o PIX de presente para vocês. Segue o comprovante:`;
    $("#pixReceipt").href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(recText)}`;
  }

  /* ---------- 11. RSVP → WhatsApp ---------- */
  const form = $("#rsvpForm"), guestsRow = $("#guestsRow");
  const list = $("#peopleList"), addBtn = $("#addPerson"), meName = $("#meName");
  const MAX = 12;

  // a primeira linha da lista mostra o nome digitado
  form.nome.addEventListener("input", () => {
    meName.textContent = form.nome.value.trim() || "Você";
  });

  const renumber = () => {
    $$(".person", list).forEach((li, i) => ($(".person__n", li).textContent = i + 1));
    addBtn.disabled = $$(".person", list).length >= MAX;
  };
  const addPerson = () => {
    if ($$(".person", list).length >= MAX) return;
    const li = document.createElement("li");
    li.className = "person person--new";
    li.innerHTML = `<span class="person__n"></span>
      <input class="person__name" type="text" placeholder="Nome" aria-label="Nome da pessoa" autocomplete="off">
      <input class="person__rel" type="text" placeholder="O que é sua? Ex.: minha filha" aria-label="Parentesco" autocomplete="off">
      <button type="button" class="person__del" aria-label="Remover pessoa">×</button>`;
    $(".person__del", li).addEventListener("click", () => { list.removeChild(li); renumber(); });
    list.appendChild(li);
    renumber();
    if (window.gsap) gsap.from(li, { opacity: 0, y: 14, duration: .45, ease: "power3.out" });
    $(".person__name", li).focus();
  };
  addBtn.addEventListener("click", addPerson);

  $$('input[name="vai"]').forEach((r) => r.addEventListener("change", () => {
    guestsRow.classList.toggle("is-hidden", form.vai.value === "nao");
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $("#formError");
    const nome = form.nome.value.trim();
    const field = form.nome.closest(".field");
    $$(".person input.is-invalid", list).forEach((i) => i.classList.remove("is-invalid"));
    if (nome.length < 2) {
      field.classList.add("is-invalid"); err.textContent = "Por favor, escreva seu nome.";
      form.nome.focus(); return;
    }
    field.classList.remove("is-invalid");
    const vai = form.vai.value === "sim";
    const people = [{ name: nome, rel: "eu" }];
    if (vai) {
      for (const li of $$(".person--new", list)) {
        const n = $(".person__name", li).value.trim(), r = $(".person__rel", li).value.trim();
        if (!n && !r) continue; // linha vazia: ignora
        if (n.length < 2) {
          $(".person__name", li).classList.add("is-invalid"); $(".person__name", li).focus();
          err.textContent = "Escreva o nome de todas as pessoas (ou remova a linha com ×)."; return;
        }
        people.push({ name: n, rel: r });
      }
    }
    err.textContent = "";
    const msg = form.msg.value.trim();
    const lines = people.map((p, i) => `${i + 1}. ${p.name}${p.rel ? ` (${p.rel})` : ""}`).join("\n");
    let text = vai
      ? `Olá, ${C.name1} e ${C.name2}! 💍\nConfirmo presença no casamento.\n\n👥 Vamos em ${people.length} ${people.length === 1 ? "pessoa" : "pessoas"}:\n${lines}`
      : `Olá, ${C.name1} e ${C.name2}!\nInfelizmente não poderei comparecer ao casamento. 💚\n\n👤 Nome: ${nome}`;
    if (msg) text += `\n\n💌 Recado: ${msg}`;
    window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`, "_blank");
    showToast(vai ? "Que alegria! Finalize o envio no WhatsApp." : "Obrigado por avisar! Finalize no WhatsApp.");
  });
})();
