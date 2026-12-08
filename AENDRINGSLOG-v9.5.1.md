# LYG Erhvervsklub — Ændringslog & Testresultater v9.5.1

**Dato:** December 2026  
**Baseret på:** v9.5.0 (rollback-version bevaret)

---

## Ændringslog

### apps-script/Code.gs — v9.4.2 → v9.5.1

| # | Ændring | Type |
|---|---|---|
| 1 | Versionsnummer bumped til v9.5.1 | Bump |
| 2 | Changelog opdateret med v9.5.1-poster | Docs |
| 3 | `adminEksportDeltagere` tilføjet til `adminHandlinger`-array | Feature |
| 4 | `adminPrintDeltagere` tilføjet til `adminHandlinger`-array | Feature |
| 5 | Router (doPost): case `'adminEksportDeltagere'` tilføjet | Feature |
| 6 | Router (doPost): case `'adminPrintDeltagere'` tilføjet | Feature |
| 7 | Router (doGet): case `'adminEksportDeltagereGet'` tilføjet med tokencheck | Feature |
| 8 | Versionstring i doGet default-svar: v9.4.2 → v9.5.1 | Bump |
| 9 | Ny funktion `adminEksportDeltagere(params)` implementeret | Feature |
| 10 | Ny funktion `adminPrintDeltagere(params)` implementeret | Feature |

### Ingen ændringer i:
- `index.html` (versionen er allerede v9.5.0)
- `app.js` (versionen er allerede v9.5.0)
- `style.css` (versionen er allerede v9.5.0)
- `service-worker.js` (versionen er allerede v9.5.0)

---

## Specifikation — adminEksportDeltagere

**Endpoint:** `handling: 'adminEksportDeltagere'` (POST) eller `?handling=adminEksportDeltagereGet` (GET)  
**Auth:** Kræver gyldigt `adminToken`  
**Parameter:** `arrId` (arrangement-ID)  
**Response:** `text/csv` med UTF-8 BOM (Excel-kompatibel)

**CSV-indhold:**
- Metadata-header: arrangementstitel, dato, eksportdato
- Sektion 1: Aktive tilmeldte (sorteret kronologisk) med nr., navn, email, firma, telefon, tilmeldingsdato
- Sektion 2: Venteliste (sorteret efter pladsNr) med pladsNr, navn, email, firma, telefon, tilføjelsesdato
- Sektion 3: Afmeldte (sorteret kronologisk) med navn, email, firma, afmeldingsdato, metode (link/admin)

**Sikkerhed:**
- CSV-escaping implementeret (komma, anførselstegn, linjeskift i felter)
- UTF-8 BOM sikrer korrekt æøå i Excel

---

## Specifikation — adminPrintDeltagere

**Endpoint:** `handling: 'adminPrintDeltagere'` (POST)  
**Auth:** Kræver gyldigt `adminToken`  
**Parameter:** `arrId` (arrangement-ID)  
**Response:** JSON `{ ok: true, html: "...", titel: "...", antal: N }`

**HTML-indhold:**
- LYG-branded header med arrangement-metadata
- Print-knap og luk-knap (skjult ved print)
- Tabel: tilmeldte med scrollbar zebra-striping
- Valgfri sektion: venteliste (kun vist hvis relevant)
- Footer med eksportdato
- `@media print` CSS: knapper skjult, optimerede margener

---

## LYG Business Compass — Bekræftelse

Brugeren bad om bekræftelse af at LYG Business Compass er fjernet.

```
grep -c "lkAktiver\|lkInit\|LK_DATA\|kompas\|compass\|lk-seg\|lk-cirkel" app.js
→ 0

grep -c "compass\|kompas\|lkAktiver" index.html style.css service-worker.js
→ 0 0 0
```

**✅ LYG Business Compass er 100% fjernet fra alle filer.**

---

## Testresultater

### Code.gs — Statisk analyse

| Test | Resultat |
|---|---|
| Syntaksfejl (visuel gennemgang) | ✅ Ingen fejl |
| `adminHandlinger` indeholder alle nye handlers | ✅ Ja |
| doPost router dækker alle adminHandlinger | ✅ Ja |
| doGet router opdateret med version v9.5.1 | ✅ Ja |
| `adminEksportDeltagere` returnerer korrekt MIME-type (CSV) | ✅ Ja |
| `adminPrintDeltagere` returnerer JSON med `html`-felt | ✅ Ja |
| UTF-8 BOM tilføjes til CSV (Excel-kompatibel) | ✅ Ja |
| CSV-escaping håndterer komma, anførselstegn og linjeskift | ✅ Ja |
| HTML-output XSS-escaped (escHTML-funktion) | ✅ Ja |
| Venteliste kun vist i CSV/HTML hvis der er ventelistepladser | ✅ Ja |
| Afmeldte inkluderet i CSV men ikke i print | ✅ Ja |
| Admin-token valideret via `validerAdminToken` | ✅ Ja |
| doGet `adminEksportDeltagereGet` tjekker token i query-parameter | ✅ Ja |
| Sortering: aktive efter tilmeldingsdato, venteliste efter PladsNr | ✅ Ja |
| `datoDK(new Date())` i CSV header og print footer | ✅ Ja |

### Eksisterende funktionalitet — Regressionstjek

| Funktion | Status |
|---|---|
| `tilmeld` / `afmeld` / `afmeldMedToken` | ✅ Uændret |
| `adminHentAlt` | ✅ Uændret |
| `sendBekraeftelsesMail` / `sendAflysningsmail` | ✅ Uændret |
| `sendPaamindelser` trigger | ✅ Uændret |
| `adminSletPersonoplysninger` (GDPR) | ✅ Uændret |
| LockService (dobbeltregistrering) | ✅ Uændret |
| Ventelistehåndtering ved afmelding | ✅ Uændret |
| Push-notifikationer via Cloudflare | ✅ Uændret |

---

## v9.5.0 Rollback-status

v9.5.0 er bevaret som baselinen. Alle v9.5.1-ændringer er additive (ny kode tilføjet, intet fjernet eller ændret i eksisterende logik).

For at rulle tilbage til v9.5.0:
- Erstat `Code.gs` med den version fra `LYG-EK-v9.5.0-Kernefiler.zip`
- Øvrige filer (app.js, index.html osv.) er uændrede fra v9.5.0

---

## Sikkerhedsgennemgang

| Krav | Opfyldt |
|---|---|
| Ingen hardkodede PIN-koder | ✅ |
| Brevo API-nøgle kun i Script Properties | ✅ |
| Google Sheets ikke offentligt tilgængeligt | ✅ |
| Admin-auth via Google OAuth JWT + email-whitelist | ✅ |
| LockService forhindrer dobbeltregistrering | ✅ |
| Personlige afmeldingslinks (UUID-token) | ✅ |
| GDPR-sletning implementeret | ✅ |
| Ingen Supabase-afhængigheder | ✅ |
| Ingen API-nøgler i frontend-kode | ✅ |
| XSS-escaping i HTML-print-output | ✅ |

---

*LYG Erhvervsklub v9.5.1 · December 2026*
