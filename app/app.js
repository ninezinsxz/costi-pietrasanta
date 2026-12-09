import { COSTI, PIATTI, GIORNI, stato, oraRoma } from "../assets/js/costi.js";
import { montaPrenotazione } from "../assets/js/prenota.js";

let lang = "it";
try { if (localStorage.getItem("costi-lang") === "en") lang = "en"; } catch {}

const schermi = {
  stasera: document.getElementById("stasera"),
  prenota: document.getElementById("prenota-s"),
  cucina: document.getElementById("cucina"),
  dove: document.getElementById("dove"),
};

function vai(nome, { storia = true, focus = true } = {}) {
  if (!schermi[nome]) nome = "stasera";
  for (const [k, el] of Object.entries(schermi)) el.hidden = k !== nome;
  document.querySelectorAll(".app-tab button").forEach((b) => {
    if (b.dataset.vai === nome) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
  const titolo = schermi[nome].dataset[lang === "it" ? "nomeIt" : "nomeEn"];
  document.querySelector("[data-titolo]").textContent = titolo;
  document.title = `Costì — ${titolo}`;
  if (storia) history.pushState({ nome }, "", `#${nome}`);
  scrollTo(0, 0);
  if (focus) (schermi[nome].querySelector("h2, .occhiello") || schermi[nome]).focus?.({ preventScroll: true });
}
document.addEventListener("click", (e) => { const b = e.target.closest("[data-vai]"); if (b) vai(b.dataset.vai); });
addEventListener("popstate", () => vai(location.hash.slice(1), { storia: false }));
// titoli focalizzabili per i lettori di schermo al cambio schermo
document.querySelectorAll(".schermo h2, .schermo .occhiello").forEach((h) => h.setAttribute("tabindex", "-1"));

function disegna() {
  for (const ul of document.querySelectorAll("[data-piatti]")) {
    ul.innerHTML = PIATTI.filter((p) => p.gruppo === ul.dataset.piatti)
      .map((p) => `<li><span class="piatto">${p[lang]}</span>${(lang === "it" ? p.nota_it : p.nota_en) ? `<span class="piatto-nota">${lang === "it" ? p.nota_it : p.nota_en}</span>` : ""}</li>`).join("");
  }
  const oggi = oraRoma().giorno;
  document.querySelector("[data-settimana]").innerHTML = [1, 2, 3, 4, 5, 6, 0].map((g) => {
    const o = COSTI.orari[g];
    const nome = GIORNI[lang][g];
    const etichetta = o ? `${nome}, ${o[0]}–${o[1]}` : `${nome}, ${lang === "it" ? "chiuso" : "closed"}`;
    return `<li class="${o ? "" : "chiuso"}"${g === oggi ? ' aria-current="date"' : ""} aria-label="${etichetta}"><b aria-hidden="true">${nome.slice(0, 3)}</b><span aria-hidden="true">${o ? o[0] : "—"}</span></li>`;
  }).join("");
  const s = stato(lang);
  const box = document.querySelector("[data-stato]");
  box.dataset.aperto = s.aperto;
  box.querySelector("[data-stato-testo]").textContent = s.testo;
}

function applicaLingua() {
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll("[data-en]")) {
    if (!el.dataset.it) el.dataset.it = el.textContent;
    el.textContent = lang === "en" ? el.dataset.en : el.dataset.it;
  }
  const b = document.querySelector(".lingua");
  if (!b.dataset.itAria) b.dataset.itAria = b.getAttribute("aria-label");
  b.setAttribute("aria-label", lang === "en" ? b.dataset.enAria : b.dataset.itAria);
  document.querySelector(".settimana").setAttribute("aria-label", lang === "it" ? "Orari della settimana" : "Weekly hours");
  document.querySelector(".app-tab").setAttribute("aria-label", lang === "it" ? "Sezioni dell'app" : "App sections");
  disegna();
}
document.querySelector(".lingua").addEventListener("click", () => {
  lang = lang === "it" ? "en" : "it";
  try { localStorage.setItem("costi-lang", lang); } catch {}
  applicaLingua();
  vai(location.hash.slice(1) || "stasera", { storia: false, focus: false });
});

applicaLingua();
vai(location.hash.slice(1) || "stasera", { storia: false, focus: false });
setInterval(disegna, 60_000);
montaPrenotazione(document.getElementById("prenota"), () => lang);

if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register("../sw.js", { scope: "../" });
