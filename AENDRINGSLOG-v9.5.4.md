# LYG Erhvervsklub — Ændringslog v9.5.4 (Readability & Floating App Icon)
Dato: 2026-12-10 · Baseret på v9.5.3 (bevares som rollback)

## 1. Kommende golfarrangementer (EK Golf)
- Nye kompakte kort: mørkegrøn baggrund, hvid titel, lys undertekst, dato i champagneguld, tynd gylden skillelinje mellem dato og arrangement, "Læs mere" med pil. Røde emojis (📍) fjernet. Hele kortet er klikbart (åbner arrangementet i kalenderen). Ingen nedtoning.
- **Årsag til at alle stod som "Fuldt":** koden læste kapacitet fra feltet `maxDeltagere`, men arrangementerne bruger `maks` (og har ingen `tilmeldte`). Resultatet var altid `0 - 0 <= 0` = "Fuldt". Backenden er desuden ikke konfigureret i denne build (`scriptUrl` er sat til INDSÆT…).
- **Ny statuslogik** (kun bekræftede oplysninger):
  - "Fuldt" kun når backend bekræfter kapacitet (maks > 0) og tilmeldte ≥ maks.
  - "Tilmelding åbner senere" når tilmelding ikke er åbnet (`aaben === false`).
  - Kapacitet eller backendstatus ukendt, eller backend-fejl: ingen markering (hverken Fuldt eller ledigt).
  - Bekræftet ledig kapacitet vises som "N ledige".
- **Hentning fra kalenderen:** listen var afkortet til 5 og udelod Esbjerg og EK-Mesterskaberne (type "Mesterskab" matchede ikke golf-filteret). Nu vises alle kommende golf- og mesterskabsarrangementer fra den fælles kalender (i dag 7), sorteret efter dato, aflyste udeladt.
- Rettet i tilmeldingssiden: pladsstatus læste `r.ledige`, backend svarer `ledig`.

## 2. Installér appen (EK Netværk)
- Billede (golfjern og bold) med afrundede hjørner, tynd champagnegylden kant og svævende skygge. Logo, overskrift, undertekster og knap er separate HTML-elementer.
- Lyngbygaard Golfs officielle logo (`lyg-logo-transparent.png`) er bevaret over teksten.
- Tekst: **LYG Erhvervsklub** / Stærke relationer. Nye muligheder. / Dit erhvervsnetværk lige ved hånden. ("GolfStart 2027" findes ikke i appen.)
- Meget diskret svævende animation af billede og skygge (4 px, 8 sek.); slås fra ved "reduceret bevægelse".
- Grøn knap **Installér appen** bruger den eksisterende `installApp()`. Uden browser-prompt foldes vejledning til iPhone, iPad, Android og PC ud under knappen (enhedens egen række fremhæves). Ingen ny pop-up.

## 3. Version og cache
v9.5.4; `CACHE_VERSION = lyg-erhverv-v9.5.4-2` og `?v=9.5.4-2` (så enheder, der evt. har hentet en tidligere v9.5.4, opdateres automatisk). Nyt billede i precache.

## Ændrede filer
index.html · app.js · style.css · service-worker.js · images/golf-installer.jpg (ny) · AENDRINGSLOG-v9.5.4.md

## Filer der skal slettes manuelt
Ingen.

## Bemærk
- Billedet er beskåret fra et skærmbillede (ca. 330 px original, opskaleret). Bolden i fotoet er mærket "ProV1x" — et foto med LYG-logo på bolden er ikke modtaget og er ikke fabrikeret. Send originalfilen, så udskiftes `images/golf-installer.jpg` (samme filnavn).
- Backend er uændret. Pladsstatus vises først, når `CONFIG.scriptUrl` er sat til den rigtige Apps Script-URL.
