# LYG Erhvervsklub v9.2.0 — Installationsvejledning

## Hvad er nyt i v9.2.0

- **Pop-up**: Automatisk pop-up med næste arrangement, admin-styret, "vis ikke igen"
- **Web Push**: Frivilligt abonnement, offline levering, Cloudflare Worker
- **Admin-modul**: Komplet central administrationsflade (admin.html)
- **Tilmelding**: Antal deltagere, realtids ledige pladser, anti-overbooking
- **Mine arrangementer**: Personlig overblik via e-mail, sikre afmeldingslinks
- **Central database**: Alle tilmeldinger i Google Sheets, tilgængeligt fra alle enheder

---

## Forudsætninger

- GitHub-konto (johnfinmann-ctrl / erhvervsklub-lyg)
- Google-konto til Apps Script og Sheets
- Brevo-konto (gratis plan dækker op til 300 mails/dag)
- Cloudflare-konto (gratis plan til Workers)

---

## TRIN 1 — Google Sheets opsætning

1. Opret et nyt Google Sheets-dokument
2. Opret disse ark med **præcis** disse navne og kolonner:

### Ark: Arrangementer
`id | titel | dato | tid | sted | beskrivelse | maks | tilmeldfrist | status`

### Ark: Tilmeldinger
`id | arrId | navn | virksomhed | email | tlf | antal | kommentar | dato | status | afmeldToken`

### Ark: Nyheder
`id | titel | tekst | dato | aktiv`

### Ark: PushAbonnenter
`endpoint | p256dh | auth | email | dato`

### Ark: EmailHistorik
`id | dato | emne | kanal | modtagere | type`

### Ark: KonfigPopup
`noegle | vaerdi`

3. Kopiér Sheets-dokumentets ID fra URL'en:
   `https://docs.google.com/spreadsheets/d/`**[DIT_SHEET_ID]**`/edit`

---

## TRIN 2 — Google Apps Script

1. Gå til [script.google.com](https://script.google.com)
2. Klik "Nyt projekt"
3. Slet alt indhold og indsæt indholdet fra `apps-script/Code.gs`
4. Klik **Projekt-indstillinger** (tandhjulet) → **Script Properties**
5. Tilføj disse egenskaber:

| Nøgle | Værdi |
|-------|-------|
| `REQUEST_TOKEN` | Vælg en lang tilfældig streng (f.eks. 32+ tegn) |
| `BREVO_API_KEY` | Din Brevo API-nøgle (Brevo → API Keys) |
| `ADMIN_EMAILS` | admin@lyg.dk,kontor@lyg.dk (kommasepareret) |
| `SHEET_ID` | Dit Google Sheets dokument-ID |
| `PUSH_WORKER_URL` | Din Cloudflare Worker URL (sæt efter Trin 3) |
| `PUSH_WORKER_SECRET` | Hemmeligt token (match med CF Worker) |
| `APP_URL` | https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/ |
| `BREVO_SENDER_EMAIL` | info@lyg.dk |
| `BREVO_SENDER_NAVN` | LYG Erhvervsklub |

6. **Deploy**: Klik **Deploy** → **New deployment**
   - Type: **Web App**
   - Kør som: **Mig**
   - Adgang: **Alle**
   - Klik "Deploy" og **kopiér Web App URL**

7. Indsæt Web App URL i `app.js` → `CONFIG.scriptUrl`
8. Indsæt `REQUEST_TOKEN` i `app.js` → `CONFIG.requestToken`

### Automatiske påmindelser (valgfrit)
1. I Apps Script: **Triggere** → **+ Tilføj trigger**
2. Funktion: `sendPaamindelser`
3. Type: Tidsstyret, Dagligt

---

## TRIN 3 — Cloudflare Worker (Web Push)

### Generér VAPID-nøgler
```bash
# Kræver Node.js
npx web-push generate-vapid-keys
```
Gem begge nøgler — de vises kun én gang.

### Opret Worker
1. Gå til [cloudflare.com](https://cloudflare.com) → Log ind
2. **Workers & Pages** → **Create Application** → **Create Worker**
3. Giv den et navn, f.eks. `lyg-push-worker`
4. Klik **Edit Code** og erstat alt med indholdet fra `cloudflare-worker/push-worker.js`
5. Klik **Save and Deploy**

### Sæt Environment Variables
1. Workers → `lyg-push-worker` → **Settings** → **Variables**
2. Tilføj:

| Variabel | Værdi | Krypteret? |
|----------|-------|-----------|
| `VAPID_PRIVATE_KEY` | Din VAPID private key | ✅ Ja |
| `VAPID_PUBLIC_KEY` | Din VAPID public key | Nej |
| `VAPID_SUBJECT` | mailto:info@lyg.dk | Nej |
| `PUSH_SECRET` | Hemmeligt token (match med Apps Script) | ✅ Ja |

3. Kopiér Worker URL (f.eks. `https://lyg-push-worker.sub.workers.dev`)
4. Indsæt i Apps Script Script Properties: `PUSH_WORKER_URL`
5. Indsæt i `app.js` → `CONFIG.pushWorkerUrl` (valgfrit — kun til bruger-UI)

---

## TRIN 4 — Google OAuth til Admin

1. Gå til [console.cloud.google.com](https://console.cloud.google.com)
2. Opret nyt projekt eller brug eksisterende
3. **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
4. Application type: **Web application**
5. Authorized JavaScript origins: `https://johnfinmann-ctrl.github.io`
6. Authorized redirect URIs: `https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/admin.html`
7. Kopiér **Client ID**
8. Indsæt i `admin.html` → `data-client_id="INDSÆT_GOOGLE_OAUTH_CLIENT_ID"`

---

## TRIN 5 — Upload til GitHub

1. Åbn din repository: `github.com/johnfinmann-ctrl/erhvervsklub-lyg`
2. Upload/erstat disse filer (ALDRIG apps-script/ eller cloudflare-worker/ — de er kun til reference):
   - `index.html`
   - `app.js`
   - `style.css`
   - `service-worker.js`
   - `admin.html`
   - `manifest.json` (uændret)
   - `images/` (uændret)
   - `icons/` (uændret)

3. Vent ~1 minut → appen er live på GitHub Pages

---

## TRIN 6 — Test

### Test 1: Tilmelding vises i centralt admin
1. Tilmeld dig til et arrangement på appen (mobil)
2. Åbn admin.html på kontorets computer
3. Log ind med autoriseret Google-konto
4. Verificér at tilmeldingen er synlig øjeblikkeligt

### Test 2: Anti-overbooking
1. Sæt maks = 2 på et arrangement i Google Sheets
2. Tilmeld 2 deltagere (1 person ad gangen)
3. Prøv at tilmelde en tredje — skal lande på venteliste

### Test 3: Pop-up
1. Ryd localStorage (DevTools → Application → Clear Storage)
2. Genindlæs appen
3. Pop-up bør vise næste arrangement efter 3 sekunder

### Test 4: Push (kræver CF Worker)
1. Åbn appen → accept push-notifikationer
2. Gå til admin.html → Kommunikation → Push
3. Send testbesked

---

## Fejlfinding

**Pop-up vises ikke**
- Tjek at `CONFIG.scriptUrl` er sat korrekt i app.js
- Tjek at Apps Script deployment er "Adgang: Alle"
- Åbn browser-konsol og se efter fejl

**Admin-login virker ikke**
- Verificér Google OAuth Client ID er indsat korrekt i admin.html
- Verificér din e-mail er i `ADMIN_EMAILS` i Script Properties
- Tjek browser-konsol for fejlmeddelelser

**Push virker ikke**
- Verificér CF Worker er deployed og URL er korrekt
- Tjek VAPID-nøgler er indsat som Environment Variables
- VAPID_PRIVATE_KEY skal være i PKCS8 / base64url-format

**Brevo-mails sendes ikke**
- Verificér `BREVO_API_KEY` i Script Properties
- Tjek at afsenderadressen er verificeret i Brevo
- Se Apps Script Executions-log for fejldetaljer

---

## Support

Kontakt Nordic Operations for teknisk support.

Versionshistorik: Se `app.js` → kommentarblok øverst.
