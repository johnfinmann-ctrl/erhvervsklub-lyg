# LYG Erhvervsklub — Ændringslog v9.5.2
**Navigation & Simplification**

**Dato:** 9. december 2026  
**Baseret på:** v9.5.1 (rollback-version bevaret)  
**Leveret af:** Claude Sonnet 4.6

---

## Overblik

v9.5.2 forenkler navigationen, sammenlægger dobbeltindhold og reducerer kontorets fremtidige administration. Ingen backend-ændringer — alle ændringer er i frontend (index.html, app.js, service-worker.js, style.css).

---

## Ændringer pr. fil

### index.html — v9.5.0 → v9.5.2

| Nr | Ændring | Type |
|----|---------|------|
| 1 | Top-nav reduceret fra 7 til 5 punkter: Forside, Kalender, EK Golf, Om EK, Kontakt | Nav |
| 2 | Tilmeld og Nyheder fjernet fra top-nav (kode dormant) | Nav |
| 3 | Bundnav reduceret fra 5 til 5 nye punkter (Oversigt erstattet af Kontakt, Tilmeld af Om EK) | Nav |
| 4 | EK-Golf → EK Golf (konsistent navngivning uden bindestreg i menu) | Nav |
| 5 | Mere-menu (panel) forenklet: kun Lyngbygaard.dk, Installér app og Admin | Nav |
| 6 | Nyheder og Sponsor-links fjernet fra mere-menu | Nav |
| 7 | Script-src bumped: `app.js?v=9.5.0` → `app.js?v=9.5.2` | Bump |
| 8 | Splash-screen version: v9.5.0 → v9.5.2 | Bump |
| 9 | DOMContentLoaded: fjernet mere-knap handler (Oversigt-knap ikke længere i bundnav) | Nav |

### app.js — v9.5.0 → v9.5.2

| Nr | Ændring | Type |
|----|---------|------|
| 1 | Versionsnummer bumped til v9.5.2 | Bump |
| 2 | Changelog v9.5.2 tilføjet øverst | Docs |
| 3 | SIDER-kommentar tilføjet: angiver hvilke sider der er dormant | Docs |
| 4 | Footer versionsnummer: v9.5.0 → v9.5.2 | Bump |
| 5 | `pgGolf()` omstruktureret og udvidet (se detaljer nedenfor) | Feature |
| 6 | `pgGolfKommendeArr()` ny hjælpefunktion: placeholder til asynkron liste | Feature |
| 7 | `hentGolfArrListe()` ny async funktion: henter golfarrangementer fra fælles kalender | Feature |
| 8 | `efterRender()` udvidet: `golfarr`-side kalder `hentGolfArrListe()` | Feature |
| 9 | `pgOm()` omstruktureret: EK-Golf onsdage-sektion fjernet, nyt netværk/fordele-indhold | Refactor |

### service-worker.js — v9.5.0 → v9.5.2

| Nr | Ændring | Type |
|----|---------|------|
| 1 | Header: v9.5.0 → v9.5.2 | Bump |
| 2 | `CACHE_VERSION`: `lyg-erhverv-v9.5.0` → `lyg-erhverv-v9.5.2` | Bump |

### style.css — v9.5.0 → v9.5.2

| Nr | Ændring | Type |
|----|---------|------|
| 1 | `.arr-mini-liste`, `.arr-mini-kort`: ny mini-liste til golfarrangementer | CSS |
| 2 | `.arr-mini-dato`, `.arr-mini-info`, `.arr-mini-sted`: styling til kortindhold | CSS |
| 3 | `.arr-mini-status.ledigt` / `.fuldt`: farvekodede pladsstatus-badges | CSS |
| 4 | `.ingen-arr-tekst`: "Ingen golfarrangementer"-tekst | CSS |
| 5 | `.tekst-link`: knap-som-link til inline-tekst | CSS |
| 6 | `.spinner` + `@keyframes spin`: loading-animation | CSS |

---

## pgGolf v9.5.2 — Fuldt indhold

| Sektion | Status |
|---------|--------|
| EK-Golf onsdage (intro + GolfBox) | ✅ Bevaret og udvidet med info-grid |
| Kommende golfarrangementer (kalender-filter) | ✅ Ny — asynkron, filtrerer type=Golf |
| Golfturneringer | ✅ Ny sektion |
| Golfrejser | ✅ Ny sektion |
| SIM-Golf | ✅ Ny sektion med info-grid |
| Golfrelaterede medlemsfordele | ✅ Ny sektion (4 fordele) |
| Company Day (editorial) | ✅ Bevaret fra v9.5.0 |
| Alle firmaarrangementer (mag-kort-grid) | ✅ Bevaret fra v9.5.0 |
| GolfBox-link (bund) | ✅ Bevaret |

---

## pgOm v9.5.2 — Fuldt indhold

| Sektion | Status |
|---------|--------|
| Erhvervsnetværk (editorial, cirkulært billede) | ✅ Bevaret |
| Erhvervsnetværket — hvad vi er | ✅ Ny sektion |
| Fordele ved erhvervsmedlemskab (4 kort) | ✅ Ny sektion |
| Company Day (kort teaser → link til EK Golf) | ✅ Ny sektion |
| Bliv erhvervsmedlem | ✅ Bevaret |
| Installér PWA | ✅ Bevaret |
| Medlemsvirksomheder (søgning + grid) | ✅ Bevaret |
| **EK-Golf onsdage** | 🔀 Flyttet til pgGolf |

---

## Dormant kode (bevaret, ikke i menu)

| Side | Funktion | Status |
|------|---------|--------|
| Tilmeld | `pgTilmelding()` | ✅ Dormant — kode intakt |
| Nyheder | `pgNyheder()` | ✅ Dormant — kode intakt |
| Sponsor | `pgSponsor()` | ✅ Dormant — kode intakt |

Dormant sider er stadig tilgængelige via `navTil('tilmelding')`, `navTil('nyheder')` og `navTil('sponsor')` fra kode (f.eks. admin).

---

## Sikkerhedsstatus — uændret fra v9.5.1

| Krav | Status |
|------|--------|
| Ingen hardkodede PIN-koder | ✅ Uændret |
| Google-baseret administratoradgang | ✅ Uændret |
| Google Sheets ikke offentligt | ✅ Uændret |
| Brevo API-nøgle serverside | ✅ Uændret |
| LockService til samtidige tilmeldinger | ✅ Uændret |
| Ingen Supabase | ✅ Bekræftet — 0 referencer |
| Ingen API-nøgler i frontend | ✅ Uændret |
| Ingen automatisk publicering | ✅ Uændret |

---

## v9.5.1 Rollback-status

v9.5.1 er bevaret som baselinen. Alle v9.5.2-ændringer er i frontend. For at rulle tilbage:
- Erstat `index.html`, `app.js`, `service-worker.js` og `style.css` med v9.5.1-versionerne fra ZIP
- `Code.gs` (backend) er uændret — ingen rollback nødvendig

---

*LYG Erhvervsklub v9.5.2 · December 2026*  
*Genereret af Claude Sonnet 4.6*
