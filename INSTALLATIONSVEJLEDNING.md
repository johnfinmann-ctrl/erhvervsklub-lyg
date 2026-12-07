# LYG Erhvervsklub v9.4.2 — Installationsvejledning

**Dato:** December 2026  
**Version:** 9.4.2  
**Arkitektur:** GitHub Pages PWA + Google Apps Script + Cloudflare Worker + Brevo

---

## Hvad du har brug for

| Konto | Formål | Betaling |
|-------|--------|----------|
| GitHub (johnfinmann-ctrl) | Hosting af PWA | Gratis |
| Google-konto | Apps Script + Google Sheets database | Gratis |
| Cloudflare-konto | Web Push-notifikationer | Gratis |
| Brevo-konto | E-mails til deltagere | Gratis (op til 300/dag) |

---

## Trin 1: Google Sheets opsætning

### 1.1 Opret regneark

1. Gå til [sheets.google.com](https://sheets.google.com) og opret et nyt regneark
2. Kald det `LYG Erhvervsklub`
3. Notér **regneark-ID** fra URL'en:  
   `https://docs.google.com/spreadsheets/d/`**`DIT-SHEET-ID`**`/edit`

### 1.2 Opret de 9 nødvendige faneblade

Opret præcis disse faneblade (stavning og store/små bogstaver er vigtig!):

| Faneblad | Første rækkes kolonner |
|----------|------------------------|
| **Arrangementer** | id, Titel, Type, Dato, Frist, Maks, Sted, Pris, Beskrivelse, Salgstekst, Billede, EksterneLinks, Status, OprettetDato |
| **Tilmeldinger** | ArrId, Email, Navn, Virksomhed, TilmeldtDato, AfmeldToken |
| **Afmeldinger** | ArrId, Email, Navn, Virksomhed, AfmeldtDato, Grund |
| **Venteliste** | ArrId, Email, Navn, Virksomhed, VentelisteDato, PladsNr |
| **Medlemsvirksomheder** | Navn, Url, Opdateret |
| **Pop-up** | Nøgle, Værdi |
| **Informationsbjælke** | Nøgle, Værdi |
| **Indstillinger** | Nøgle, Værdi |
| **Udsendelseshistorik** | Dato, ArrId, Type, Emne, Modtagere, Status |

**Tip:** Du kan give det første faneblad (Sheet1) et nyt navn ved at dobbeltklikke på det.

---

## Trin 2: Google Apps Script

### 2.1 Åbn Apps Script

1. I Google Sheets: **Udvidelser → Apps Script**
2. Slet alt eksisterende kode i `Code.gs`

### 2.2 Indsæt kode

1. Åbn filen `02-Apps Script/Code.gs` fra ZIP-pakken
2. Kopiér al indhold og sæt det ind i `Code.gs` i Apps Script-editoren
3. Klik **Gem** (diskette-ikon)

### 2.3 Sæt Script Properties

1. I Apps Script: **Projekt-indstillinger → Script Properties**
2. Tilføj disse nøgle/værdi-par:

| Nøgle | Hvad du skal sætte |
|-------|-------------------|
| `SHEET_ID` | Dit Google Sheets ID (fra Trin 1.1) |
| `BREVO_API_KEY` | Din Brevo API-nøgle (se Trin 4) |
| `BREVO_SENDER_EMAIL` | F.eks. `noreply@lyg.dk` (verificeret i Brevo) |
| `BREVO_SENDER_NAVN` | F.eks. `LYG Erhvervsklub` |
| `ADMIN_EMAILS` | Komma-separeret: `admin@lyg.dk,din@email.dk` |
| `REQUEST_TOKEN` | Et vilkårligt hemmeligt ord (f.eks. `lyg-secret-2027`) |
| `PUSH_WORKER_URL` | Din Cloudflare Worker URL (fra Trin 3) |
| `PUSH_WORKER_SECRET` | Hemmeligt ord du vælger (samme som i CF Worker) |
| `APP_URL` | `https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/` |
| `TEST_EMAIL` | Din e-mail til testbesked-funktionen |

> ⚠️ **Vigtigt:** Disse nøgler gemmes sikkert i Google og vises aldrig i koden.

### 2.4 Publicér som Web App

1. **Deploy → Administrer deployments → Ny deployment**
2. Vælg type: **Web-app**
3. Indstil:
   - Kør som: **Mig (din Google-konto)**
   - Hvem har adgang: **Alle** *(nødvendigt for at PWA kan kalde API'et)*
4. Klik **Deploy** og **Autoriser** (tilladelse til Sheets og Gmail)
5. Kopiér **Web-app URL** — den ser sådan ud:  
   `https://script.google.com/macros/s/LANG-ID/exec`

> 📝 Notér denne URL — du skal bruge den i Trin 5.

### 2.5 Opsæt daglig trigger (automatiske påmindelser)

1. I Apps Script: **Triggere → Tilføj trigger**
2. Vælg funktion: `sendPaamindelser`
3. Tidspunkt: **Daglig** kl. **07:00–08:00**
4. Klik **Gem**

---

## Trin 3: Cloudflare Worker (Web Push)

### 3.1 Opret Worker

1. Gå til [dash.cloudflare.com](https://dash.cloudflare.com) og log ind
2. **Workers & Pages → Opret → Worker**
3. Navngiv den f.eks. `lyg-push-worker`

### 3.2 Indsæt kode

1. Klik **Rediger kode** (pencil-ikon)
2. Åbn filen `03-CF Worker/push-worker.js` fra ZIP-pakken
3. Kopiér al indhold og erstat indholdet i Cloudflare-editoren
4. Klik **Deploy**

### 3.3 Generér VAPID-nøgler

VAPID-nøgler bruges til at autentificere push-notifikationer.

1. Åbn en terminal eller gå til: [vapidkeys.com](https://vapidkeys.com)
2. Generér et nøglepar og notér:
   - `VAPID_PUBLIC_KEY` (lang base64-streng)
   - `VAPID_PRIVATE_KEY` (lang base64-streng)
   - `VAPID_SUBJECT` (din e-mail: `mailto:admin@lyg.dk`)

### 3.4 Tilføj Worker Secrets

I din Cloudflare Worker: **Indstillinger → Variables → Add variable** (sæt som Secret):

| Variable | Værdi |
|----------|-------|
| `VAPID_PUBLIC_KEY` | Din VAPID public key |
| `VAPID_PRIVATE_KEY` | Din VAPID private key |
| `VAPID_SUBJECT` | `mailto:admin@lyg.dk` |
| `PUSH_SECRET` | Samme hemmeligt ord som `PUSH_WORKER_SECRET` i Apps Script |

5. Kopiér Worker URL (f.eks. `https://lyg-push-worker.dit-subdomain.workers.dev`)

---

## Trin 4: Brevo e-mail

### 4.1 Verificér afsenderdomain

1. Log ind på [brevo.com](https://brevo.com)
2. **Indstillinger → Afsendere og IP'er → Domæner**
3. Tilføj dit domæne (f.eks. `lyg.dk`) og tilføj de viste DNS-poster hos din domæneregistrar

### 4.2 Hent API-nøgle

1. **Indstillinger → API-nøgler → Generér en ny API-nøgle**
2. Kopiér nøglen (den vises kun én gang!) og gem den til Apps Script (Trin 2.3)

> 🔒 **Sikkerhed:** Brevo API-nøglen gemmes KUN i Google Apps Script Properties — aldrig i koden eller GitHub.

---

## Trin 5: Opdatér app.js

Åbn filen `01-Kernefiler/app.js` og find `CONFIG`-blokken øverst:

```javascript
const CONFIG = {
  scriptUrl:    'INDSÆT_APPS_SCRIPT_WEB_APP_URL',  // ← Erstat med URL fra Trin 2.4
  requestToken: 'INDSÆT_REQUEST_TOKEN',              // ← Erstat med REQUEST_TOKEN fra Trin 2.3
  pushWorkerUrl: '',                                  // ← Indsæt CF Worker URL fra Trin 3
  ...
```

Erstat:
- `INDSÆT_APPS_SCRIPT_WEB_APP_URL` → din Web App URL
- `INDSÆT_REQUEST_TOKEN` → dit REQUEST_TOKEN (samme som i Apps Script)
- `pushWorkerUrl: ''` → `pushWorkerUrl: 'https://lyg-push-worker.dit-subdomain.workers.dev'`

---

## Trin 6: Upload til GitHub

### 6.1 Forbered filerne

Filerne fra `01-Kernefiler/` uploades til dit GitHub-repository:  
`https://github.com/johnfinmann-ctrl/erhvervsklub-lyg`

Filer der skal opdateres:
- `index.html`
- `app.js` *(husk at opdatere CONFIG først!)*
- `style.css`
- `service-worker.js`
- `manifest.json`

### 6.2 Upload via GitHub web

1. Gå til dit repository på GitHub
2. Klik på en fil → **Rediger** (pencil) eller **Add file → Upload files**
3. Upload de opdaterede filer
4. Skriv commit-besked: `Opdater til v9.4.2`
5. Klik **Commit changes**

> ⚠️ **Vigtigt:** Når service-worker.js uploades med ny CACHE_VERSION, opdaterer alle installerede PWA-apps automatisk.

---

## Trin 7: Test fuld flow

### 7.1 Grundlæggende test

1. Åbn `https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/`
2. Tjek at forsiden viser arrangementer
3. Tjek at informationsbjælken vises

### 7.2 Admin-login test

1. Klik på låse-ikonet (admin) i top-nav
2. Log ind med Google (`admin@lyg.dk` eller den konto der er i `ADMIN_EMAILS`)
3. Bekræft at admin-panelet åbner uden fejl

### 7.3 Tilmeldings-flow test

1. Som admin: Opret et testrangement med tilmeldingsfrist i fremtiden
2. Åbn en privat browser-fane (inkognito)
3. Tilmeld dig med en test-e-mail
4. Bekræft:
   - ✅ Tilmeldingsbekræftelse vises på skærmen
   - ✅ Bekræftelses-e-mail modtages fra Brevo
   - ✅ E-mailen indeholder et afmeldingslink

### 7.4 Afmeldingslink test

1. Klik afmeldingslinket i bekræftelses-e-mailen
2. Bekræft at siden viser "Du er afmeldt"
3. Som admin: Tjek at afmeldingen er registreret i deltageroversigtens "Afmeldte" fane

### 7.5 Admin push-test

1. Admin-panel → Kommunikation
2. Aktiver push-notifikationer i browseren (klik på knappen i app'ens profil-side)
3. Admin-panel → Kommunikation → "Send testbesked til admin"
4. Bekræft at push-notifikationen modtages

---

## Troubleshooting

### "Apps Script URL ikke konfigureret"
→ Du har glemt at opdatere `CONFIG.scriptUrl` i app.js.

### Admin-login fejler med "Ikke autoriseret"
→ Din Google-konto er ikke i `ADMIN_EMAILS` i Script Properties.

### E-mails sendes ikke
→ Tjek at `BREVO_API_KEY` og `BREVO_SENDER_EMAIL` er korrekt sat i Script Properties.  
→ Bekræft at afsenderdomænet er verificeret i Brevo.

### Push-notifikationer virker ikke
→ Tjek at `PUSH_WORKER_SECRET` er ens i Apps Script og Cloudflare Worker.  
→ Bekræft at VAPID-nøglerne er sat korrekt i Cloudflare Secrets.

### "Serverfejl 403" fra Apps Script
→ Publicér Web App igen og sæt adgang til "Alle".

### Datoformat-fejl
→ Brug format `DD.MM.YYYY` i alle datofelter (f.eks. `01.03.2027`).

---

## Sikkerhedsnotater

- 🔒 Brevo API-nøgle: Kun i Apps Script Properties — aldrig i koden
- 🔒 VAPID private key: Kun i Cloudflare Secrets
- 🔒 REQUEST_TOKEN: Valideres server-side ved hvert kald
- 🔒 Admin-token: Valideres mod Google JWT, 8 timers udløb, in-memory kun
- 🔒 Google Sheets: Aldrig offentligt tilgængeligt (kun via Apps Script)
- 🔒 Afmeldingslinks: Unikke UUID-tokens, server-validerede
- 🔒 LockService: Forhindrer dobbeltregistreringer ved samtidige tilmeldinger

---

## Nøgle-URLer

| Ressource | URL |
|-----------|-----|
| PWA | `https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/` |
| GitHub repo | `https://github.com/johnfinmann-ctrl/erhvervsklub-lyg` |
| Google Sheets | Se dit regneark-ID |
| Apps Script | Se i Google Drive → Apps Script |
| Cloudflare | `https://dash.cloudflare.com` |
| Brevo | `https://app.brevo.com` |

---

*LYG Erhvervsklub v9.4.2 — December 2026*
