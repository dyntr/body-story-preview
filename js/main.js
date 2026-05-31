/* Body Story Clinic — interakce */
(function () {
  "use strict";
  const header = document.getElementById("header");
  const hero = document.querySelector(".hero");

  /* ---- Stav headeru: světlý nad herem, plný po scrollu ---- */
  function setHeader() {
    const past = window.scrollY > (hero ? hero.offsetHeight - 90 : 80);
    header.classList.toggle("scrolled", past);
    header.classList.toggle("hero-active", !past);
  }
  setHeader();
  window.addEventListener("scroll", setHeader, { passive: true });

  /* ---- Mobilní navigace ---- */
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("nav");
  function closeNav() {
    nav.classList.remove("open", "in");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    document.body.style.overflow = "";
  }
  toggle.addEventListener("click", function () {
    const open = nav.classList.toggle("open");
    toggle.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.style.overflow = open ? "hidden" : "";
    if (open) requestAnimationFrame(() => nav.classList.add("in"));
    else nav.classList.remove("in");
  });
  nav.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", closeNav)
  );
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) closeNav();
  });

  /* ---- Reveal při scrollu ---- */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  }

  /* ---- Filtr ceníku ---- */
  const tabs = document.querySelectorAll(".price-tab");
  const rows = document.querySelectorAll(".price-row");
  tabs.forEach((tab) =>
    tab.addEventListener("click", function () {
      tabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      const cat = tab.dataset.cat;
      rows.forEach((row) => {
        row.hidden = !(cat === "vse" || row.dataset.cat === cat);
      });
    })
  );

  /* ---- Lightbox galerie ---- */
  const items = Array.from(document.querySelectorAll(".gallery__item"));
  const lb = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  let idx = 0;
  function show(i) {
    idx = (i + items.length) % items.length;
    lbImg.src = items[idx].dataset.full;
    lbImg.alt = items[idx].querySelector("img").alt;
  }
  function openLb(i) {
    show(i);
    lb.classList.add("open");
    lb.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeLb() {
    lb.classList.remove("open");
    lb.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  items.forEach((it, i) => it.addEventListener("click", () => openLb(i)));
  document.getElementById("lbClose").addEventListener("click", closeLb);
  document.getElementById("lbPrev").addEventListener("click", () => show(idx - 1));
  document.getElementById("lbNext").addEventListener("click", () => show(idx + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") show(idx - 1);
    if (e.key === "ArrowRight") show(idx + 1);
  });

  /* ---- Modal (GDPR / Cookies) ---- */
  const modal = document.getElementById("modal");
  const modalClose = document.getElementById("modalClose");
  const modalSections = modal.querySelectorAll("[data-modal-content]");
  function openModal(name) {
    modalSections.forEach((s) => (s.hidden = s.dataset.modalContent !== name));
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  document.querySelectorAll("[data-modal]").forEach((el) =>
    el.addEventListener("click", function (e) {
      e.preventDefault();
      openModal(el.dataset.modal);
    })
  );
  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
  });

  /* ---- Cookie lišta ---- */
  const cookie = document.getElementById("cookie");
  const STORE = "bs_cookie_consent";
  let consent = null;
  try { consent = localStorage.getItem(STORE); } catch (_) {}
  if (!consent) {
    setTimeout(() => cookie.classList.add("show"), 1200);
  }
  function decide(value) {
    try { localStorage.setItem(STORE, value); } catch (_) {}
    cookie.classList.remove("show");
  }
  document.getElementById("cookieAccept").addEventListener("click", () => decide("all"));
  document.getElementById("cookieReject").addEventListener("click", () => decide("necessary"));

  /* ---- Instagram — reálné příspěvky z @bodystoryclinic ----
     Dlaždice odkazují na skutečné příspěvky profilu; náhledy jsou staženy lokálně
     (web/assets/ig/) — fbcdn URL z Instagramu jsou podepsané a hotlink blokují.
     Aktualizace při novém příspěvku: nahradit obrázek + řádek v IG_POSTS
     (postup a varianty živého napojení viz docs/BACKLOG.md). */
  const IG_PROFILE = "https://www.instagram.com/bodystoryclinic";
  const IG_POSTS = [
    {
      img: "assets/ig/ig1.jpg",
      url: "https://www.instagram.com/p/DP4QBaqjOdS/",
      caption: "Nevíte, jakou proceduru zvolit? Nechte to na nás.",
      video: false
    },
    {
      img: "assets/ig/ig2.jpg",
      url: "https://www.instagram.com/p/DE2pOIvN0Cg/",
      caption: "Luxusní korejská kosmetika IDENEL — největší trend v péči o pleť.",
      video: true
    },
    {
      img: "assets/ig/ig3.jpg",
      url: "https://www.instagram.com/p/C583Myotvxp/",
      caption: "Maderoterapie — prokrvení partií, kde nefunguje látková výměna.",
      video: true
    }
  ];
  const igGrid = document.getElementById("igGrid");
  if (igGrid) {
    const igGlyph =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg>';
    const reelGlyph =
      '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M9.5 8.4v7.2l6-3.6-6-3.6z"/></svg>';
    const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    igGrid.innerHTML = IG_POSTS.map((p) =>
      '<a class="ig__item" href="' + (p.url || IG_PROFILE) + '" target="_blank" rel="noopener" aria-label="Otevřít příspěvek na Instagramu">' +
        '<span class="ig__badge">' + (p.video ? reelGlyph : igGlyph) + "</span>" +
        '<img loading="lazy" src="' + p.img + '" alt="' + esc(p.caption) + '" />' +
        '<span class="ig__ov">' + igGlyph + '<span class="ig__cap">' + esc(p.caption) + "</span></span>" +
      "</a>"
    ).join("");
  }

  /* ---- Rok v patičce ---- */
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
