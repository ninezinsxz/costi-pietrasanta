// Dati reali del Ristorante Costì — unica fonte per sito e app.
// Fonte: scheda Google del locale + profilo Instagram @ristorantecosti (dicembre 2026).
// Tutto ciò che è da confermare col cliente è segnato con  // DA CONFERMARE
export const COSTI = {
  nome: "Costì",
  indirizzo: "Vicolo S. Biagio, 28",
  cap: "55045 Pietrasanta (LU)",
  telefono: "+39 353 200 5105",
  telefonoHref: "tel:+393532005105",
  whatsapp: "393532005105", // la scheda Google indica prenotazioni via wa.me — DA CONFERMARE che sia lo stesso numero
  instagram: "https://www.instagram.com/ristorantecosti/",
  maps: "https://www.google.com/maps/search/?api=1&query=Cost%C3%AC%2C%20Vicolo%20S.%20Biagio%2028%2C%2055045%20Pietrasanta%20LU",
  prezzo: "40–60 €",
  google: { voto: "4,6", recensioni: 19, aggiornato: "dic 2026" },
  // 0 = domenica … 6 = sabato. Orari dalla scheda Google.
  orari: {
    0: null,
    1: ["19:30", "22:00"],
    2: ["19:30", "22:00"],
    3: null,
    4: ["19:30", "22:00"],
    5: ["19:30", "22:00"],
    6: ["19:30", "22:00"],
  },
  // Fasce proposte per la prenotazione — ultimo orario DA CONFERMARE
  fasce: ["19:30", "20:00", "20:30", "21:00", "21:30"],
  coperti: { min: 1, max: 12 },
};

export const PIATTI = [
  { gruppo: "terra", it: "Tordelli versiliesi", en: "Tordelli versiliesi", nota_it: "la pasta ripiena della Versilia", nota_en: "Versilia's own filled pasta", foto: "tordelli" },
  { gruppo: "terra", it: "Gnudi alla fiesolana", en: "Gnudi alla fiesolana", nota_it: "ricotta e spinaci, senza sfoglia", nota_en: "ricotta & spinach, no pasta coat" },
  { gruppo: "terra", it: "Rollè di cappone", en: "Rollè di cappone", nota_it: "", nota_en: "" },
  { gruppo: "terra", it: "Insalata di trippa alla fiorentina", en: "Florentine tripe salad", nota_it: "un classico toscano", nota_en: "a Tuscan classic", foto: "trippa" },
  { gruppo: "mare", it: "Zuppa di mare", en: "Zuppa di mare", nota_it: "", nota_en: "", foto: "zuppa" },
  { gruppo: "mare", it: "Cavati al granchio", en: "Cavati with crab", nota_it: "", nota_en: "" },
  { gruppo: "fine", it: "Cantucci fatti in casa", en: "Homemade cantucci", nota_it: "", nota_en: "", foto: "cantucci" },
];

export const GIORNI = {
  it: ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"],
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
};

// Ora corrente a Pietrasanta, indipendente dal fuso del visitatore
export function oraRoma(d = new Date()) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit" })
      .formatToParts(d).map((x) => [x.type, x.value])
  );
  const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[p.weekday];
  return { giorno: wd, minuti: +p.hour * 60 + +p.minute, iso: `${p.year}-${p.month}-${p.day}` };
}

const min = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };

// Stato "stasera": aperto ora / apre alle / chiuso, prossima apertura
export function stato(lang = "it", d = new Date()) {
  const { giorno, minuti } = oraRoma(d);
  const t = TESTI[lang];
  const oggi = COSTI.orari[giorno];
  if (oggi && minuti >= min(oggi[0]) && minuti < min(oggi[1])) return { aperto: true, testo: t.statoAperto(oggi[1]) };
  if (oggi && minuti < min(oggi[0])) return { aperto: false, oggi: true, testo: t.statoStasera(oggi[0]) };
  for (let i = 1; i <= 7; i++) {
    const g = (giorno + i) % 7;
    if (COSTI.orari[g]) return { aperto: false, testo: t.statoProssimo(i === 1 ? t.domani : GIORNI[lang][g].toLowerCase(), COSTI.orari[g][0]) };
  }
  return { aperto: false, testo: "" };
}

export function aperto(dataIso) {
  const g = new Date(dataIso + "T12:00:00").getDay();
  return !!COSTI.orari[g];
}

export function linkWhatsApp(testo) {
  return `https://wa.me/${COSTI.whatsapp}?text=${encodeURIComponent(testo)}`;
}

export function messaggioPrenotazione(lang, { data, ora, persone, nome, note }) {
  const dt = new Date(data + "T12:00:00");
  const giorno = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB", { weekday: "long", day: "numeric", month: "long" }).format(dt);
  return lang === "it"
    ? `Buonasera, vorrei prenotare un tavolo da Costì.\n\n• ${giorno}, ore ${ora}\n• ${persone} ${persone == 1 ? "persona" : "persone"}\n• Nome: ${nome}${note ? `\n• Note: ${note}` : ""}\n\nGrazie!`
    : `Good evening, I'd like to book a table at Costì.\n\n• ${giorno}, ${ora}\n• ${persone} ${persone == 1 ? "guest" : "guests"}\n• Name: ${nome}${note ? `\n• Notes: ${note}` : ""}\n\nThank you!`;
}

export const TESTI = {
  it: {
    statoAperto: (f) => `Aperto ora · cucina fino alle ${f}`,
    statoStasera: (a) => `Stasera dalle ${a}`,
    statoProssimo: (g, a) => `Chiuso oggi · riapre ${g} alle ${a}`,
    domani: "domani",
    chiuso: "Chiuso",
    giornoChiuso: "Quel giorno siamo chiusi — scegli lunedì, martedì, giovedì, venerdì o sabato.",
    dataPassata: "Scegli una data da oggi in poi.",
    campoVuoto: "Manca questo dato.",
  },
  en: {
    statoAperto: (f) => `Open now · kitchen until ${f}`,
    statoStasera: (a) => `Tonight from ${a}`,
    statoProssimo: (g, a) => `Closed today · back ${g} at ${a}`,
    domani: "tomorrow",
    chiuso: "Closed",
    giornoChiuso: "We're closed that day — pick Monday, Tuesday, Thursday, Friday or Saturday.",
    dataPassata: "Pick a date from today onwards.",
    campoVuoto: "This is missing.",
  },
};
