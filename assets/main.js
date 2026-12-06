(() => {
  const WA_NUMBER = "5581982551190";
  const WA_TEXT = "Olá, Zacky! Vim pelo seu site e quero fazer um orçamento.";
  const IMG = "assets/img";
  const data = window.PORTFOLIO || { thumbs: [], banners: [], perfis: [] };
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Links do WhatsApp ---------- */
  const waHref = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(WA_TEXT)}`;
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = waHref;
    a.target = "_blank";
    a.rel = "noopener";
  });
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Ordem de exibição: intercala jogos para "Todos" ---------- */
  const FEATURED = [
    "thumb-fortnite-jones", "thumb-novos-mapas", "thumbnail-warzone",
    "thumb-forinai-pulgaboy", "thumb-fold", "thumbnail-youtube-live",
    "thumb-fortnite", "thumbnail-lbs-bedfight", "thumbnail-bo6",
    "fortnite-thumbnail-3", "100-stars", "thumb-suetam",
    "thumbnail-lbs-heephclient", "como-baixar-pojav", "level-100",
    "thumb-teste-villager", "thumb-lb-e-gringa", "thumb-bedwars-56",
    "whatsapp-image-2025-01-27-at-15-21-23",
  ];
  const rank = (id) => { const i = FEATURED.indexOf(id); return i === -1 ? 999 : i; };
  const thumbs = [...data.thumbs].sort((a, b) => rank(a.id) - rank(b.id));

  const zoomIcon = '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/></svg>';

  /* ---------- Grade de thumbnails ---------- */
  const grid = document.getElementById("thumbGrid");
  grid.innerHTML = thumbs.map((t, i) => `
    <button class="card reveal" data-index="${i}" data-cat="${t.cat}" style="--d:${(i % 3) * 0.06}s" aria-label="Abrir thumbnail ${t.title}">
      <div class="card__media">
        <img src="${IMG}/thumbs/${t.id}-sm.webp" alt="Thumbnail: ${t.title} (${t.cat})" loading="lazy" decoding="async" width="720" height="405">
        <span class="card__zoom">${zoomIcon}</span>
      </div>
      <div class="card__meta"><span class="card__title">${t.title}</span><span class="card__cat">${t.cat}</span></div>
    </button>`).join("");

  // contagem por filtro
  document.querySelectorAll(".filter").forEach((btn) => {
    const f = btn.dataset.filter;
    btn.querySelector("i").textContent = f === "all" ? thumbs.length : thumbs.filter((t) => t.cat === f).length;
  });

  /* ---------- Banners ---------- */
  const bannerGrid = document.getElementById("bannerGrid");
  const banners = [...data.banners].sort((a, b) => (a.kind === "Twitch") - (b.kind === "Twitch"));
  bannerGrid.innerHTML = banners.map((b, i) => `
    <button class="card reveal ${b.kind === "Twitch" ? "card--wide" : ""}" data-banner="${i}" style="--d:${(i % 2) * 0.08}s" aria-label="Abrir banner ${b.kind}">
      <div class="card__media"><img src="${IMG}/banners/${b.id}.webp" alt="Banner para ${b.kind}" loading="lazy" decoding="async" width="${b.w}" height="${b.h}"><span class="card__zoom">${zoomIcon}</span></div>
      <div class="card__meta"><span class="card__title">Banner ${b.kind}</span><span class="card__cat">${b.w > b.h * 2 ? "1200 × 480" : "2560 × 1440"}</span></div>
    </button>`).join("");

  /* ---------- Avatares ---------- */
  const avatarRow = document.getElementById("avatarRow");
  avatarRow.innerHTML = data.perfis.map((p, i) => `
    <button class="avatar reveal" data-perfil="${i}" style="--d:${i * 0.07}s" aria-label="Abrir foto de perfil">
      <span class="avatar__ring"><img src="${IMG}/perfil/${p.id}.webp" alt="Foto de perfil / logo criada para cliente" loading="lazy" decoding="async"></span>
    </button>`).join("");

  /* ---------- Revelar ao rolar ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Contadores ---------- */
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      countIO.unobserve(e.target);
      const el = e.target, end = +el.dataset.count;
      if (reduceMotion) return;
      const dur = 1400, t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = "0";
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll("[data-count]").forEach((el) => countIO.observe(el));

  /* ---------- Filtros ---------- */
  const cards = [...grid.querySelectorAll(".card")];
  document.querySelector(".filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn || btn.classList.contains("is-active")) return;
    document.querySelectorAll(".filter").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
    });
    const f = btn.dataset.filter;
    let n = 0;
    cards.forEach((c) => {
      const show = f === "all" || c.dataset.cat === f;
      c.classList.remove("is-entering");
      c.classList.toggle("is-hidden", !show);
      if (show) {
        c.classList.add("is-in");
        c.style.setProperty("--d", `${Math.min(n++, 8) * 0.04}s`);
        void c.offsetWidth;
        c.classList.add("is-entering");
      }
    });
  });

  /* ---------- Brilho que segue o mouse ---------- */
  if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest(".card__media, .service");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- Nav ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 20);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = nav.querySelector(".nav__toggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open);
  });
  nav.querySelectorAll(".nav__mobile a").forEach((a) => a.addEventListener("click", () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // link ativo conforme a seção
  const links = [...document.querySelectorAll(".nav__links a")];
  const secIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-current", l.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["trabalhos", "servicos", "sobre", "contato"].forEach((id) => secIO.observe(document.getElementById(id)));

  /* ---------- Lightbox ---------- */
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbCat = document.getElementById("lbCat");
  const viewFull = document.getElementById("viewFull");
  const viewYt = document.getElementById("viewYt");
  const seg = lb.querySelector(".seg");
  let items = [], idx = 0, view = "full", lastFocus = null;

  const DURS = ["12:47", "8:03", "21:15", "15:32", "10:58", "2:41:09"];
  const ytItem = (it, target) => `
    <div class="yt__item ${target ? "is-target" : ""}">
      <div class="yt__thumb"><img src="${it.sm}" alt=""><span>${it.dur}</span></div>
      <div class="yt__row"><span class="yt__av"></span><div>
        <p class="yt__t">${target ? it.title : "Outro vídeo recomendado"}</p>
        <p class="yt__c">${target ? "Seu canal" : "Outro canal"}</p>
      </div></div>
    </div>`;

  function renderYt() {
    const cur = items[idx];
    const others = thumbs.filter((t) => t.id !== cur.id).slice(0, 2)
      .map((t, i) => ({ sm: `${IMG}/thumbs/${t.id}-sm.webp`, title: t.title, dur: DURS[i + 1] }));
    const me = { ...cur, dur: DURS[0] };
    viewYt.innerHTML = `
      <div class="yt">
        <p class="yt__label">Simulação · Página inicial do YouTube</p>
        <div class="yt__grid">${ytItem(others[0])}${ytItem(me, true)}${ytItem(others[1])}</div>
        <div class="yt__phone">
          ${ytItem(me, true)}
          <p class="yt__label">Tamanho aproximado no celular. Uma boa thumb continua legível mesmo pequena assim.</p>
        </div>
      </div>`;
  }

  function setView(v) {
    view = v;
    seg.querySelectorAll(".seg__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.view === v));
    viewFull.classList.toggle("is-active", v === "full");
    viewYt.classList.toggle("is-active", v === "yt");
    if (v === "yt") renderYt();
  }

  function render() {
    const it = items[idx];
    lbImg.src = it.lg;
    lbImg.alt = it.title;
    lbTitle.textContent = it.title;
    lbCat.textContent = it.cat;
    seg.style.display = it.yt ? "" : "none";
    if (!it.yt && view === "yt") setView("full");
    else if (view === "yt") renderYt();
    const many = items.length > 1;
    lb.querySelectorAll(".lightbox__nav").forEach((b) => (b.style.display = many ? "" : "none"));
    // pré-carrega a próxima
    if (many) { const n = new Image(); n.src = items[(idx + 1) % items.length].lg; }
  }

  function open(list, i) {
    items = list; idx = i; lastFocus = document.activeElement;
    setView("full");
    render();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    lb.querySelector("[data-close].icon-btn").focus();
  }
  function close() {
    lb.hidden = true;
    document.body.style.overflow = "";
    lastFocus && lastFocus.focus();
  }
  const step = (d) => { idx = (idx + d + items.length) % items.length; render(); };

  grid.addEventListener("click", (e) => {
    const c = e.target.closest(".card");
    if (!c) return;
    const visible = cards.filter((x) => !x.classList.contains("is-hidden"));
    const list = visible.map((x) => {
      const t = thumbs[+x.dataset.index];
      return { lg: `${IMG}/thumbs/${t.id}-lg.webp`, sm: `${IMG}/thumbs/${t.id}-sm.webp`, title: t.title, cat: `Thumbnail · ${t.cat}`, yt: true, id: t.id };
    });
    open(list, visible.indexOf(c));
  });
  bannerGrid.addEventListener("click", (e) => {
    const c = e.target.closest(".card");
    if (!c) return;
    const list = banners.map((b) => ({ lg: `${IMG}/banners/${b.id}.webp`, title: `Banner ${b.kind}`, cat: "Banner", yt: false }));
    open(list, +c.dataset.banner);
  });
  avatarRow.addEventListener("click", (e) => {
    const c = e.target.closest(".avatar");
    if (!c) return;
    const list = data.perfis.map((p) => ({ lg: `${IMG}/perfil/${p.id}.webp`, title: "Foto de perfil / logo", cat: "Perfil", yt: false }));
    open(list, +c.dataset.perfil);
  });

  lb.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]")) close();
    else if (e.target.closest("[data-prev]")) step(-1);
    else if (e.target.closest("[data-next]")) step(1);
    else if (e.target.closest(".seg__btn")) setView(e.target.closest(".seg__btn").dataset.view);
  });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  // swipe no celular
  let sx = null;
  lb.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    sx = null;
  });
})();
