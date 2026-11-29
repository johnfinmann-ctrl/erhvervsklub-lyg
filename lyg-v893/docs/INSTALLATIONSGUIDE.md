# LYG Erhvervsklub v8.9 — Installationsguide

## Oversigt

LYG Erhvervsklub v8.9 er en komplet PWA (Progressive Web App) til Lyngbygaard Erhvervsklub.
Den består af fire dele:

| Del | Teknologi | Formål |
|-----|-----------|--------|
| Frontend (GitHub Pages) | HTML/CSS/JS | App, design, navigation |
| Backend (Apps Script) | Google Apps Script | Tilmeldinger, e-mail, admin |
| Push-service (Cloudflare) | Cloudflare Worker | Web Push-notifikationer |
| Database | Google Sheets | Tilmeldinger, historik, nyheder |

---

## DEL 1: GitHub Pages (Frontend)

### Forudsætninger
- GitHub-konto
- Repository: `lyngbygaard/erhvervsklub` (eller tilsvarende)
- GitHub Pages aktiveret (Settings → Pages → Branch: main, folder: /)

### Trin
1. Upload alle filer fra `LYG-Erhvervsklub-v8.9-GITHUB.zip` til repository-roden
2. Filer der SKAL være i roden:
   - `index.html`
   - `app.js`
   - `style.css`
   - `service-worker.js`
   - `manifest.json`
   - `404.html`
   - `admin.html`
   - `icons/` (mappe med icon-192.png og icon-512.png)
   - `images/` (mappe med hero-billeder og logo)

3. Åbn `app.js` og opdatér CONFIG-objektet:
```javascript
const CONFIG = {
  scriptUrl: 'https://script.google.com/macros/s/XXXX/exec',  // Apps Script URL
  requestToken: 'DIT_TOKEN',                                   // Vælg selv
  pushWorkerUrl: '',  // Lad stå tom til start — udfyldes efter CF Worker-deploy
  ...
};
```

4. Åbn `admin.html` og opdatér:
```javascript
const SCRIPT_URL    = 'https://script.google.com/macros/s/XXXX/exec';
const REQUEST_TOKEN = 'DIT_TOKEN';
```

5. Find og erstat `INDSÆT_GOOGLE_OAUTH_CLIENT_ID` med dit Google OAuth Client ID:
```html
data-client_id="123456789-abc.apps.googleusercontent.com"
```

---

## DEL 2: Google Apps Script (Backend)

### Forudsætninger
- Google-konto (samme som ejer af Google Sheet)
- Google Sheet oprettet (kopiér ID fra URL)

### Trin
1. Gå til [script.google.com](https://script.google.com)
2. Klik **Nyt projekt**
3. Kopiér indholdet af `Code.gs` ind i editoren
4. Omdøb projektet til "LYG Erhvervsklub v8.9"
5. Klik **Gem**

### Tilknyt Google Sheet
1. I Apps Script: Ressourcer → Avancerede Google-tjenester (eller "Services")
2. Tilknyt Sheets-regnearket via SpreadsheetApp.openById() — eller:
   - Åbn det Google Sheet du vil bruge
   - Gå til Udvidelser → Apps Script (det åbner et nyt script tilknyttet det sheet)
   - Kopiér Code.gs dertil i stedet

### Script Properties (obligatoriske)
Gå til **Project Settings → Script Properties** og tilføj:

| Nøgle | Beskrivelse | Eksempel |
|-------|-------------|---------|
| `BREVO_API_KEY` | Brevo API-nøgle | `xkeysib-abc123...` |
| `BREVO_SENDER_EMAIL` | Afsender-e-mail | `ek@lyg.dk` |
| `BREVO_SENDER_NAME` | Afsender-navn | `LYG Erhvervsklub` |
| `REQUEST_TOKEN` | Samme som i app.js | `mitHemmeligeToken123` |
| `ADMIN_EMAILS` | Admin-e-mails (kommasepareret) | `admin@lyg.dk,golf@lyg.dk` |
| `HMAC_SECRET` | Tilfældig streng (min 32 tegn) | `openssl rand -hex 32` |
| `TEST_EMAIL` | Modtager for test-udsendelser | `test@lyg.dk` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | `123456789-abc.apps.googleusercontent.com` |
| `PUSH_VAPID_PUBLIC` | VAPID public key (fra CF Worker) | `BDXx...` |
| `PUSH_WORKER_URL` | CF Worker URL | `https://lyg-push.sub.workers.dev` |
| `PUSH_WORKER_SECRET` | Delt hemmelighed til CF Worker | `etLangtTilfaeldigtToken` |

### Deploy som Web App
1. Klik **Deploy → Manage Deployments → New Deployment**
2. Type: **Web app**
3. Execute as: **Me** (din Google-konto)
4. Who has access: **Anyone** (kræves for at GitHub Pages kan kalde den)
5. Klik **Deploy**
6. Kopiér Web App URL — bruges i app.js og admin.html

### Opsæt Sheets og daglig trigger
1. Kør funktionen `setupSheets_v89()` én gang (Kør-menuen i Apps Script)
2. Dette opretter alle 14 ark og en daglig trigger kl. 08:00

---

## DEL 3: Cloudflare Worker (Push-service)

### Forudsætninger
- Cloudflare-konto (gratis plan er nok)
- Node.js installeret (til VAPID-nøglegenerering)
- Wrangler CLI: `npm install -g wrangler`

### Generér VAPID-nøgler
```bash
cd LYG-Erhvervsklub-v8.9-CloudflareWorker/
node generer-vapid-noegler.js
```
Gem begge nøgler. Public key → Script Property `PUSH_VAPID_PUBLIC`.

### Deploy Worker
```bash
wrangler login
wrangler deploy
```

### Tilføj Worker Secrets (ALDRIG i kode)
```bash
wrangler secret put VAPID_PRIVATE_KEY
# Indsæt private key

wrangler secret put GAS_SHARED_SECRET
# Indsæt samme token som PUSH_WORKER_SECRET i Apps Script

wrangler secret put VAPID_SUBJECT
# Indsæt: mailto:ek@lyg.dk
```

### Test Worker
```bash
curl https://DIN-WORKER.workers.dev/health
```
Forventer: `{ "ok": true, "version": "v8.9" }`

### Opdatér app.js
Efter deploy: sæt `pushWorkerUrl` i CONFIG til Worker URL.
Push-sektionen vises nu automatisk i appen.

---

## DEL 4: Google OAuth (Admin-login)

### Opret OAuth Client ID
1. Gå til [console.cloud.google.com](https://console.cloud.google.com)
2. APIs & Services → Credentials → Create Credentials → OAuth Client ID
3. Type: **Web application**
4. Authorized JavaScript origins:
   - `https://DINBRUGER.github.io`
   - `http://localhost` (til test)
5. Kopiér Client ID
6. Indsæt i `admin.html` og Apps Script Script Properties

---

## Sikkerhedstjekliste

- [ ] Ingen hardkodede API-nøgler i GitHub-filer
- [ ] BREVO_API_KEY kun i Script Properties
- [ ] VAPID private key kun som Cloudflare Worker Secret
- [ ] Google Sheet IKKE offentligt tilgængeligt
- [ ] ADMIN_EMAILS sat korrekt i Script Properties
- [ ] REQUEST_TOKEN er en stærk, tilfældig streng
- [ ] HMAC_SECRET er mindst 32 tegn

---

## Daglig drift

### Automatiske påmindelser
Kører via trigger i Apps Script dagligt kl. 08:00:
- 7 dage før tilmeldingsfrist → Push til alle abonnenter
- 3 dage før tilmeldingsfrist → Push til alle abonnenter
- 1 dag før tilmeldingsfrist → Push til alle abonnenter
- 1 dag før arrangement → E-mail + Push til TILMELDTE

### Admin-panel
Tilgås via `/admin.html` → Google-login → omdirigeres til app.
Admin-funktioner i app: Kommunikation, Nyheder, Arrangementer.

---

## Fejlfinding

| Problem | Løsning |
|---------|---------|
| "Ugyldig token" | Kontrollér REQUEST_TOKEN i app.js og Script Properties |
| "Brevo API-nøgle mangler" | Tilføj BREVO_API_KEY til Script Properties |
| Push-sektion vises ikke | pushWorkerUrl er tom eller placeholder |
| Admin-login fejler | Kontrollér ADMIN_EMAILS og Google OAuth Client ID |
| Sheets-ark mangler | Kør setupSheets_v89() i Apps Script |

---

## Versionsoversigt

| Version | Dato | Nyt |
|---------|------|-----|
| v8.9 | Nov 2026 | Komplet samlet version: Push, Brevo, Admin-login, 10 arr. 2027 |
| v8.8 | — | Premium design, WCAG AA |
| v8.7 | — | Nyheder, sponsorer, om EK |
| v8.6 | — | Cloudflare Web Push, CF Worker |
