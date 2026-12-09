import { COSTI, PIATTI, GIORNI, stato, oraRoma } from "./costi.js";
import { montaPrenotazione } from "./prenota.js";
import { accendiLuce } from "./luce.js";

const root = document.documentElement;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
// "pieno" = tutto il movimento; "suave" = solo luce, colore e dissolvenze (default se il sistema chiede meno movimento)
const pieno = () => root.dataset.moto === "pieno";
let lang = "it";
try { if (localStorage.getItem("costi-lang") === "en") lang = "en"; } catch {}

/* ---- contenuti dai dati ---- */
function disegnaPiatti() {
  for (const ul of document.querySelectorAll("[data-piatti]")) {
    ul.innerHTML = PIATTI.filter((p) => p.gruppo === ul.dataset.piatti)
      .map((p) => {
        const nota = lang === "it" ? p.nota_it : p.nota_en;
        return `<li${p.foto ? ` data-foto="${p.foto}"` : ""}><span class="piatto">${p[lang]}${p.foto ? '<span class="piatto-segno" aria-hidden="true"></span>' : ""}</span>${nota ? `<span class="piatto-nota">${nota}</span>` : ""}</li>`;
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

/* ---- testo in lettere e parole (per animarle) ---- */
const titolo = document.querySelector("[data-lettere]");
let lettere = [];
function spezzaTitolo() {
  let i = 0;
  for (const el of titolo.querySelectorAll(".riga > span")) {
    if (el.dataset.spezzato === lang) { i += el.querySelectorAll(".lettera").length; continue; }
    el.dataset.spezzato = lang;
    const testo = el.textContent;
    const vis = testo.split(" ").map((p) => `<span class="parola">${[...p].map((ch) => `<span class="lettera" data-i="${i++}">${ch}</span>`).join("")}</span>`).join(" ");
    el.innerHTML = `<span class="sr">${testo}</span><span aria-hidden="true">${vis}</span>`;
  }
  lettere = [...titolo.querySelectorAll(".lettera")];
  lettere.forEach((l, k) => { l.dataset.i = k; l.style.setProperty("--i", k); });
}
function spezzaParole(h) {
  let i = 0;
  for (const el of h.querySelectorAll("[data-en]")) {
    const parole = el.textContent.split(" ").filter(Boolean);
    el.innerHTML = parole.map((p) => `<span class="parola"><span>${p}</span></span>`).join(" ");
  }
  h.querySelectorAll(".parola > span").forEach((s) => s.style.setProperty("--i", i++));
  h.dataset.parole = "";
}

/* ---- lingua ---- */
const bMoto = document.querySelector(".moto");
function applicaLingua() {
  root.lang = lang;
  for (const el of document.querySelectorAll("[data-en]")) {
    if (el.dataset.spezzato === lang) continue; // titolo già pronto in questa lingua
    if (!el.dataset.it) el.dataset.it = el.textContent;
    const t = lang === "en" ? el.dataset.en : el.dataset.it;
    if (el.textContent !== t) el.textContent = t; // riscrivere testo identico lo farebbe ridisegnare
    if (el.dataset.spezzato) el.dataset.spezzato = "";
  }
  const b = document.querySelector(".lingua");
  if (!b.dataset.itAria) b.dataset.itAria = b.getAttribute("aria-label");
  b.setAttribute("aria-label", lang === "en" ? b.dataset.enAria : b.dataset.itAria);
  if (!bMoto.dataset.itTitle) bMoto.dataset.itTitle = bMoto.title;
  bMoto.title = lang === "en" ? bMoto.dataset.enTitle : bMoto.dataset.itTitle;
  spezzaTitolo();
  document.querySelectorAll(".titolo-grande").forEach(spezzaParole);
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

/* ---- galleria orizzontale fissata (solo modo pieno, schermi grandi) ---- */
const galleria = document.querySelector("[data-galleria]");
const traccia = galleria.querySelector(".galleria-traccia");
const largo = matchMedia("(min-width: 861px)");
let corsa = 0;
function misuraGalleria() {
  if (!largo.matches || !pieno()) { galleria.removeAttribute("data-attiva"); traccia.style.transform = ""; galleria.style.removeProperty("--t"); return; }
  galleria.setAttribute("data-attiva", "");
  const fissa = galleria.querySelector(".galleria-fissa");
  corsa = Math.max(0, traccia.scrollWidth + traccia.offsetLeft - fissa.clientWidth + parseFloat(getComputedStyle(fissa).paddingRight));
  galleria.style.setProperty("--galleria-h", `${innerHeight + corsa}px`);
}
largo.addEventListener("change", misuraGalleria);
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
let tick = false, scrollHero = 0;
function suScroll() {
  aggiornaNav();
  aggiornaTinta();
  if (pieno()) {
    const r = mappa.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .7 + r.height * .3)));
    maschera.style.strokeDashoffset = 1 - p;
    meta.style.transform = `scale(${0.6 + p * 0.4})`;
    for (const [sez, el] of parallassi) {
      const b = sez.getBoundingClientRect();
      if (b.bottom < -200 || b.top > innerHeight + 200) continue;
      const v = sez === hero ? Math.min(1, Math.max(0, -b.top / b.height)) : ((innerHeight - b.top) / (innerHeight + b.height)) * 2 - 1;
      el.style.setProperty("--p", v.toFixed(4));
      if (sez === hero) scrollHero = v;
    }
    if (galleria.hasAttribute("data-attiva")) {
      const g = galleria.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, -g.top / (g.height - innerHeight)));
      traccia.style.transform = `translate3d(${-t * corsa}px,0,0)`;
      galleria.style.setProperty("--t", t.toFixed(4));
    }
  }
  tick = false;
}
addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(suScroll); } }, { passive: true });

/* ---- scroll morbido (Lenis, caricato solo in modo pieno) ---- */
let lenis = null;
async function avviaLenis() {
  if (lenis || !pieno()) return;
  const { default: Lenis } = await import("../vendor/lenis.mjs");
  if (!pieno()) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95 });
  (function raf(t) { if (!lenis) return; lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
}
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || !lenis || a.classList.contains("skip")) return;
  const id = a.getAttribute("href").slice(1);
  const dest = id === "top" ? 0 : document.getElementById(id);
  if (dest === null) return;
  e.preventDefault();
  lenis.scrollTo(dest, { offset: dest === 0 ? 0 : -(nav.offsetHeight + 16), duration: 1.5 });
  history.pushState(null, "", `#${id}`);
});

/* ---- colore del fondo per capitolo ---- */
const tinte = [...document.querySelectorAll("[data-tinta]")];
// vale l'ultimo capitolo colorato che ha passato la metà dello schermo (anche dopo un salto con l'ancora)
function aggiornaTinta() {
  let t = null;
  for (const s of tinte) if (s.getBoundingClientRect().top <= innerHeight / 2) t = s.dataset.tinta;
  if (t) { if (root.dataset.tinta !== t) root.dataset.tinta = t; } else delete root.dataset.tinta;
}

/* ---- sipario + entrata della piazza ---- */
document.querySelectorAll(".disegna").forEach((p) => p.setAttribute("pathLength", "1"));
const img = hero.querySelector("img");
const sipario = document.querySelector(".sipario");
// il sipario solo su schermi grandi col mouse, una volta per visita; sul telefono la piazza si vede subito
const conSipario = !root.classList.contains("sipario-visto") && matchMedia("(min-width: 861px) and (pointer: fine)").matches;
try { sessionStorage.setItem("costi-sipario", "1"); } catch {}
const t0 = performance.now();
function apri() {
  setTimeout(() => {
    if (conSipario) sipario.classList.add("via");
    requestAnimationFrame(() => hero.classList.add("pronto"));
  }, conSipario ? Math.max(0, 900 - (performance.now() - t0)) : 0);
}
// il WebGL parte dopo, quando il browser è libero: non ruba tempo al primo disegno
function accendi() {
  if (!img.complete || !img.naturalWidth) return;
  try { accendiLuce(hero, img, { scroll: () => (pieno() ? scrollHero : 0), moto: pieno, entrata: false }); } catch {}
}
const quandoLibero = (fn) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, 600));
// parte al primo gesto (mouse, tocco, scroll, tastiera): chi guarda soltanto non paga nulla al caricamento
const gesti = ["pointermove", "pointerdown", "touchstart", "wheel", "scroll", "keydown"];
const alPrimoGesto = () => { gesti.forEach((g) => removeEventListener(g, alPrimoGesto)); quandoLibero(accendi); };
gesti.forEach((g) => addEventListener(g, alPrimoGesto, { passive: true }));

/* ---- lettere del titolo che rispondono al mouse ---- */
if (finePointer) {
  let px = -1e4, py = -1e4, attivo = false, centri = [];
  const pesi = new Map();
  const misura = () => { centri = lettere.map((l) => { const r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); };
  hero.addEventListener("pointerenter", () => { misura(); });
  hero.addEventListener("pointermove", (e) => { px = e.clientX; py = e.clientY; if (!attivo) { attivo = true; requestAnimationFrame(passo); } }, { passive: true });
  hero.addEventListener("pointerleave", () => { px = py = -1e4; });
  addEventListener("scroll", () => { centri = []; }, { passive: true });
  function passo() {
    if (!centri.length || centri.length !== lettere.length) misura();
    let fermo = true;
    lettere.forEach((l, k) => {
      const [cx, cy] = centri[k] || [0, 0];
      const d = Math.hypot(px - cx, (py - cy) * 1.3);
      const meta = 330 + 330 * Math.max(0, 1 - d / 260);
      const ora = pesi.get(l) ?? 330;
      const nuovo = ora + (meta - ora) * .14;
      if (Math.abs(nuovo - ora) > .5) fermo = false;
      pesi.set(l, nuovo);
      l.style.setProperty("--w", nuovo.toFixed(1));
    });
    if (fermo && px < -1e3) { attivo = false; return; }
    requestAnimationFrame(passo);
  }
}

/* ---- reveal ---- */
const testi = document.querySelectorAll(".trenta-testo, .galleria-testa, .casa-testo, .cantina-testo, .carta-col, .orari-tab, .prenota, .dove > *, .capitolo > .numero, .intermezzo-frase");
const immagini = document.querySelectorAll(".rivela-img");
const titoli = document.querySelectorAll(".titolo-grande");
if ("IntersectionObserver" in window) {
  testi.forEach((el, i) => { el.dataset.rivela = ""; el.style.transitionDelay = `${(i % 3) * 80}ms`; });
  const io = new IntersectionObserver((voci) => voci.forEach((v) => { if (v.isIntersecting) { v.target.classList.add("visto"); io.unobserve(v.target); } }), { rootMargin: "0px 0px -12% 0px" });
  [...testi, ...immagini, ...titoli].forEach((el) => io.observe(el));
} else [...immagini, ...titoli].forEach((el) => el.classList.add("visto"));

/* ---- cursore, anteprima dei piatti, bottoni magnetici (solo mouse) ---- */
if (finePointer) {
  const c = document.querySelector(".cursore");
  const et = c.querySelector(".cursore-et");
  const ant = document.querySelector(".anteprima");
  const antImg = ant.querySelector("img");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, ax = x, ay = y;
  addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; c.classList.add("attivo"); }, { passive: true });
  document.addEventListener("pointerleave", () => c.classList.remove("attivo"));
  (function loop() {
    cx += (x - cx) * .2; cy += (y - cy) * .2;
    c.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    if (ant.classList.contains("attiva")) {
      const vx = x - ax; ax += vx * .12; ay += (y - ay) * .12;
      const rot = pieno() ? Math.max(-12, Math.min(12, vx * .08)) : 0;
      ant.style.transform = `translate3d(${ax}px,${ay}px,0) rotate(${rot}deg)`;
    }
    requestAnimationFrame(loop);
  })();
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest("[data-cursore]");
    if (el) { et.textContent = el.dataset.cursore; c.classList.add("grande"); }
    const li = e.target.closest(".carta li[data-foto]");
    if (li) {
      antImg.src = `assets/foto/${li.dataset.foto}-800.jpg`;
      if (!ant.classList.contains("attiva")) { ax = x; ay = y; }
      ant.classList.add("attiva");
    }
  });
  document.addEventListener("pointerout", (e) => {
    if (e.target.closest("[data-cursore]") && !e.relatedTarget?.closest?.("[data-cursore]")) c.classList.remove("grande");
    if (e.target.closest(".carta li[data-foto]") && !e.relatedTarget?.closest?.(".carta li[data-foto]")) ant.classList.remove("attiva");
  });
  document.querySelectorAll(".magnete").forEach((b) => {
    b.addEventListener("pointermove", (e) => {
      if (!pieno()) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`;
    });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
}

/* ---- bottone animazioni ---- */
function applicaMoto() {
  bMoto.setAttribute("aria-pressed", pieno());
  if (pieno()) avviaLenis();
  else if (lenis) { lenis.destroy(); lenis = null; }
  if (!pieno()) {
    parallassi.forEach(([, el]) => el.style.removeProperty("--p"));
    maschera.style.strokeDashoffset = 0; meta.style.transform = "";
  }
  misuraGalleria(); suScroll();
}
bMoto.addEventListener("click", () => {
  root.dataset.moto = pieno() ? "suave" : "pieno";
  try { localStorage.setItem("costi-moto", root.dataset.moto); } catch {}
  applicaMoto();
});

/* ---- avvio: lo stato subito, il resto dopo il primo disegno ---- */
aggiornaStato();
lista.hidden = mq.matches;
function avvio() {
  impostaMenu(false);
  applicaLingua();
  applicaMoto();
  setInterval(aggiornaStato, 60_000);
  montaPrenotazione(document.getElementById("prenota"), () => lang);
  apri();
}
requestAnimationFrame(() => setTimeout(avvio, 0));

/* ---- service worker ---- */
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");
