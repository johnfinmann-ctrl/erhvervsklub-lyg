# LYG Erhvervsklub v8.9.1 — Teknisk Dokumentation

## Arkitektur

```
GitHub Pages (Frontend PWA)
        │
        │ HTTPS POST/GET (CORS)
        ▼
Google Apps Script Web App
        │
        ├── Google Sheets (database)
        │   └── 14 ark: Tilmeldinger, Arrangementer, PushAbonnementer...
        │
        ├── Brevo REST API (e-mail)
        │   └── Transaktions-e-mails med HTML-skabelon
        │
        └── Cloudflare Worker (push)
                │ Bearer-auth (GAS_SHARED_SECRET)
                ▼
            Web Push API
            (VAPID ES256 + AES-128-GCM)
```

---

## Frontend (PWA)

### Filer
| Fil | Formål |
|-----|--------|
| `index.html` | App-skal, navigation, overlays |
| `app.js` | Al applogik, routing, API-kald |
| `style.css` | Premium design, CSS-tokens, animationer |
| `service-worker.js` | Caching, push-modtagelse, offline |
| `manifest.json` | PWA-metadata, ikoner |
| `404.html` | Standalone fejlside |
| `admin.html` | Google GSI login til admin |

### CSS-tokens
```css
--p:  #0d2b1a   /* Primær mørkegrøn */
--p2: #163d25
--p3: #1e5230
--g:  #b8973a   /* Guld */
--g2: #d4b05a
--cr: #f5f0e6   /* Creme baggrund */
--txt:#1a2e1f   /* Tekst (WCAG AA) */
```

### Navigation
**Mobil/tablet (< 1024px)**: Bundnavigation med 5 items
```
Forside → Kalender → Tilmeld → EK-Golf → Oversigt
```
Oversigt åbner slide-up overlay-menu (ikke en side).

**PC (≥ 1024px)**: Topnavigation med 7 links — bundnavigation skjules
```
Forside → Kalender → Tilmeld → EK-Golf → Om EK → Nyheder → Kontakt
```
Active state synkroniseres i både top-nav og bottom-nav via `navTil()`.

### Arrangementer 2027
10 officielle arrangementer verificeret fra lyg.dk/erhverv/, hardkodet i `ARR_2027` i app.js.
Alle tider, priser, deltagergrænser og frister er `null`/"Information følger" medmindre officielt bekræftet:
- e27-01: SIM-Golf (2027-02-03)
- e27-02: SIM-Golf (2027-03-03)
- e27-03: TrygFondens Familiehus på AUH, Skejby (2027-03-09)
- e27-04: GNAGS-koncert med påhæng inkl. middag (2027-04-02)
- e27-05: Rom, Marco Simone (2027-04-17 → 2027-04-20, `datoSlut`)
- e27-06: Tange Sø (2027-05-12)
- e27-07: Barsebäck (2027-06-08 → 2027-06-09, `datoSlut`)
- e27-08: Esbjerg, Marbæk (2027-09-07 → 2027-09-08, `datoSlut`)
- e27-09: EK-Mesterskaber i Lyngbygaard (2027-10-08)
- e27-10: Julefrokost (2027-11-26)

### Push-betingelse
```javascript
const pushAktiv = CONFIG.pushWorkerUrl &&
  !CONFIG.pushWorkerUrl.startsWith('INDSÆT') &&
  CONFIG.pushWorkerUrl.trim() !== '';
```
Push-sektionen vises IKKE, hvis pushWorkerUrl er tom eller placeholder.

### Service Worker
- Cache-version: `lyg-erhverv-v8.9`
- Strategi: Network-first for app-filer, cache-first for statiske assets
- Push-event handler med notificationclick og pushsubscriptionchange

---

## Backend (Google Apps Script)

### Endpoints

#### GET-endpoints (via doGet)
| action | Beskrivelse | Auth |
|--------|-------------|------|
| `getVapidPublicKey` | Returnerer VAPID public key | token |
| `getMineArr` | Brugers aktive tilmeldinger | token + email |
| `getArr` | Alle arrangementer | token |

#### POST-endpoints (via doPost)
| action | Beskrivelse | Auth |
|--------|-------------|------|
| `tilmeld` | Ny tilmelding med LockService | token |
| `afmeld` | Afmeld via arrId + email | token |
| `registrerPushSubscription` | Gem push-abonnement | token |
| `afmeldPushSubscription` | Deaktivér push-abonnement | token |
| `kontaktHenvendelse` | Kontaktformular → e-mail | token |
| `adminLogin` | Google credential → server-validering | token |
| `adminHentArr` | Hent alle arrangementer | token + adminToken |
| `adminHentPushAbonnenter` | Liste over push-abonnenter | token + adminToken |
| `adminHentPaamindPreview` | Kommende påmindelser (30 dage) | token + adminToken |
| `adminHentEmailHistorik` | Seneste 50 udsendte | token + adminToken |
| `adminSendManuelBesked` | Manuel udsendelse (email/push/begge) | token + adminToken |
| `adminSendTestBesked` | Test-udsendelse til TEST_EMAIL | token + adminToken |
| `adminOpretNyhed` | Ny nyhed i Sheets | token + adminToken |
| `adminSletNyhed` | Slet nyhed | token + adminToken |

### LockService
Tilmelding bruger `LockService.getScriptLock()` med 10 sekunders timeout for at forhindre dobbeltregistrering ved samtidige kald.

### Admin-session
Admin-tokens gemmes i `CacheService` (8 timers levetid).
Tokens er UUID'er uden forretningsdata — kun email gemmes på serversiden.

### Google OAuth-validering
```javascript
// Server-side verifikation via Google tokeninfo-endpoint
const resp = UrlFetchApp.fetch(
  'https://oauth2.googleapis.com/tokeninfo?id_token=' + credential
);
const info = JSON.parse(resp.getContentText());
// Verificér email mod ADMIN_EMAILS
```

### HMAC-afmeldingslinks
```javascript
const sig = Utilities.computeHmacSha256Signature(tilmId + email, HMAC_SECRET);
// Link: ?afmeld=tilmId&email=email&sig=hexSig
```

### Daglige påmindelser (sendDagligePaamindelser)
Kører via time-based trigger dagligt kl. 08:00.

| Betingelse | Handling |
|------------|----------|
| 7 dage til REEL frist | Push-batch til abonnenter **der IKKE er tilmeldt** |
| 3 dage til REEL frist | Push-batch til abonnenter **der IKKE er tilmeldt** |
| 1 dag til REEL frist | Push-batch til abonnenter **der IKKE er tilmeldt** |
| Null-frist | Ingen frist-påmindelser sendes |
| 1 dag til arrangement | E-mail + Push kun til TILMELDTE |

Paaminderlog forhindrer dobbelt-udsendelse samme dag.
Log-kolonne 6 viser antal "allerede tilmeldte sprunget over".

---

## Cloudflare Worker (Push-service)

### Endpoints
| Method | Path | Beskrivelse |
|--------|------|-------------|
| POST | `/send` | Send til én subscription |
| POST | `/send-batch` | Send til flere subscriptions |
| GET | `/public-key` | Returnér VAPID public key |
| GET | `/health` | Status-check |

### Autentificering
Bearer-token: `Authorization: Bearer <GAS_SHARED_SECRET>`

### VAPID-signing
Algoritme: ES256 (ECDSA P-256)
JWT claims: sub, aud, exp (12 timer)

### Kryptering
AES-128-GCM med HKDF-nøgleudledning (RFC 8291)

### Secrets (aldrig i kode)
```bash
wrangler secret put VAPID_PRIVATE_KEY
wrangler secret put GAS_SHARED_SECRET
wrangler secret put VAPID_SUBJECT
```

---

## Google Sheets (Database)

### 14 ark
| Ark | Kolonner | Formål |
|-----|----------|--------|
| Tilmeldinger | ID, ArrangementID, Navn, Email, Virksomhed, Telefon, Kommentar, Status, TilmeldtDato, BekræftelsesSendt | Alle tilmeldinger |
| Arrangementer | ID, Dato, Tid, Titel, Sted, Type, Beskrivelse, Maks, Frist, Pris, Aaben, Status, Billede | Dynamiske arrangementer |
| PushAbonnementer | Email, Subscription, Dato, Status, Endpoint | Web Push subscriptions |
| Nyheder | Dato, Titel, Tekst, Link | Nyheder vist i app |
| Kommunikationshistorik | Dato, Emne, Maalgruppe, Kanal, Modtagere, EmailSendt, PushSendt, Afsender | Log |
| Venteliste | ID, ArrangementID, Navn, Email, Virksomhed, VentelisteDato | Venteliste |
| Afmeldinger | TilmeldingID, ArrangementID, Email, AfmeldtDato | Afmeldingslog |
| AdminLog | Dato, AdminEmail, Action, Detaljer | Admin-aktivitet |
| Meddelelser | Dato, Emne, Indhold, Modtager | — |
| Paaminderlog | Dato, ArrangementID, ArrangementTitel, Type, Modtagere | Anti-dobbeltsend |
| MedlemsVirksomheder | Virksomhed, Kontakt, Email, Telefon, Dato | Medlemmer |
| Sponsorer | Niveau, Virksomhed, Kontakt, Email, StartDato, SlutDato, Status | Sponsorer |
| SummerStats | Noegle, Vaerdi, Dato | Statistik |
| Indstillinger | Noegle, Vaerdi | Konfiguration |

---

## Sikkerhed

### Hvad er offentligt
- GitHub Pages-filer (index.html, app.js, style.css etc.)
- Apps Script Web App URL (offentlig, men kræver token)
- VAPID public key (designet til at være offentlig)

### Hvad er hemmeligt (aldrig i GitHub)
- BREVO_API_KEY → Apps Script Script Properties
- VAPID_PRIVATE_KEY → Cloudflare Worker Secret
- GAS_SHARED_SECRET → Cloudflare Worker Secret + Apps Script Script Properties
- HMAC_SECRET → Apps Script Script Properties
- REQUEST_TOKEN → Apps Script Script Properties (og i CONFIG, men ikke kritisk)

### CORS
Apps Script Web App tillader alle origins ved default. Apps Script-token (REQUEST_TOKEN) er primær adgangskontrol.

### GDPR
- Kun navn, e-mail, virksomhed og telefon gemmes
- Afmeldingslink i alle bekræftelses-e-mails (HMAC-signeret)
- Push-subscriptions kan afmeldes i appen
- Ingen data deles med tredjepart udover Brevo (e-mail-afsendelse)

---

## Versionering

| Komponent | Version |
|-----------|---------|
| App (CACHE_VERSION) | `lyg-erhverv-v8.9.1` |
| CSS/JS (query string) | `?v=8.9.1` |
| manifest.json | `?v=8.9.1` |
| Apps Script | v8.9.1 (kommentar i toppen) |
| Cloudflare Worker | v8.9.1 |
