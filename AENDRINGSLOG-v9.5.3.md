# LYG Erhvervsklub — Ændringslog v9.5.3
Dato: 2026-12-09 · Baseret på v9.5.2 (bevares som rollback)

## Ændringer
1. **Menu:** "Om EK" omdøbt til **EK Netværk** i topnavigation (PC) og bundmenu (mobil/iPad). Ikon med de to personer er uændret.
2. **Sideoverskrift:** "Om Erhvervsklubben" → **Erhverv & Netværk** ("Netværk" i guld, `.guld-tekst`). Underteksten "Professionelle rammer. Uformelt fællesskab." er uændret.
3. **EK Golf-ikon:** ankerlignende ikon erstattet af et golfflag (stang, vimpel og hul) i top- og bundmenu samt på GolfBox-knappen.
4. **Bundmenu på én linje:** `white-space: nowrap` på labels og `min-width: max-content` på punkterne, så "EK NETVÆRK" står på én linje fra 320 px. Øvrige punkter er uændrede.
5. **Version og cache:** `CACHE_VERSION = lyg-erhverv-v9.5.3`; `?v=9.5.3` på style.css, app.js og manifest i både index.html og service workerens precache (precache pegede tidligere på `?v=9.5.0`). Splash, footer og kodekommentarer opdateret.

## Ændrede filer
| Fil | Ændring |
|-----|---------|
| index.html | Menutekst, aria-label, golfflag-ikon, versionsnumre, cache-bust |
| app.js | pgOm-overskrift, golfflag på GolfBox-knap, version/changelog |
| style.css | 3 linjer i slutningen (bundmenu nowrap) |
| service-worker.js | CACHE_VERSION og precache-URL'er |

Uændret: indhold, billeder, funktioner, routing (`om`-siden hedder stadig `om`, så alle interne links virker), Apps Script (v9.5.1).

## Filer der skal slettes manuelt
Ingen.

## Verifikation
- `node --check` ok for app.js og service-worker.js; ingen JS-fejl ved indlæsning.
- Bundmenu målt ved 320, 360, 375, 390, 414 og 768 px: alle labels på én linje (12 px), intet vandret scroll.
- Topmenu ved 1280 px: Forside | Kalender | EK Golf | EK Netværk | Kontakt.
- Alle `navTil()`-mål findes i SIDER; alle 5 `data-side` findes i både top- og bundmenu.
- Ingen "Om EK" tilbage i synlig menutekst.
