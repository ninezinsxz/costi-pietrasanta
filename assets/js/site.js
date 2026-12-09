import { COSTI, PIATTI, GIORNI, stato, oraRoma } from "./costi.js";
import { montaPrenotazione } from "./prenota.js";

document.documentElement.classList.add("js");
const ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
let lang = "it";
try { if (localStorage.getItem("costi-lang") === "en") lang = "en"; } catch {}

/* ---- contenuti dai dati ---- */
function disegnaPiatti() {
  for (const ul of document.querySelectorAll("[data-piatti]")) {
    ul.innerHTML = PIATTI.filter((p) => p.gruppo === ul.dataset.piatti)
      .map((p) => `<li><span class="piatto">${p[lang]}</span>${(lang === "it" ? p.nota_it : p.nota_en) ? `<span class="piatto-nota">${lang === "it" ? p.nota_it : p.nota_en}</span>` : ""}</li>`)
      .join("");
  }
}

function disegnaOrari() {
  const oggi = oraRoma().giorno;
  const ordine = [1, 2, 3, 4, 5, 6, 0];
  document.querySelector("[data-orari]").innerHTML = ordine.map((g) => {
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
}
document.querySelector(".lingua").addEventListener("click", () => {
  lang = lang === "it" ? "en" : "it";
  try { localStorage.setItem("costi-lang", lang); } catch {}
  applicaLingua();
});
applicaLingua();
setInterval(aggiornaStato, 60_000);

/* ---- barra fissa ---- */
const nav = document.querySelector(".site-nav");
const suScroll = () => { nav.dataset.scrolled = scrollY > 8; };
addEventListener("scroll", suScroll, { passive: true }); suScroll();

/* ---- menu mobile: Esc, chiusura al click, focus ---- */
const toggle = document.querySelector(".nav-toggle");
const lista = document.getElementById("menu-nav");
const mq = matchMedia("(max-width: 820px)");
function impostaMenu(aperto) {
  toggle.setAttribute("aria-expanded", aperto);
  lista.hidden = mq.matches && !aperto;
  if (aperto) lista.querySelector("a").focus();
}
impostaMenu(false);
mq.addEventListener("change", () => impostaMenu(false));
toggle.addEventListener("click", () => impostaMenu(toggle.getAttribute("aria-expanded") !== "true"));
lista.addEventListener("click", (e) => { if (e.target.closest("a") && mq.matches) impostaMenu(false); });
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { impostaMenu(false); toggle.focus(); }
});

/* ---- entrata hero ---- */
document.querySelectorAll(".disegna").forEach((p) => p.setAttribute("pathLength", "1"));
requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector(".hero").classList.add("pronto")));

/* ---- reveal ---- */
const daRivelare = document.querySelectorAll(".sezione-testa, .carta-col, .casa-testo, .casa-pannello, .prenota, .orari-tab, .trenta-testo, .dove > *");
if (!ridotto && "IntersectionObserver" in window) {
  daRivelare.forEach((el, i) => { el.dataset.rivela = ""; el.style.transitionDelay = `${(i % 3) * 70}ms`; });
  const io = new IntersectionObserver((voci) => voci.forEach((v) => { if (v.isIntersecting) { v.target.classList.add("visto"); io.unobserve(v.target); } }), { rootMargin: "0px 0px -10% 0px" });
  daRivelare.forEach((el) => io.observe(el));
}

/* ---- firma: i trenta metri si disegnano con lo scroll ---- */
const maschera = document.querySelector(".percorso-maschera");
const mappa = document.querySelector(".trenta-mappa");
const meta = document.querySelector(".meta");
if (ridotto) { maschera.style.strokeDashoffset = 0; }
else {
  let tick = false;
  const disegna = () => {
    const r = mappa.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .75 + r.height * .3)));
    maschera.style.strokeDashoffset = 1 - p;
    meta.style.transform = `scale(${0.6 + p * 0.4})`;
    tick = false;
  };
  addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(disegna); } }, { passive: true });
  disegna();
}

/* ---- prenotazione ---- */
montaPrenotazione(document.getElementById("prenota"), () => lang);

/* ---- service worker (sito + app offline) ---- */
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("sw.js");
