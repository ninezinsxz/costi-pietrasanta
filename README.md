# Costì — sito + app

Sito e app (PWA installabile) del **Ristorante Costì**, carne & pesce a Pietrasanta.
Statico, senza build: HTML, CSS e JavaScript puro. Pubblicabile su GitHub Pages così com'è.

- `/` — il sito (italiano / inglese)
- `/app/` — l'app: stato di stasera, prenotazione, cucina, come arrivare. Si installa dal browser e funziona offline.

## Concetto

*"A trenta metri dal corso."* Le recensioni lo dicono tutte: Costì è in una piazzetta appena fuori dalla via
principale, tranquilla. Il sito è costruito su quell'idea — il percorso disegnato che si traccia con lo scroll,
le pareti pastello della sala (archi rosa, salvia, celeste) e la tipografia morbida (Fraunces + Figtree),
come un locale fatto a mano da Marco e Alessandra.

Stile della casa: bottoni *glass* e barra fissa in alto, con fallback per `prefers-reduced-transparency`,
browser senza `backdrop-filter` e `prefers-reduced-motion`.

## Movimento

- Apertura con sipario (una volta per visita), foto della piazza in WebGL (`assets/js/luce.js`: aria che vibra, luce calda, onde al passaggio del mouse; senza WebGL resta la foto), lettere del titolo che cambiano peso vicino al mouse, scroll morbido (Lenis, MIT, in `assets/vendor/`), fondo che cambia colore a ogni capitolo, galleria orizzontale fissata, anteprima della foto passando sui piatti della carta.
- **Modo suave**: se il sistema del visitatore chiede meno movimento (Windows con "Effetti di animazione" spenti, iOS/macOS "Riduci movimento"), il sito non sposta nulla: restano luce, colore e dissolvenze. Il bottone con l'onda nella barra in alto accende o spegne le animazioni complete e ricorda la scelta.

## Prenotazioni

Non c'è un server: il modulo compone il messaggio e apre **WhatsApp** (come indicato sulla scheda Google del locale).
Il cliente lo invia, il ristorante conferma. Nessun dato viene salvato da nessuna parte.
Il modulo blocca i giorni di chiusura (mercoledì e domenica) e le date passate, con l'ora di Pietrasanta.

## Dove cambiare i dati

Tutto in un file: [`assets/js/costi.js`](assets/js/costi.js) — orari, telefono, WhatsApp, piatti, fasce orarie.
Sito e app leggono da lì.

## Fonti dei dati

Scheda Google del locale e profilo Instagram [@ristorantecosti](https://www.instagram.com/ristorantecosti/), dicembre 2026:
indirizzo, telefono, orari, fascia di prezzo, servizi (tavoli all'aperto, piatti vegetariani, menu bambini),
piatti citati (tordelli versiliesi, gnudi alla fiesolana, rollè di cappone, insalata di trippa alla fiorentina,
zuppa di mare, cavati al granchio, cantucci fatti in casa), cantina (vini toscani, francesi, Champagne),
la storia di Marco e Alessandra e il voto Google (4,6 · 19 recensioni).

## Da fornire / confermare

1. **Foto vere** del locale, della piazzetta e dei piatti. Oggi il sito usa foto illustrative di Pietrasanta e della cucina toscana da Wikimedia Commons (licenze libere, crediti in `crediti.html`): basta sostituire i file in `assets/foto/` mantenendo gli stessi nomi.
2. **Numero WhatsApp** per le prenotazioni: è stato usato `+39 353 200 5105`, lo stesso del telefono.
3. **Ultimo orario di prenotazione** (oggi il modulo propone 19:30–21:30) e numero massimo di persone (oggi 12).
4. **Carta completa con prezzi**, se volete pubblicarla (oggi: "carta completa e prezzi in sala").
5. **Chiusura stagionale** / ferie: date, per mostrarle nell'app.
6. **Logo** ufficiale, se esiste (oggi: il nome in Fraunces con il punto terracotta).
7. **Dominio** (es. ristorantecosti.it) e il testo completo della vostra presentazione.
8. **Testo dei dati personali** (privacy) se si aggiungono analytics o un modulo con server.

## Sviluppo locale

Serve un server statico qualsiasi (i moduli ES non funzionano da `file://`), per esempio:

```
npx serve .
```
