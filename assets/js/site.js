import { COSTI, PIATTI, GIORNI, stato, oraRoma } from "./costi.js";
import { montaPrenotazione } from "./prenota.js";

const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
let lang = "it";
try { if (localStorage.getItem("costi-lang") === "en") lang = "en"; } catch {}

/* ---- contenuti dai dati ---- */
function disegnaPiatti() {
  for (const ul of document.querySelectorAll("[data-piatti]")) {
    ul.innerHTML = PIATTI.filter((p) => p.gruppo === ul.dataset.piatti)
      .map((p) => {
        const nota = lang === "it" ? p.nota_it : p.nota_en;
        return `<li><span class="piatto">${p[lang]}</span>${nota ? `<span class="piatto-nota">${nota}</span>` : ""}</li>`;
      }).join("");
  }
}

function disegnaOrari() {
  const oggi = oraRoma().giorno;
  document.querySelector("[data-orari]").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((g) => {
    const o = COSTI.orari[g];
    return `<tr${g === oggi ? ' aria-current="date"' : ""}><th scope="row">${GIORNI[lang][g]}</th><td class="${o ? "" : "chiuso"}">${o ? `${o[0]}–${o[1]}` : lang === "it" ? "Chiuso" : "Closed"}</td></tr>`;
  }).join("");
}

function aggiornaStato() {
  const s = stato(lang);
  const el = document.querySelector("[data-stato]");
  el.dataset.aperto = s.aperto;
  el.querySelector("[data-stato-testo]").textContent = s.testo;
}

/* ---- lingua ---- */
function applicaLingua() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-en]")) {
    if (!el.dataset.it) el.dataset.it = el.textContent;
    el.textContent = lang === "en" ? el.dataset.en : el.dataset.it;
  }
  const b = document.querySelector(".lingua");
  if (!b.dataset.itAria) b.dataset.itAria = b.getAttribute("aria-label");
  b.setAttribute("aria-label", lang === "en" ? b.dataset.enAria : b.dataset.itAria);
  disegnaPiatti(); disegnaOrari(); aggiornaStato();
  misuraGalleria();
}
document.querySelector(".lingua").addEventListener("click", () => {
  lang = lang === "it" ? "en" : "it";
  try { localStorage.setItem("costi-lang", lang); } catch {}
  applicaLingua();
});

/* ---- barra fissa: chiara sopra la foto, vetro dopo ---- */
const nav = document.querySelector(".site-nav");
const hero = document.querySelector(".hero");

/* ---- menu mobile ---- */
const toggle = document.querySelector(".nav-toggle");
const lista = document.getElementById("menu-nav");
const mq = matchMedia("(max-width: 860px)");
function impostaMenu(aperto) {
  toggle.setAttribute("aria-expanded", aperto);
  lista.hidden = mq.matches && !aperto;
  nav.dataset.menu = aperto;
  aggiornaNav();
  if (aperto) lista.querySelector("a").focus();
}
mq.addEventListener("change", () => impostaMenu(false));
toggle.addEventListener("click", () => impostaMenu(toggle.getAttribute("aria-expanded") !== "true"));
lista.addEventListener("click", (e) => { if (e.target.closest("a") && mq.matches) impostaMenu(false); });
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { impostaMenu(false); toggle.focus(); }
});

function aggiornaNav() {
  const sopraFoto = scrollY < hero.offsetHeight - nav.offsetHeight && nav.dataset.menu !== "true";
  nav.dataset.tono = sopraFoto ? "chiaro" : "scuro";
  nav.dataset.scrolled = scrollY > 8;
}

/* ---- galleria orizzontale fissata ---- */
const galleria = document.querySelector("[data-galleria]");
const traccia = galleria.querySelector(".galleria-traccia");
const pinOk = matchMedia("(min-width: 861px) and (prefers-reduced-motion: no-preference)");
let corsa = 0;
function misuraGalleria() {
  if (!pinOk.matches) { galleria.removeAttribute("data-attiva"); traccia.style.transform = ""; return; }
  galleria.setAttribute("data-attiva", "");
  const fissa = galleria.querySelector(".galleria-fissa");
  corsa = Math.max(0, traccia.scrollWidth + traccia.offsetLeft - fissa.clientWidth + parseFloat(getComputedStyle(fissa).paddingRight));
  galleria.style.setProperty("--galleria-h", `${innerHeight + corsa}px`);
}
pinOk.addEventListener("change", misuraGalleria);
addEventListener("resize", misuraGalleria);
addEventListener("load", misuraGalleria);

/* ---- un solo ciclo di scroll per tutti gli effetti ---- */
const maschera = document.querySelector(".percorso-maschera");
const mappa = document.querySelector(".trenta-mappa");
const meta = document.querySelector(".meta");
const parallassi = [
  [hero, hero.querySelector(".hero-foto")],
  [document.querySelector(".intermezzo"), document.querySelector(".intermezzo")],
  [document.querySelector(".casa"), document.querySelector(".casa-arco")],
];
let tick = false;
function suScroll() {
  aggiornaNav();
  if (!ridotto) {
    // percorso dei trenta metri
    const r = mappa.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .7 + r.height * .3)));
    maschera.style.strokeDashoffset = 1 - p;
    meta.style.transform = `scale(${0.6 + p * 0.4})`;
    // parallasse: --p da -1 a 1 mentre l'elemento attraversa lo schermo
    for (const [sez, el] of parallassi) {
      const b = sez.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) continue;
      const v = sez === hero ? Math.min(1, Math.max(0, -b.top / b.height)) : ((innerHeight - b.top) / (innerHeight + b.height)) * 2 - 1;
      el.style.setProperty("--p", v.toFixed(4));
    }
    // galleria
    if (galleria.hasAttribute("data-attiva")) {
      const g = galleria.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, -g.top / (g.height - innerHeight)));
      traccia.style.transform = `translate3d(${-t * corsa}px,0,0)`;
    }
  } else {
    maschera.style.strokeDashoffset = 0;
  }
  tick = false;
}
addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(suScroll); } }, { passive: true });

/* ---- entrata ---- */
document.querySelectorAll(".disegna").forEach((p) => p.setAttribute("pathLength", "1"));
const img = hero.querySelector("img");
const parti = () => requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("pronto")));
if (img.complete) parti(); else { img.addEventListener("load", parti, { once: true }); setTimeout(parti, 1500); }

/* ---- reveal ---- */
const testi = document.querySelectorAll(".trenta-testo, .galleria-testa, .casa-testo, .cantina-testo, .carta-col, .orari-tab, .prenota, .dove > *, .capitolo > .numero, .intermezzo-frase");
const immagini = document.querySelectorAll(".rivela-img");
if (!ridotto && "IntersectionObserver" in window) {
  testi.forEach((el, i) => { el.dataset.rivela = ""; el.style.transitionDelay = `${(i % 3) * 80}ms`; });
  const io = new IntersectionObserver((voci) => voci.forEach((v) => { if (v.isIntersecting) { v.target.classList.add("visto"); io.unobserve(v.target); } }), { rootMargin: "0px 0px -12% 0px" });
  testi.forEach((el) => io.observe(el));
  immagini.forEach((el) => io.observe(el));
} else immagini.forEach((el) => el.classList.add("visto"));

/* ---- cursore e bottoni magnetici (solo mouse) ---- */
if (finePointer && !ridotto) {
  const c = document.querySelector(".cursore");
  const et = c.querySelector(".cursore-et");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; c.classList.add("attivo"); }, { passive: true });
  document.addEventListener("pointerleave", () => c.classList.remove("attivo"));
  (function loop() {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    c.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(loop);
  })();
  document.querySelectorAll("[data-cursore]").forEach((el) => {
    el.addEventListener("pointerenter", () => { et.textContent = el.dataset.cursore; c.classList.add("grande"); });
    el.addEventListener("pointerleave", () => c.classList.remove("grande"));
  });
  document.querySelectorAll(".magnete").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
}

/* ---- avvio ---- */
impostaMenu(false);
applicaLingua();
suScroll();
setInterval(aggiornaStato, 60_000);
montaPrenotazione(document.getElementById("prenota"), () => lang);

/* ---- service worker ---- */
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");
