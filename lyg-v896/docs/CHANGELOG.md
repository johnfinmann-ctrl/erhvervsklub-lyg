# LYG Erhvervsklub — Changelog

## v8.9.5 (November 2026) — Hero-billeder, iPad-grid & Datofix

### Hero-karussel — 4 visuelt verificerede autentiske billeder
- **App-screenshot fjernet**: `ek-arrangement.jpg` var et screenshot af den gamle app — fjernet fra hero og alle undersider
- **Golfer sort baggrund fjernet**: `golfer-1-address.png` og `golfer-3-impact.png` har sort baggrund — fjernet fra hero
- **4 korrekte slides**:
  1. `ek-klubhus.jpg` (2048×800 JPEG) → "MERE END GOLF"
  2. `golfer-2-backswing.png` (hvid/transp. PNG) → "LYNGBYGAARD GOLF"
  3. `klubhus-hero.jpg` (1200×800 JPEG) → "STÆRKE RELATIONER"
  4. `golfer-4-finish.png` (hvid/transp. PNG) → "OPLEVELSER SAMMEN"
- **`.hero-slide--golfer` CSS klasse**: Golfer cut-out billeder (hvid/transparent baggrund) vises på mørkegrøn flade (`--p2`), `background-size: contain`, `background-position: center right`
- **`.hero-slide` base**: `background-color: var(--p)` som fallback på alle slides

### Undersider — professionelle billedbannere
- `pgKalender`: banner rettet fra `ek-arrangement.jpg` (app-screenshot) → `ek-klubhus.jpg`
- `pgTilmelding`: banner rettet fra `ek-arrangement.jpg` → `klubhus-hero.jpg`
- `pgKontakt`: banner rettet fra `klubhus.png` (300×200, lav opløsning) → `ek-klubhus.jpg`
- `pgNyheder`: banner varieret fra `ek-klubhus.jpg` → `klubhus-hero.jpg` (undgår gentagelse)

### iPad-layout — CSS Grid med overflow-fix
- **768px breakpoint**: `forside-pc-grid` ændret fra `flex` til `grid` med `minmax(0, 54fr) minmax(0, 46fr)` — eliminerer vandret overflow
- **1024px breakpoint**: `grid-template-columns: minmax(0, 3fr) minmax(0, 2fr)` — korrekt begrænsning på alle kolonner
- **`min-width: 0`** tilføjet på `.naest-arr-kolonne` og `.kommende-kolonne` — forhindrer indhold i at bryde ud af grid

### Datohåndtering — dansk tidszone konsistens
- `pgKalender`: `new Date().toISOString().slice(0,10)` → `idagDK()` (dansk tidszone)
- `pgTilmelding`: `new Date().toISOString().slice(0,10)` → `idagDK()` (dansk tidszone)

### Teknisk
- `CACHE_VERSION`: `lyg-erhverv-v8.9.5`
- Alle versionstrenge synkroniseret: `index.html`, `app.js`, `style.css`, `service-worker.js`
- Cache-URL'er opdateret til `?v=8.9.5` i service worker

---

## v8.9.4 (November 2026) — Dansk Tidszone, Hero & Rullende Bjælke

### Nedtælling — dansk tidszone (Europe/Copenhagen)
- **`idagDK()`**: Ny hjælpefunktion returnerer dansk lokal dato som YYYY-MM-DD via `Intl.DateTimeFormat`
- **`dageHidtil()`**: Beregner nu kalenderdage i dansk tidszone — ikke UTC. 0 = i dag, 1 = i morgen
- **`naestArr()`**: Bruger nu dansk lokal dato — korrekt nær midnat og ved DST-skift
- **"I MORGEN"**: Info-bjælken viser nu "I MORGEN" (korrekt) frem for "OM 1 DAG"
- **Automatisk midnat-opdatering**: Timer beregner ms til næste danske midnat og opdaterer bjælke + forside
- **`visibilitychange`**: Bjælken og forsiden opdateres ved tilbagevenden fra baggrunden
- **Kontrolværdi**: 2026-11-29 → 66 dage til SIM-Golf 2027-02-03 ✓

### Hero-karussel — 4 autentiske billeder med varierende overskrifter
- **Fjernet app-screenshots**: Alle `CONFIG.billeder.ek`/`arr`/`hero` slides erstattet med autentiske golffotografier
- **4 slides med individuelle overskrifter**:
  1. `ek-klubhus.jpg` → "MERE END GOLF"
  2. `golfer-1-address.png` → "LYNGBYGAARD GOLF"
  3. `ek-arrangement.jpg` → "STÆRKE RELATIONER"
  4. `golfer-4-finish.png` → "OPLEVELSER SAMMEN"
- **Tekst-fade**: `h1` og tagline fader ved slideskift (opacity-transition 0.3s)
- **Ken Burns bevaret**, 2 CTA-knapper bevaret, LYG-logo synligt

### Rullende info-bjælke — marquee på iPhone
- **CSS marquee**: `.ib-inner` animeres med `@keyframes ib-ruller` — fuld titel synlig på alle skærmstørrelser
- **Tekst gentaget 2×**: Uafbrudt loop uden spring
- **Statisk badge-wrap**: Dage-badge altid synlig til venstre — klikbar
- **Hover pauser rulning**: `animation-play-state: paused` ved hover

### Teknisk
- `CACHE_VERSION`: `lyg-erhverv-v8.9.4`
- Alle version-strenge synkroniseret (index.html, app.js, sw, style.css)

---

## v8.9.3 (November 2026) — Navigation & Premium Design

### Direkte navigation til arrangementer
- **Scroll-to-arrangement**: Tryk på arrangement fra forside, info-bjælke, golfrejser eller popup → kalender åbner og scroller direkte til det valgte kort
- **Guldkant-markering**: Valgt arrangement fremhæves kortvarigt med diskret guldkant (2,5 sekunder) via `.arr-fremhaevet` og CSS-animation
- **Info-bjælke deep link**: Klik på info-bjælken navigerer direkte til næste arrangement med scroll-fokus
- **Tilmeld dig**: Navigerer til tilmelding med arrangement auto-valgt

### Golfrejser 2027 — nyt menupunkt
- **Nyt Oversigt-punkt** med kuffertikon (Golfrejser 2027)
- **4 destinationer** med autentiske billeder, datoer, beskrivelser og officielle links:
  - Rom — Marco Simone, 17.–20. april 2027
  - Tange Sø, 12. maj 2027
  - Barsebäck, 8.–9. juni 2027
  - Esbjerg — Marbæk, 7.–8. september 2027
- **"Besøg golfklubben"**: Åbner officiel hjemmeside i nyt faneblad (bevarer appplacering)
- **"Se arrangement"**: Navigerer til kalender med scroll til det pågældende arrangement

### Professionelle billedtoppe — `.ph-hero`
- **Ny `.ph-hero` CSS-klasse**: Kompakt eksklusiv billedtop med mørk gradient-overlay, hvid typografi og guld-accent-linje
- **8 undersider** opdateret: Årskalender, Tilmelding, EK-Golf, Golfrejser, Om EK, Sponsorater, Nyheder, Kontakt
- **Responsive højder**: 155px mobil / 210px iPad / 260px desktop
- Erstatter `tilm-hero` og tomme `side-hd` sektioner

### Visuelle rettelser
- **Datobokse**: `.ak-mdr` ændret fra `month:'long'` til `month:'short'` — eliminerer overflow
- **Golfrejser-grid**: Responsivt 1→2 kolonner, hover-effekt på billeder

### Teknisk
- `CACHE_VERSION`: `lyg-erhverv-v8.9.3`
- Alle version-strenge synkroniseret (index.html, app.js, sw, manifest)
- Nyt SIDER-array: inkluderer 'rejser'
- `scrollTilArr(id)`: Ny hjælpefunktion til smooth scroll med guldkant-animation

---

## v8.9.2 (November 2026) — Professional Design Update

### Kritiske layoutrettelser
- **Vandret overflow fjernet** på iPad — `overflow-x: hidden` på `#app-wrap` og `#main-content`
- **Kalenderkort klippes aldrig** — `max-width`-begrænsninger fjernet fra `[class^="side-"]`; `width: 100%; box-sizing: border-box` tilføjet
- **iOS Safe Area** — standardiseret til `--safe-top` og `--safe-bottom` CSS-tokens; alle `var(--safe-b)` referencer rettet
- **Mørk datotekst rettet** — `.nab-meta-item color` ændret fra `var(--txt2)` til `rgba(245,240,230,.88)` for korrekt kontrast på mørkegrøn baggrund
- **Tomme mellemrum fjernet** — `margin-bottom: .9rem` på `.side-hd` og `.sek-h`

### Ny professionel top (hero)
- **Hero-interval** reduceret fra 5000ms til 4000ms (skifter hvert 4. sekund)
- Fjernet uverificerede stats-bjælke ("100+ virksomheder og 35+ års tradition")
- Fjernet "Om Erhvervsklubben"-sektion med opdigtede tal
- **Kompakte genveje** introduceret: Årskalender, Erhvervsnetværk, Company Day

### Professionel oversigts-menu
- Komplet ny slide-up panel med `transform + opacity` animation (220ms)
- **SVG-ikoner** på alle menupunkter (uniform design)
- Tydelig lukkeknap øverst til højre
- Diskret Admin-knap nederst
- Understøtter "Installér appen" via `beforeinstallprompt`

### Informationsbjælke
- Genestableret **fast info-bjælke** umiddelbart over bundnavigation
- Positioneret `bottom: calc(var(--nav-h) + var(--safe-bottom))`
- Skjules automatisk på PC (≥1024px)

### Kalender — korrekt tilmeldingslogik
- **Tilmeld dig-knap** vises KUN når `aaben === true` OG tilmeldingsfrist ikke er overskredet
- Events der ikke er åbne viser "Information følger" i stedet for tilmeldingsknap

### Tilmelding — mere indbydende design
- **Tilm-hero** tilføjet øverst på tilmeldingssiden
- Gradient baggrund, SVG-kalender-ikon, klar overskrift

### EK-Golf — professionelle fotokort
- **6 firmaarrangementer** nu vist med nye `.golf-foto-kort` layout
- Hvert kort har: SVG-ikon (typen), titel, beskrivelse, inkluderet-liste og forespørgsels-CTA
- EK-Golf onsdage med separat fremhævet intro-kort inkl. GolfBox-link

### Teknisk
- `CACHE_VERSION`: `lyg-erhverv-v8.9.2`
- Alle version-strenge synkroniseret (index.html, app.js, sw, manifest)
- Ingen `var(--safe-b)` referencer tilbage

---

## v8.9.1 (November 2026) — Kvalitetsopdatering efter PC-test

### Korrekt kalender — kun verificerede data
- **10 officielle 2027-arrangementer** fra lyg.dk/erhverv/ — alle andre fjernet
- Ingen opfundne priser, tider, deltagergrænser eller frister
- Manglende info vises som "Information følger" (ikke opdigtede data)
- Ny `datoSlut`-felt for flerdagsarrangementer (Rom 17–20 apr, Barsebäck 8–9 jun, Esbjerg 7–8 sep)
- De 10 verificerede arrangementer:
  1. 3 feb — SIM-Golf
  2. 3 mar — SIM-Golf
  3. 9 mar — TrygFondens Familiehus på AUH, Skejby
  4. 2 apr — GNAGS-koncert med påhæng inkl. middag
  5. 17–20 apr — Rom, Marco Simone
  6. 12 maj — Tange Sø
  7. 8–9 jun — Barsebäck
  8. 7–8 sep — Esbjerg (Marbæk)
  9. 8 okt — EK-Mesterskaber i Lyngbygaard
  10. 26 nov — Julefrokost

### Responsivt design
- **Mobil**: bundnavigation, én kolonne — uændret
- **iPad (768px+)**: to-kolonners kalender, forside-grid begynder
- **PC (1024px+)**: topnavigation synlig, bundnavigation skjult
- Indholdsbrede: 1200–1400px (`max-width: 1320px`)
- Kalender på PC: 3 kolonner
- Hero på PC: fuld indholdsbredde, `max-height: 600px`
- Forsiden: næste arrangement + kommende arrangementer side om side

### Ken Burns hero — 4 billeder
- 4 autentiske Lyngbygaard-fotografier med individuelle Ken Burns-retninger
- Elegante 1,2 sekunders cross-fade overgange hvert 5. sekund
- Slideshow-prikker til manuel navigation
- Stor serif overskrift: "MERE END GOLF" (Georgia/Palatino)
- Tagline: "Stærke relationer. Nye muligheder. Fælles oplevelser."
- To CTA-knapper: "Arrangementer 2027" + "Bliv en del af netværket"

### Topnavigation
- `#top-nav` vises ved ≥1024px, skjules på mobil
- Aktiv side markeres i både top-nav og bottom-nav
- 7 navigationspunkter: Forside, Kalender, Tilmeld, EK-Golf, Om EK, Nyheder, Kontakt
- Grøn baggrund med guld-accenter — eksklusivt præg

### Ikoner — emoji erstattet med SVG
- Alle emoji-ikoner i hero, kalender, om-sektionen, tilmeld og push erstattet med inline SVG
- Konsistent ikonfarve (grøn/guld)
- Korrekt størrelse og alignment

### Kompakt footer
- Signifikant reduceret footerhøjde
- Logo korrekte proportioner, ikke beskåret
- Vandret layout på tablet og PC
- Nordic Operations kredit bibeholdt

### Påmindelseslogik — kun relevante modtagere
- Frist-påmindelser (7, 3, 1 dag) sendes **kun til push-abonnenter der IKKE allerede er tilmeldt**
- Påmindelser 1 dag før arrangement sendes **kun til TILMELDTE**
- Ingen påmindelser sendes baseret på null-frister (ukendte frister)
- Log-kolonnen viser antal "sprunget over" (allerede tilmeldt)

### Teknisk
- `CACHE_VERSION` opdateret til `lyg-erhverv-v8.9.1`
- CSS/JS/manifest query strings: `?v=8.9.1`
- Push Worker health endpoint: `LYG Push Worker v8.9.1`

---

## v8.9 (November 2026) — Samlet Produktionskandidat

### Nyt i v8.9
- **10 officielle 2027-arrangementer** hardkodet i ARR_2027
- **Automatiske påmindelser**: 7, 3 og 1 dag FØR tilmeldingsfrist + 1 dag før arrangement
- **Web Push via Cloudflare Worker**: batch-endpoint, Bearer-auth, udløbne subscriptions renses automatisk
- **Admin-login via Google OAuth**: server-side credential-validering, 8-timers session-cache
- **adminHentPaamindPreview**: preview af kommende push/e-mail-udsendelser (30 dage frem)
- **adminHentEmailHistorik**: log over de seneste 50 udsendte beskeder
- **Dobbeltsend-beskyttelse**: CacheService lock (5 min) på manuel udsendelse
- **Paaminderlog**: forhindrer dobbelt-udsendelse samme dag
- **Push skjult som standard**: vises kun når pushWorkerUrl er konfigureret
- **HMAC-SHA256 afmeldingslinks**: sikre, unikke afmeldingslinks i alle bekræftelses-e-mails
- **Venteliste med automatisk aktivering**: frigivet plads → næste på venteliste tilmeldes automatisk
- **14 Sheets-ark** med auto-oprettelse ved første kald
- **setupSheets_v89()**: opsætningsfunktion der opretter alle ark og trigger på én gang
- **Oversigt-menu**: 5. nav-item åbner slide-up overlay i stedet for tom side
- **WCAG AA kontrast** gennemgående i hele designet
- **Ken Burns hero-animation** på forsiden

### Teknisk basis
- v8.6: Cloudflare Worker til Web Push (ES256 VAPID, AES-128-GCM)
- v8.7: Nyheder, sponsorer, om EK, kontaktformular
- v8.8: Premium Business Club design (Wentworth/Grove/Pinehurst-inspireret)

---

## v8.8

### Design
- Premium Business Club design
- CSS-tokens: --p:#0d2b1a, --g:#b8973a, --cr:#f5f0e6
- Ken Burns-animation på hero
- WCAG AA kontrast-fixes
- Forbedret bottom-navigation med 5 items

---

## v8.7

### Funktioner
- Nyheder-side
- Sponsorer-side
- Om EK-side
- Kontaktformular

---

## v8.6

### Teknisk
- Cloudflare Worker til Web Push
- VAPID ES256-signering
- AES-128-GCM kryptering
- 4 endpoints: /send, /send-batch, /public-key, /health
- Bearer-token autentificering

---

## Sikkerhedsopdateringer

| Version | Ændring |
|---------|---------|
| v8.9.1 | Frist-påmindelser filtreret — kun til ikke-tilmeldte |
| v8.9.1 | Ingen påmindelser på null-frister |
| v8.9 | Google OAuth server-side validering (ikke PIN) |
| v8.9 | HMAC-signerede afmeldingslinks |
| v8.9 | Push-nøgler kun som Worker Secrets |
| v8.6 | Fjernede Supabase-afhængigheder |
| v8.6 | Brevo API-nøgle kun på serversiden |
