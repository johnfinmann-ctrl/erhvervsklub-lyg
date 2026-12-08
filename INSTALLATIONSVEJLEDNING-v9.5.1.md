# LYG Erhvervsklub — Installationsvejledning v9.5.1

**Modtager:** John Finmann  
**Udarbejdet:** December 2026  
**Version:** v9.5.1

---

## Oversigt — hvad er klar, og hvad skal du selv gøre

| Komponent | Status | Hvem |
|---|---|---|
| Hjemmeside (PWA) | ✅ Klar — uploadet til GitHub | Du deployer |
| Google Apps Script (backend) | ✅ Kode klar i mappen `apps-script/` | Du opretter og konfigurerer |
| Google Sheets (database) | ❌ Skal oprettes af dig | Du opretter |
| Brevo e-mailkonto | ❌ Skal oprettes af dig | Gratis konto på brevo.com |
| Cloudflare Worker (push) | ⚠️ Valgfri — kun nødvendig for push-notifikationer | Avanceret — kan udsættes |

---

## Del 1 — Google Sheets (central database)

### Trin 1.1 — Opret et nyt Google Sheets-dokument

1. Gå til [sheets.google.com](https://sheets.google.com)
2. Klik **+ Tomt regneark**
3. Navngiv det: `LYG Erhvervsklub – Database`

### Trin 1.2 — Opret præcis disse 9 ark (faneblade)

Klik **+** nederst i Google Sheets for hvert nyt ark. Fanenavnene skal skrives **præcis** som herunder (store/små bogstaver og specialtegn tæller):

| Ark nr. | Fanenavn (skriv præcist) |
|---|---|
| 1 | `Arrangementer` |
| 2 | `Tilmeldinger` |
| 3 | `Afmeldinger` |
| 4 | `Venteliste` |
| 5 | `Medlemsvirksomheder` |
| 6 | `Pop-up` |
| 7 | `Informationsbjælke` |
| 8 | `Indstillinger` |
| 9 | `Udsendelseshistorik` |

**OBS:** Du behøver ikke tilføje kolonneoverskrifter — Apps Script gør det automatisk første gang du bruger det.

### Trin 1.3 — Kopiér arkets ID

1. Åbn det dokument du lige oprettede
2. URL-adressen ser sådan ud:  
   `https://docs.google.com/spreadsheets/d/`**`1AbCdEfGhIj...`**`/edit`
3. Kopiér den fede del (kun ID'et, ikke `d/` eller `/edit`)
4. Gem det — du skal bruge det i Trin 2.4

---

## Del 2 — Google Apps Script (backend)

### Trin 2.1 — Opret et nyt Apps Script-projekt

1. Gå til [script.google.com](https://script.google.com)
2. Klik **+ Nyt projekt**
3. Navngiv projektet: `LYG Erhvervsklub Backend`

### Trin 2.2 — Indsæt backend-koden

1. Slet al eksisterende tekst i editoren
2. Åbn filen `apps-script/Code.gs` (medfølger i ZIP-pakken)
3. Kopiér al tekst (Ctrl+A, Ctrl+C)
4. Indsæt det i Google Apps Script-editoren (Ctrl+V)
5. Klik **Gem** (disketteikonet eller Ctrl+S)

### Trin 2.3 — Opret Brevo-konto (til e-mails)

1. Gå til [brevo.com](https://brevo.com)
2. Klik **Sign up free** — vælg gratis plan (300 e-mails/dag er nok)
3. Verificer din e-mailadresse
4. Gå til **Settings → API Keys → Generate a new API key**
5. Navngiv nøglen: `LYG Erhvervsklub`
6. Kopiér API-nøglen (den starter med `xkeysib-...`)  
   **OBS: Gem den nu — den vises kun én gang!**

### Trin 2.4 — Konfigurér Script Properties (hemmelige nøgler)

Script Properties er hemmelige indstillinger der aldrig vises offentligt.

1. I Apps Script-editoren: klik **Projektet → Indstillinger** (tandhjulet øverst til venstre)
2. Scroll ned til **Scriptegenskaber**
3. Klik **Tilføj egenskab** og tilføj disse én ad gangen:

| Nøgle | Hvad du skal indsætte | Eksempel |
|---|---|---|
| `SHEET_ID` | Sheets-ID fra Trin 1.3 | `1AbCdEfGhIjKlMnOpQrStUvWxYz` |
| `ADMIN_EMAILS` | Din e-mail(s) der må logge ind som admin | `john@lyg.dk` |
| `BREVO_API_KEY` | Brevo API-nøgle fra Trin 2.3 | `xkeysib-abc123...` |
| `BREVO_SENDER_EMAIL` | Den e-mail Brevo sender fra | `info@lyg.dk` |
| `BREVO_SENDER_NAVN` | Afsendernavn i e-mails | `LYG Erhvervsklub` |
| `APP_URL` | URL til din hjemmeside | `https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/` |
| `PUSH_WORKER_URL` | Cloudflare Worker URL *(kan udsættes)* | *(tom for nu)* |
| `PUSH_WORKER_SECRET` | Cloudflare Worker secret *(kan udsættes)* | *(tom for nu)* |

4. Klik **Gem scriptegenskaber**

**Vigtigt:** `ADMIN_EMAILS` kan indeholde flere e-mails adskilt med komma:  
`john@lyg.dk,sekretariat@lyg.dk`

### Trin 2.5 — Deploy som Web App

1. Klik **Deploy** → **Ny deployment** øverst til højre
2. Klik **Vælg type** → **Web-app**
3. Udfyld:
   - **Beskrivelse:** `LYG Erhvervsklub v9.5.1`
   - **Kør som:** `Mig (john@gmail.com)` ← din Google-konto
   - **Hvem har adgang:** `Alle`
4. Klik **Deploy**
5. Godkend adgangstilladelserne (klik **Gennemse tilladelser** og acceptér)
6. **Kopiér Web App URL** — den ser sådan ud:  
   `https://script.google.com/macros/s/AKfycbxABC.../exec`
7. Gem URL'en — du skal bruge den i Trin 3.1

**OBS:** Hver gang du ændrer koden og re-deployer, skal du vælge **"Administrer deployments"** og oprette en ny version for at ændringerne træder i kraft.

### Trin 2.6 — Test backend

Åbn din Web App URL direkte i browseren:  
`https://script.google.com/macros/s/din_url_her.../exec`

Du bør se:
```json
{"ok":true,"version":"v9.5.1","service":"LYG Erhvervsklub Apps Script"}
```

Hvis du ser dette — er backenden klar! ✅

---

## Del 3 — Forbind appen til backenden

### Trin 3.1 — Opdatér `app.js` med din backend-URL

1. Åbn filen `app.js` i en teksteditor (f.eks. Notepad++ eller VS Code)
2. Find linjen (ca. linje 50):
   ```javascript
   scriptUrl: 'INDSÆT_APPS_SCRIPT_WEB_APP_URL',
   ```
3. Erstat `INDSÆT_APPS_SCRIPT_WEB_APP_URL` med din faktiske URL fra Trin 2.5:
   ```javascript
   scriptUrl: 'https://script.google.com/macros/s/AKfycbx.../exec',
   ```
4. Gem filen

### Trin 3.2 — Upload til GitHub

1. Gå til dit GitHub-repository: `github.com/johnfinmann-ctrl/erhvervsklub-lyg`
2. Upload/erstat disse filer:
   - `app.js` (opdateret med din URL)
   - `index.html`
   - `style.css`
   - `service-worker.js`
3. GitHub Pages publicerer automatisk inden for 2-5 minutter

---

## Del 4 — Tidsstyret trigger (automatiske påmindelser)

Apps Script kan automatisk sende påmindelser kl. 08:00 hver dag.

### Trin 4.1 — Opret daglig trigger

1. I Apps Script-editoren: klik **Triggere** (ur-ikonet i venstre menu)
2. Klik **+ Tilføj trigger** (blå knap nederst til højre)
3. Udfyld:
   - **Vælg funktion:** `sendPaamindelser`
   - **Vælg deployment:** `Head`
   - **Hændelseskilde:** `Tidsbaseret`
   - **Tidsbaseret trigger:** `Dagstimer`
   - **Tidspunkt på dagen:** `08:00–09:00`
4. Klik **Gem**

Triggeren kører nu dagligt og sender automatisk påmindelsesmails til tilmeldte.

---

## Del 5 — Test af den fulde løsning

### Tjekliste

- [ ] Google Sheets: 9 ark oprettet med korrekte navne
- [ ] Apps Script: Code.gs indsat og gemt
- [ ] Script Properties: Alle 6 obligatoriske nøgler udfyldt
- [ ] Web App deployed og URL kopieret
- [ ] `app.js` opdateret med din backend-URL
- [ ] Filer uploaded til GitHub
- [ ] Hjemmeside åbner på mobiltelefon og pc

### Test tilmelding

1. Åbn hjemmesiden og gå til et arrangement
2. Tilmeld dig med en test-e-mailadresse
3. Tjek at:
   - Tilmeldingen vises i Google Sheets under fanebladet `Tilmeldinger`
   - Du modtager en bekræftelsesmail fra Brevo

### Test admin

1. Gå til `https://din-hjemmeside/#/admin`
2. Log ind med Google (den e-mail du satte som `ADMIN_EMAILS`)
3. Du bør se deltagerlisten for alle arrangementer

---

## Del 6 — CSV/Excel-eksport og print

Når du er logget ind som admin:

1. Gå til **Admin → Arrangementer → (vælg arrangement) → Deltagerliste**
2. Klik **Download CSV** — åbner en .csv-fil du kan åbne i Excel
3. Klik **Print deltagerliste** — åbner et printvenligt vindue med alle tilmeldte

CSV-filen indeholder:
- Aktive tilmeldte (sorteret efter tilmeldingsdato)
- Venteliste (sorteret efter plads)
- Afmeldte

**Excel-tip:** Åbn CSV i Excel via Filer → Åbn → Vælg filen. Vælg "UTF-8" som tegnkodning hvis æøå ikke vises korrekt.

---

## Del 7 — GDPR og datasikkerhed

- Google Sheets er **ikke** offentligt tilgængeligt (kun du og Apps Script kan se det)
- Brevo API-nøglen ligger **kun** i Script Properties — aldrig i koden der uploades til GitHub
- Afmeldingslinks er personlige og unikke — de kan ikke gættes
- For at slette en persons data: Admin → GDPR → Slet e-mail → Personoplysninger anonymiseres med `[SLETTET]`
- Eksisterende data i Google Sheets fra 2026 flyttes til arkiv og slettes ikke

---

## Hvad du ikke behøver gøre (det er allerede klaret)

- ✅ Al backend-kode er skrevet (Code.gs, 1491 linjer)
- ✅ Al frontend-kode er klar (PWA med offline-support)
- ✅ E-mailskabeloner (bekræftelse, afmelding, venteliste, påmindelser)
- ✅ Automatisk ventelistehåndtering
- ✅ Dobbeltregistrering forhindres via LockService
- ✅ GDPR-sletning implementeret
- ✅ CSV/Excel-eksport implementeret
- ✅ Print-funktion implementeret
- ✅ LYG Business Compass er 100% fjernet (verificeret)

---

## Support

Problemer? Typiske løsninger:

| Problem | Løsning |
|---|---|
| "Ikke autoriseret" ved admin-login | Tjek at din e-mail er i `ADMIN_EMAILS` i Script Properties |
| Ingen e-mails sendes | Tjek `BREVO_API_KEY` i Script Properties; se Brevo-loggen på brevo.com |
| "Serverfejl" ved tilmelding | Re-deploy Apps Script som ny version (Trin 2.5) |
| Sheets ikke fundet | Tjek `SHEET_ID` og at arknavne er stavet korrekt |
| App viser gammel version | Ryd app-cache: Indstillinger → Ryd cache i appen |

---

*Udarbejdet af Claude Sonnet 4.6 · LYG Erhvervsklub v9.5.1 · December 2026*
