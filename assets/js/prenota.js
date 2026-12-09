// Modulo prenotazione: compone il messaggio e apre WhatsApp. Nessun dato lascia il browser
// finché il cliente non preme "invia" dentro WhatsApp.
import { COSTI, TESTI, aperto, oraRoma, linkWhatsApp, messaggioPrenotazione } from "./costi.js";

export function montaPrenotazione(form, getLang) {
  const data = form.querySelector('[name="data"]');
  const ora = form.querySelector('[name="ora"]');
  const persone = form.querySelector('[name="persone"]');

  // prima data utile = oggi (ora di Roma); se oggi è chiuso o è tardi, prossimo giorno aperto
  const { iso, minuti } = oraRoma();
  data.min = iso;
  let d = new Date(iso + "T12:00:00");
  for (let i = 0; i < 8; i++) {
    const s = d.toISOString().slice(0, 10);
    const tardi = i === 0 && minuti >= 21 * 60 + 30;
    if (aperto(s) && !tardi) { data.value = s; break; }
    d.setDate(d.getDate() + 1);
  }

  ora.innerHTML = COSTI.fasce.map((f) => `<option>${f}</option>`).join("");
  ora.value = "20:00";
  persone.innerHTML = Array.from({ length: COSTI.coperti.max }, (_, i) => `<option>${i + 1}</option>`).join("");
  persone.value = "2";

  const errore = (campo, msg) => {
    const out = form.querySelector(`[data-errore="${campo.name}"]`);
    campo.setAttribute("aria-invalid", msg ? "true" : "false");
    if (out) out.textContent = msg || "";
  };

  data.addEventListener("change", () => valida(data));
  function valida(campo) {
    const t = TESTI[getLang()];
    if (campo.name === "data") {
      if (!campo.value) return errore(campo, t.campoVuoto), false;
      if (campo.value < data.min) return errore(campo, t.dataPassata), false;
      if (!aperto(campo.value)) return errore(campo, t.giornoChiuso), false;
    }
    if (campo.name === "nome" && !campo.value.trim()) return errore(campo, t.campoVuoto), false;
    errore(campo, "");
    return true;
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const nome = form.querySelector('[name="nome"]');
    const ok = [valida(data), valida(nome)];
    if (ok.includes(false)) {
      form.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const testo = messaggioPrenotazione(getLang(), {
      data: data.value,
      ora: ora.value,
      persone: persone.value,
      nome: nome.value.trim().slice(0, 80),
      note: form.querySelector('[name="note"]').value.trim().slice(0, 300),
    });
    window.open(linkWhatsApp(testo), "_blank", "noopener");
  });
}
