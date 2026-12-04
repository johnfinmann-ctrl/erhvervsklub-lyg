# LYG Erhvervsklub – Ændringsoversigt v9.0.0 (Premium Edition)

**Dato:** 4. december 2026  
**Baseret på:** v8.9.9 (uændret backend og data)

---

## Designidentitet

- **Farvetokens:** `--p:#0d2b1a`, `--p2:#163d25`, `--p3:#1e5230` (mørkegrøn), `--g:#b8973a` / `--g2:#d4b05a` (champagneguld), `--cr:#f5f0e6` (varm sandfarve)
- **Golden Corner Design:** Åbne guldhjørner på EK-Golf og Company Day sektioner
- **Cinematic Circle:** Cirkulært erhvervsnetværk-foto med tynd guldkant
- **Selective Color Typography:** `.guld-tekst` klasse til fremhævet champagneguld tekst
- **3D Layered Cards:** Dybde og skygger på premium-kort
- Ingen generiske AI-kort – autentiske billeder og organiske former

## Forsiden

- Ken Burns hero bevaret med 4 godkendte billeder, 4 sek./billede
- Elegant diskret guldbølge-separator efter billedsektion
- Kompakt responsivt layout: næste arrangement + kommende arrangementer
- "MERE END GOLF" / tagline bevaret

## Erhvervsnetværk-sektion (ny)

- Mørkegrøn sektion med autentisk cirkulært billede (guldkant)
- "Stærke relationer. / **Nye muligheder.**" med champagneguld fremhævede ord
- Virksomhedschips: Grundfos, Rambøll, Norlys, PFA Pension m.fl.

## Årskalender – Tour Design

- DP World Tour-inspireret kompakt layout
- Datofelter, type-labels (guld), titelrækker, accordion-detalje-panels
- NÆSTE-badge på første kommende arrangement
- Alle 10 arrangementer for 2027 bevaret

## Undersider – Premium Hero

Erstattet store photo-headers med kompakte mørkegrønne `prem-hero` felter:
- Tilmelding, Om EK, EK-Golf, Sponsorater, Nyheder, Kontakt

## Animated Lower Third

- Diskret introduktion af næste arrangement (mobilvisning)
- Auto-afvist efter 7 sekunder
- Skjult på PC (1024px+)

## Teknisk

- `CACHE_VERSION = 'lyg-erhverv-v9.0.0'` (service-worker.js)
- Footer version: v9.0.0
- Ingen ændringer i backend, Supabase, Brevo eller eksisterende data
- Alle sikkerhedskrav bevaret (ingen hardkodede PIN, sikker admin, GDPR)

## QA-screenshots

15 screenshots vedlagt i `qa-screenshots/`:  
iPhone (390px), iPad (768px), PC (1280px) × 5 sider  
(Forside, Kalender, EK-Golf, Erhvervsnetværk, Kontakt)
