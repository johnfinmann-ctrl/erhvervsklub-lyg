# LYG Erhvervsklub — Ændringslog v9.5.4
Dato: 2026-12-10 · Baseret på v9.5.3 (bevares som rollback)

## Ændringer
1. **Installationssektion (EK Netværk-siden):** den gamle tekstboks "Installér appen" er erstattet af et kort med
   - golf-fotoet (golfjern og golfbold på græs) med afrundede hjørner, tynd champagnegylden kant (1 px, #b8973a) og svævende skygge,
   - diskret, langsom svæveanimation (6 sek.); slås fra ved "reduceret bevægelse" i enhedens indstillinger,
   - overskrift **LYG Erhvervsklub**, undertekst **Dit erhvervsnetværk lige ved hånden.**,
   - grøn knap **Installér appen**.
2. **Knappen** bruger den eksisterende PWA-funktion `installApp()`. Uden browser-prompt (fx iOS/Safari) foldes den eksisterende vejledning ud direkte under knappen. Ingen ny pop-up.
3. **Version/cache:** v9.5.4, `CACHE_VERSION = lyg-erhverv-v9.5.4`, `?v=9.5.4` i index.html og precache; det nye billede er tilføjet til precache.

## Nye/ændrede filer
| Fil | Ændring |
|-----|---------|
| images/golf-installer.jpg | NY — beskåret fra det leverede inspirationsbillede (656 × 656 px) |
| app.js | Nyt installationskort i pgOm, `installFraKort()`, version |
| style.css | Nye `.install-*` regler og keyframes (tilføjet sidst) |
| index.html | Versionsnumre og cache-bust |
| service-worker.js | CACHE_VERSION, precache inkl. nyt billede |

Uændret: navigation, øvrigt indhold, funktioner, Apps Script.

## Filer der skal slettes manuelt
Ingen.

## Bemærk
Billedet er beskåret fra et skærmbillede og er derfor kun ca. 330 px i originalopløsning (opskaleret til 656 px). Det er skarpt ved den viste størrelse (170 px). Send gerne originalfilen, hvis det skal bruges større.

## Verifikation
- `node --check` ok; ingen JS- eller netværksfejl ved indlæsning (375 og 1024 px).
- Billede indlæses, animation `installSvaev` 6 s, kant rgb(184,151,58), hjørneradius 28 px, knap rgb(13,43,26).
- Klik med browser-prompt kalder `prompt()`; uden prompt foldes vejledningen ud, og ingen modal åbnes.
