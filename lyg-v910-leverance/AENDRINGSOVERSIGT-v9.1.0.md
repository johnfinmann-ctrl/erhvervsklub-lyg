# LYG Erhvervsklub – Ændringsoversigt v9.1.0 (Premium Editorial Edition)

**Dato:** 4. december 2026  
**Baseret på:** v9.0.0 Premium Edition

---

## Designgreb

- **Cremefarvet baggrund** (`#f5f0e6`) på alle sider og sideindholds-containere
- **Asymmetriske guldbølger** bevaret og forbedret med transparent overgang
- **Åbne guldrammer** på magasinkort (`.mag-kort-frame` med hjørnedetaljer i `var(--g)`)
- **Afrundede billedhjørner** (`border-radius: 10px`) på alle fotoelementer
- **Eksklusiv typografi** — `.mag-eyebrow` i guld, `.guld-tekst` fremhæver nøgleord
- **Autentiske billeder** frem for ikoner — Company Day bruger det ægte golfbillede

## Magasinlayout

### EK-Golf & Firmaarrangementer
- Editorial EK-Golf intro-sektion med guldkant til venstre
- **Company Day** fremhævet i mørkegrøn sektion med autentisk foto + guldramme
- 3-kolonne magasinkort-grid til alle firmaarrangementer (PC) / 2 (iPad) / 1 (mobil)
- Hvert kort: mørkegrøn ikonsektion, guldstribe, åben guldramme, cream kortindhold

### Om Erhvervsklubben
- Mørkegrøn netværkssektion med cirkulært billede + tynd guldkant
- "Stærke relationer. **Nye muligheder.**" med champagneguld fremhævede ord
- Whitecards med guldkant-venstre til "Hvad vi tilbyder"
- Bliv-erhvervsmedlem sektion i cream med guldkant-venstre

### Nyheder
- Redaktionel top-artikel layout (mørkegrøn fremhævet) når nyheder publiceres
- Tom-tilstand: eksklusiv editorial med SVG-ikon og CTA til kalender
- 2-kolonne kort-grid med guldkant-venstre til øvrige nyheder

## Funktionalitet bevaret
- Ken Burns hero: præcis 4 godkendte billeder × 4 sek.
- Kalender: DP World Tour-design uændret
- Tilmelding/afmelding, pop-up, informationsbjælke
- Administration, GolfBox, PWA, push-integration
- Supabase-konfiguration uændret
- Alle sikkerhedskrav overholdt

## Version
- `app.js` footer: v9.1.0
- `service-worker.js` CACHE_VERSION: `lyg-erhverv-v9.1.0`
