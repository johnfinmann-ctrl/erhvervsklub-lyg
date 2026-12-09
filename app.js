/* ================================================================
   LYNGBYGAARD ERHVERVSKLUB — app.js v9.5.4
   Al konfiguration samlet øverst. Ret her – ingen andre steder.

   CHANGELOG v9.5.4:
   · EK Golf — Kommende golfarrangementer: nye læsbare kort (mørkegrøn, hvid titel, guld dato,
     helt klikbare). Alle kommende golf-/mesterskabsarrangementer vises (tidligere kun 5).
   · Rettet "Fuldt" på alle kort: kapacitet blev læst fra et felt, der ikke findes (maxDeltagere,
     data bruger maks). Fuldt vises nu kun ved bekræftet kapacitet og tilmeldte >= maks.
     Tilmelding ikke åbnet → "Tilmelding åbner senere"; ukendt status → ingen markering.
   · Rettet pladsstatus på tilmeldingssiden: backend svarer "ledig" (ikke "ledige").
   · Installationssektion (EK Netværk): nyt kort med svævende golf-ikon (golfjern og bold),
     tynd champagnegylden kant, overskrift "LYG Erhvervsklub", grøn knap "Installér appen"
   · Knappen bruger den eksisterende PWA-installationsfunktion (installApp) — ingen ny pop-up

   CHANGELOG v9.5.3:
   · Menupunkt "Om EK" omdøbt til "EK Netværk" (top-nav + bundnav)
   · Sideoverskrift: "Erhverv & Netværk" (Netværk i guld); undertekst uændret
   · EK Golf: ankerlignende ikon udskiftet med golfflag (nav + GolfBox-knap)
   · Version, cache-bust og CACHE_VERSION bumped til v9.5.3

   CHANGELOG v9.5.2:
   · 5-punkts hovednenu: Forside | Kalender | EK Golf | Om EK | Kontakt
   · Samme navigationsstruktur på mobil, iPad og PC
   · EK Golf (pgGolf): sammenlægt med Om EK Golf-indhold
     + EK-Golf onsdage, Golfturneringer, Golfrejser, SIM-Golf
     + Golfrelaterede medlemsfordele
     + Kommende golfarrangementer fra fælles kalender (type=Golf)
     + GolfBox-link
   · Om EK (pgOm): fokuseret på netværk, virksomheder og bliv-medlem
     (EK-Golf onsdage-sektion fjernet — nu under EK Golf)
   · Nyheder og Tilmeld fjernet fra navigation (kode dormant)
   · Genvejskort på forside: 'golfarr'-link opdateret til 'Golf'
   · CACHE_VERSION bumped til lyg-erhverv-v9.5.2

   CHANGELOG v9.5.0:
   · Popup: motivationsbillede vises nu korrekt — lokal billedsti + fallback
   · Popup: kontoret kan administrere billede, tekst og link pr. arrangement
   · Arrangements-kort: hele kortet klikbart, billede og salgstekst synlige
   · Ugentlig virksomhedsrotation: 4 nye virksomheder hver mandag (deterministisk)
   · Genvejskort: autentiske guldbaggrunde med premium-ikoner
   · iPad: responsive-rettelser, ingen horisontal scroll
   · Footer versionsnummer opdateret til v9.5.0

   CHANGELOG v9.4.2:
   · Fuld backend-integration: alle API-kald bruger 'handling' (v9.4.2 Code.gs)
   · Admin deltagelsesoversigt: tilmeldte/venteliste/afmeldte pr. arrangement
   · Admin arrangement-administration: opret, rediger, aflys via Google Sheets
   · Informationsbjælke hentes fra Google Sheets (Informationsbjælke-ark)
   · Push-panel: smart send springer allerede tilmeldte over
   · Kommunikation: manuel push + email til alle abonnenter
   · Udsendelseshistorik fra Sheets vises i admin
   · API-nøgle-handling: 'action' → 'handling' (backend-kompatibelt)

   CHANGELOG v9.4.1:
   · Popup-fejl rettet: X-knap gemmer ikke længere "vis ikke igen"
   · "Vis ikke igen" gælder nu KUN ved afkrydsning af checkboxen
   · Admin: Nulstil pop-up historik-knap til test og fejlfinding
   · Externe links rettet: Tange Sø, Marbæk, Barsebäck
   · Tange Sø: tangevaerket.dk → energimuseet.dk (verificeret)
   · Marbæk: marbaekgolf.dk → esbjerg-golfklub.dk (Esbjerg Golfklub)
   · Barsebäck: barsebackresort.se → barseback.com (officiel URL)

   CHANGELOG v9.4:
   · Event Promotion Design: individuelle billeder og salgstekster
   · Pop-up: motivationsbillede, luxury typography, gylden CTA-knap
   · Kalender: promobillede, kursiveret salgstekst, externe links
   · Admin: rediger billede, salgstekst og links pr. arrangement
   · Fælles datakilde via hentAktiveArr() med promo-overlay
   · Forhåndsvis popup direkte fra admin

   CHANGELOG v9.3:
   · Virksomhedsoversigt: officielle 99 medlemmer fra lyg.dk/medlemmer
   · Klikbare cremefarvede kort med champagneguld kant og guldikon
   · Admin-fane "Virksomheder": tilføj, rediger, slet, nulstil
   · Viser antal aktive medlemsvirksomheder
   · Alphabetisk sortering og søgning bevaret

   CHANGELOG v9.2:
   · Pop-up: eksklusivt design, næste arr automatisk, admin-styret
   · Push: komplet Web Push med VAPID, tilmelding/afmelding, offline
   · Admin kommunikationsmodul: popup + bjælke + push + historik
   · Arrangementsmodul: navn, virksomhed, e-mail, antal deltagere
   · Realtids ledige pladser, anti-dobbelttilmelding, venteliste
   · Export til CSV, deltagerlister, afsend arr-mails til deltagere
   · Mine arrangementer via personlig sikker adgang
   · Premium Editorial Edition bevaret

   CHANGELOG v8.9:
   · 10 officielle arrangementer for sæson 2027
   · Næste arrangement som forsidens vigtigste funktion
   · Komplet årskalender med alle 10 events
   · Tilmelding, afmelding, venteliste, "Tilføj til kalender"
   · Brevo e-mail bekræftelser
   · Web Push via Cloudflare Worker (ES256/AES-128-GCM)
   · Automatiske påmindelser 7, 3, 1 dag før frist + 1 dag før arr.
   · Admin: arrangementer, kommunikation (kanal-valg), nyheder
   · Kontrast-fixes, afskårne kort rettet, ikoner verificerede
   · Fast bundnavigation: Forside–Kalender–Tilmeld–EK-Golf–Oversigt
   · Premium Business Club Design: mørkegrøn, guld, creme
   · Push-status skjult hvis CF Worker ikke er konfigureret
   · Ingen Supabase, ingen betalte abonnementer

   TEKNISK STACK:
   · Frontend: single-file PWA på GitHub Pages
   · Backend: Google Apps Script Web App
   · Database: Google Sheets
   · E-mail: Brevo REST API
   · Push: Cloudflare Worker (VAPID/ES256)
   · Auth: Google OAuth (admin.html)
   ================================================================ */

'use strict';

/* ================================================================
   KONFIGURATION — ret KUN her
   ================================================================ */
const CONFIG = {
  klubNavn:  'Lyngbygaard Erhvervsklub',
  tagline:   'Erhverv, netværk og golfoplevelser i Lyngbygaard Golf',
  adresse:   'Lyngbygårdsvej 29, 8220 Brabrand',
  telefon:   '87 44 10 70',
  email:     'info@lyg.dk',
  website:   'https://lyg.dk',
  appUrl:    'https://lyngbygaard.github.io/erhvervsklub/',

  golfboxUrl: 'https://www.golfbox.dk/',

  heroTekst:   'Erhverv, netværk og golfoplevelser',
  heroUnder:   'Lyngbygaard Erhvervsklub samler virksomheder i Aarhus-regionen om golf, relationer og fællesskab.',
  heroBillede: './images/ek-klubhus.jpg',

  /* ── Google Apps Script backend ─────────────────────────── */
  scriptUrl:    'INDSÆT_APPS_SCRIPT_WEB_APP_URL',
  requestToken: 'INDSÆT_REQUEST_TOKEN',

  /* ── Cloudflare Worker til Web Push (v8.6+) ─────────────── */
  pushWorkerUrl: '',   // f.eks. 'https://lyg-push-worker.sub.workers.dev'

  /* ── Firmaarrangementer (uden priser) ───────────────────── */
  golfArrangementer: [
    { id:'ga1', titel:'Company Day',         besk:'En hel dag for din virksomhed — golf, forplejning og fællesskab.',  inkl:['Golf på Lyngbygaard-banen','Forplejning tilpasset jeres ønsker','Fleksibelt program','Professionel tilrettelæggelse'] },
    { id:'ga2', titel:'VIP-arrangement',     besk:'Skræddersyet oplevelse for jeres vigtigste gæster.',                inkl:['Personlig service','Eksklusiv oplevelse','Tilpasset program','Præmier og diplomer'] },
    { id:'ga3', titel:'Kundearrangement',    besk:'Styrk relationen til jeres kunder med golf og netværk.',            inkl:['Golf for alle niveauer','Frokost og netværk','Professionel afholdelse','Fleksibel dato'] },
    { id:'ga4', titel:'Medarbejderarrangement', besk:'Giv jeres team en dag at huske — golf og god stemning.',          inkl:['Golf for alle niveauer','Teambuilding','Forplejning','Sociale aktiviteter'] },
    { id:'ga5', titel:'Møde + Golf',         besk:'Kombinér produktivt møde med golf.',                                inkl:['Mødelokale med AV-udstyr','Golf på banen','Forplejning fra Brasseriet','Fleksibel dagorden'] },
    { id:'ga6', titel:'Golfoplevelse',       besk:'Bliv introduceret til golf i trygge rammer.',                       inkl:['Introduktion til golf','Professionel vejledning','Udstyr til rådighed','Hyggelig stemning'] }
  ],

  sponsorFordele: [
    { ikon:'👁️',  titel:'Synlighed',       tekst:'Logo på bane, hjemmeside, app og ved alle arrangementer.' },
    { ikon:'🤝', titel:'Netværk',         tekst:'Adgang til eksklusive erhvervsarrangementer og sponsor-lounge.' },
    { ikon:'⛳', titel:'Golf & events',   tekst:'Greenfee-invitationer, turneringer og firmaarrangementer.' },
    { ikon:'📣', titel:'PR & omtale',    tekst:'Omtale i nyhedsbrev, sociale medier og lokal presse.' },
    { ikon:'🎯', titel:'Direkte adgang', tekst:'Mød beslutningstagere fra 100+ virksomheder i Aarhus-regionen.' },
    { ikon:'🏆', titel:'Prestige',       tekst:'Stærk associering med Lyngbygaard Golf og lokalt erhvervsliv.' }
  ],

  billeder: {
    hero:    './images/kenburns-01-golfbane.jpg',
    ek:      './images/kenburns-02-klubhus.jpg',
    arr:     './images/kenburns-03-golfspiller.jpg',
    klubhus: './images/kenburns-04-portraet.jpg',
    logo:    './images/lyg-logo-transparent.png'
  },

  /* ── Lokale motivationsbilleder pr. arrangement ──────────── */
  /* Bruges af popup og arrangements-kort. Billederne gemmes   */
  /* i ./images/arr/ — samme filnavn som arrangement-id.       */
  arrBilleder: {
    'e27-01': './images/kenburns-03-golfspiller.jpg',   /* SIM-Golf */
    'e27-02': './images/kenburns-03-golfspiller.jpg',   /* SIM-Golf */
    'e27-03': './images/kenburns-02-klubhus.jpg',       /* TrygFonden */
    'e27-04': './images/kenburns-04-portraet.jpg',      /* GNAGS */
    'e27-05': './images/kenburns-01-golfbane.jpg',      /* Rom */
    'e27-06': './images/kenburns-01-golfbane.jpg',      /* Tange Sø */
    'e27-07': './images/kenburns-01-golfbane.jpg',      /* Marbæk */
    'e27-08': './images/kenburns-02-klubhus.jpg',       /* Kæmpelejr */
    'e27-09': './images/kenburns-01-golfbane.jpg',      /* Barsebäck */
    'e27-10': './images/kenburns-04-portraet.jpg'       /* Afslutning */
  }
};

/* ================================================================
   10 OFFICIELLE ARRANGEMENTER SÆSON 2027
   Kilde: lyg.dk/erhverv/ — kun verificerede data.
   Manglende oplysninger er markeret "Information følger".
   ================================================================ */
const ARR_2027 = [
  {
    id: 'e27-01',
    dato: '2027-02-03',
    tid: 'Information følger',
    titel: 'SIM-Golf',
    sted: 'Information følger',
    type: 'Golf / Netværk',
    besk: 'Indoor golf på simulator. Netværk og konkurrence i trygge rammer — ideel til vinternetværk.',
    salgstekst: 'Oplev golfens spænding indendørs midt om vinteren. SIM-Golf giver dig den autentiske golffornemmelse på verdens bedste baner — uden kulde og uden kompromis på niveauet. Et perfekt sted at netværke og måle kræfter med kollegerne.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Golf_simulator.jpg/1280px-Golf_simulator.jpg',
    eksterneLinks: [],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-02',
    dato: '2027-03-03',
    tid: 'Information følger',
    titel: 'SIM-Golf',
    sted: 'Information følger',
    type: 'Golf / Netværk',
    besk: 'Anden runde med indoor golf på simulator. God mulighed for netværk inden udendørssæsonens start.',
    salgstekst: 'Anden chance for at vise hvad du er lavet af på simulatoren. Bring en kollega og oplev det fællesskab og den sportslige rivalisering, der gør SIM-Golf til et highlight i februar og marts.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/55/Golf_simulator.jpg/1280px-Golf_simulator.jpg',
    eksterneLinks: [],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-03',
    dato: '2027-03-09',
    tid: 'Information følger',
    titel: 'TrygFondens Familiehus på AUH, Skejby',
    sted: 'TrygFondens Familiehus, AUH Skejby',
    type: 'Netværk / Besøg',
    besk: 'Erhvervsklubbens besøg hos TrygFondens Familiehus på Aarhus Universitetshospital i Skejby.',
    salgstekst: 'TrygFondens Familiehus er et enestående sted, der støtter familier i krise. Kom med os på et autentisk besøg og hør om det arbejde, der gør en reel forskel — og se med egne øjne, hvad din virksomheds sociale engagement kan støtte op om.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/Aarhus_University_Hospital_at_N%C3%B8rrebrogade.jpg/1280px-Aarhus_University_Hospital_at_N%C3%B8rrebrogade.jpg',
    eksterneLinks: [
      { tekst: 'TrygFondens Familiehus', url: 'https://www.trygfonden.dk/familiehusetpaaauH' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-04',
    dato: '2027-04-02',
    tid: 'Information følger',
    titel: 'GNAGS-koncert med påhæng inkl. middag',
    sted: 'Information følger',
    type: 'Kultur / Socialt',
    besk: 'Aften med GNAGS-koncert og middag — en hyggelig og uformel oplevelse for erhvervsklubbens medlemmer.',
    salgstekst: 'GNAGS er et af Danmarks mest elskede rockbands med over 50 år på bagen. En aften med hits som "Hvid Vinter", god mad og godt selskab — det er erhvervsliv på den bedste måde. Tag din partner med til en uforglemmelig aften.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Concert_audience.jpg/1280px-Concert_audience.jpg',
    eksterneLinks: [
      { tekst: 'GNAGS officiel hjemmeside', url: 'https://www.gnags.dk' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-05',
    dato: '2027-04-17',
    datoSlut: '2027-04-20',
    tid: 'Information følger',
    titel: 'Rom, Marco Simone',
    sted: 'Marco Simone Golf & Country Club, Rom',
    type: 'Golfrejse',
    besk: 'Firedages golfrejse til Marco Simone Golf & Country Club i Rom — stedet for Ryder Cup 2023.',
    salgstekst: 'Spil på samme bane, der i 2023 husede Ryder Cup — Europas triumf i hjertet af Rom. Marco Simone Golf & Country Club er en historisk 18-hullers parklandsbane med panoramaudsigt over Tiberdalen. Forén eksklusiv golf med smagen af italiensk liv, kultur og gastronomi.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Ryder_Cup_2023_at_Marco_Simone.jpg/1280px-Ryder_Cup_2023_at_Marco_Simone.jpg',
    eksterneLinks: [
      { tekst: 'Marco Simone Golf & Country Club', url: 'https://www.marcosimone.it' },
      { tekst: 'Ryder Cup 2023 — officielt site', url: 'https://rydercup.com' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-06',
    dato: '2027-05-12',
    tid: 'Information følger',
    titel: 'Tange Sø',
    sted: 'Tange Sø',
    type: 'Golf / Natur',
    besk: 'Arrangement ved Tange Sø — Danmarks største indsø. Information om program og indhold følger.',
    salgstekst: 'Tange Sø er et unikt naturområde i hjertet af Jylland — smuk natur, frisk luft og ro. Et arrangement der kombinerer det uformelle og afslappende med gode samtaler og stærkt netværk. Program offentliggøres snart.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fd/Tange_S%C3%B8_Gudenaadalen.JPG/1280px-Tange_S%C3%B8_Gudenaadalen.JPG',
    eksterneLinks: [
      { tekst: 'Energimuseet ved Tange Sø', url: 'https://energimuseet.dk' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-07',
    dato: '2027-06-08',
    datoSlut: '2027-06-09',
    tid: 'Information følger',
    titel: 'Barsebäck',
    sted: 'Barsebäck Golf & Country Club, Sverige',
    type: 'Golfrejse',
    besk: 'Todages golftur til Barsebäck Golf & Country Club i Sverige — klassisk bane med fin atmosfære.',
    salgstekst: 'Barsebäck Golf & Country Club er en af Skandinaviens fineste golfklubber med to topbaner ved Øresunds kyststrækning. Kombinér en klassisk runde på den ikoniske Häckeberga-bane med et afslappet socialt program og god mad. Perfekt for den lille ekskursion over sundet.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Barseb%C3%A4ck_Resort.jpg/1280px-Barseb%C3%A4ck_Resort.jpg',
    eksterneLinks: [
      { tekst: 'Barsebäck Golf & Country Club', url: 'https://www.barseback.com' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-08',
    dato: '2027-09-07',
    datoSlut: '2027-09-08',
    tid: 'Information følger',
    titel: 'Esbjerg (Marbæk)',
    sted: 'Marbæk Golfklub, Esbjerg',
    type: 'Golfrejse',
    besk: 'Todages golftur til Marbæk Golfklub ved Esbjerg — links-golf med Vesterhavet som kulisse.',
    salgstekst: 'Marbæk er Danmarks svar på de store links-baner — sanddyner, klitter og Vesterhavet som spektakulær kulisse. En rå og autentisk golfoplevelse med udsigt til hav og himmel. To dage du sent glemmer, med godt kammeratskab og uforglemmelig natur.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/95/Marbaek_Golf_Club.jpg/1280px-Marbaek_Golf_Club.jpg',
    eksterneLinks: [
      { tekst: 'Esbjerg Golfklub – Marbæk', url: 'https://www.esbjerg-golfklub.dk' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-09',
    dato: '2027-10-08',
    tid: 'Information følger',
    titel: 'EK-Mesterskaber i Lyngbygaard',
    sted: 'Lyngbygaard Golf',
    type: 'Mesterskab',
    besk: 'Erhvervsklubbens eget mesterskab afholdes på hjemmebanen Lyngbygaard Golf. Hvem løfter trofæet i 2027?',
    salgstekst: 'Hvem er Erhvervsklubbens bedste golfer i 2027? Mød konkurrencen på hjemmebanen og kæmp om ærens trofæ. EK-Mesterskaberne er årets sportslige højdepunkt — seriøs konkurrence i festlig stemning på den smukke Lyngbygaard-bane.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Lyngbygaard_Golf_aerial.jpg/1280px-Lyngbygaard_Golf_aerial.jpg',
    eksterneLinks: [
      { tekst: 'Lyngbygaard Golf', url: 'https://www.lyngbygaard.dk' }
    ],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  },
  {
    id: 'e27-10',
    dato: '2027-11-26',
    tid: 'Information følger',
    titel: 'Julefrokost',
    sted: 'Information følger',
    type: 'Socialt arrangement',
    besk: 'Årets afsluttende julefrokost for Lyngbygaard Erhvervsklub. En hyggelig og festlig aften der markerer årets afslutning.',
    salgstekst: 'Afslut sæsonen med stil. Julefrokosten samler erhvervsklubbens medlemmer til årets store hyggelige sammenkomst — god mad, gode vine og varme stemninger. En aften der sætter punktum for et fantastisk 2027.',
    billede: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Danish_julefrokost.jpg/1280px-Danish_julefrokost.jpg',
    eksterneLinks: [],
    maks: null,
    frist: null,
    pris: 'Information følger',
    aaben: true,
    status: 'aktiv'
  }
];

/* Arkiv 2026 */
const ARR_ARKIV_2026 = [
  { id:'a1',  dato:'2026-02-04', titel:'Høj Sol over Aarhus',         sted:'Hermans, Tivoli Friheden',                type:'Koncert / netværk',   maks:80,  status:'afholdt' },
  { id:'a2',  dato:'2026-03-04', titel:'SIM Golf (1)',                 sted:'Golfarena Aarhus',                        type:'Golf / netværk',      maks:24,  status:'afholdt' },
  { id:'a3',  dato:'2026-03-18', titel:'SIM Golf (2)',                 sted:'Golfarena Aarhus',                        type:'Golf / netværk',      maks:24,  status:'afholdt' },
  { id:'a4',  dato:'2026-03-24', titel:'Byudvikling & Bajere',         sted:'Aarhus',                                  type:'Netværksarrangement', maks:50,  status:'afholdt' },
  { id:'a5',  dato:'2026-04-22', titel:'Hjemmekamp mod Himmerland BC', sted:'Lyngbygaard Golf',                        type:'Venskabskamp',        maks:40,  status:'afholdt' },
  { id:'a6',  dato:'2026-05-01', titel:'Udlandsrejse — Skotland',      sted:'Skotland',                                type:'Golfrejse',           maks:20,  status:'afholdt' },
  { id:'a7',  dato:'2026-06-02', titel:'Tysklandstur',                 sted:'Timmendorfer Strand',                     type:'Golfrejse',           maks:20,  status:'afholdt' },
  { id:'a8',  dato:'2026-08-14', titel:'Danish Golf Championship',     sted:'Great Northern',                          type:'Golfoplevelse',       maks:30,  status:'afholdt' },
  { id:'a9',  dato:'2026-09-01', titel:'Jyllandstur',                  sted:'Nordvestjysk & Holstebro Golfklub',       type:'Golfrejse',           maks:24,  status:'afholdt' },
  { id:'a10', dato:'2026-10-09', titel:'EK-Mesterskaberne',            sted:'Silkeborg Ry Golfklub',                   type:'Mesterskab',          maks:48,  status:'afholdt' },
  { id:'a11', dato:'2026-11-20', titel:'Julefrokost & Gokart',         sted:'Racehall Aarhus',                         type:'Socialt arrangement', maks:60,  status:'afholdt' }
];

/* ================================================================
   STORAGE
   ================================================================ */
const DB = {
  get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) { console.warn('[DB]', e); } },
  del: k => localStorage.removeItem(k)
};

/* ================================================================
   API-KALD
   ================================================================ */
async function scriptFetch(body) {
  const url = CONFIG.scriptUrl;
  if (!url || url.startsWith('INDSÆT')) throw new Error('Apps Script URL ikke konfigureret');
  const resp = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, token: CONFIG.requestToken })
  });
  if (!resp.ok) throw new Error('Serverfejl: ' + resp.status);
  return resp.json();
}

async function scriptGet(params) {
  const url = CONFIG.scriptUrl;
  if (!url || url.startsWith('INDSÆT')) throw new Error('Apps Script URL ikke konfigureret');
  const qs = new URLSearchParams({ ...params, token: CONFIG.requestToken });
  const resp = await fetch(url + '?' + qs);
  if (!resp.ok) throw new Error('Serverfejl: ' + resp.status);
  return resp.json();
}

async function adminFetch(body) {
  const token = DB.get('ek_admin_token');
  if (!token) throw new Error('Ikke logget ind som admin');
  return scriptFetch({ ...body, adminToken: token });
}

/* ================================================================
   HJÆLPEFUNKTIONER
   ================================================================ */
function esc(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function datoStr(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('da-DK', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
}

function datoKort(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('da-DK', { day:'numeric', month:'short' });
}

function dageHidtil(iso) {
  const nu = new Date();
  const maal = new Date(iso + 'T12:00:00');
  return Math.ceil((maal - nu) / 86400000);
}

function naestArr() {
  const idag = new Date().toISOString().slice(0,10);
  const arr = hentAktiveArr();
  return arr.find(a => a.dato >= idag && a.status !== 'aflyst') || null;
}

function hentAktiveArr() {
  const backend = DB.get('ek_arr_backend');
  const base = (backend && Array.isArray(backend) && backend.length)
    ? backend
    : ARR_2027.filter(a => a.status === 'aktiv');
  // Merge promo-overlay (billede, salgstekst, eksterneLinks redigeret via admin)
  const overlay = DB.get('ek_arr_promo') || {};
  if (!Object.keys(overlay).length) return base;
  return base.map(a => {
    if (!overlay[a.id]) return a;
    return { ...a, ...overlay[a.id] };
  });
}

function hentTilmeldinger() {
  return DB.get('ek_tilm') || [];
}

function erTilmeldt(arrId, email) {
  const tilm = hentTilmeldinger();
  return tilm.some(t => t.arrId === arrId && t.email === email && t.status !== 'afmeldt');
}

function brugerEmail() {
  const info = DB.get('ek_bruger');
  return info?.email || '';
}

/* ================================================================
   ROUTER & NAVIGATION
   ================================================================ */
// v9.5.2: Navigationsmenuen viser: forside | kalender | golfarr | om | kontakt
// Dormant sider (kode bevaret, ikke i menu): tilmelding, sponsor, nyheder
const SIDER = ['forside','kalender','tilmelding','om','golfarr','sponsor','nyheder','kontakt','admin','mere'];
let aktivSide = 'forside';

function navTil(side, params = {}) {
  aktivSide = side;
  const mc = document.getElementById('main-content');
  if (!mc) return;

  // Scroll til top
  window.scrollTo(0,0);

  // Opdater bottom-nav og top-nav active state
  document.querySelectorAll('#bottom-nav .nav-item').forEach(b => {
    b.classList.toggle('active', b.dataset.side === side);
  });
  document.querySelectorAll('#top-nav .tn-link').forEach(b => {
    b.classList.toggle('aktiv', b.dataset.side === side);
  });

  // Render side
  const fns = {
    forside:    pgForside,
    kalender:   pgKalender,
    tilmelding: pgTilmelding,
    om:         pgOm,
    golfarr:    pgGolf,
    sponsor:    pgSponsor,
    nyheder:    pgNyheder,
    kontakt:    pgKontakt,
    admin:      pgAdmin,
    mere:       pgMere
  };
  mc.innerHTML = '';
  if (fns[side]) {
    mc.innerHTML = fns[side](params);
    efterRender(side, params);
  }
  opdaterInfoBjaelke();
}

function efterRender(side, params) {
  if (side === 'tilmelding') {
    if (params.id) {
      const sel = document.getElementById('tilm-arr-select');
      if (sel) sel.value = params.id;
      opdaterTilmeldFormular(params.id);
    }
  }
  if (side === 'kalender') {
    hentTilmeldtStatus();
  }
  if (side === 'admin') {
    checkAdminLogin();
    // Auto-hent kommunikations-data hvis vi er på kommunikationspanelet
    setTimeout(() => {
      const aktPanel = document.querySelector('.ad-panel[style*="block"]');
      if (aktPanel && aktPanel.id === 'ad-komm') _bindKommEvents();
    }, 300);
  }
  if (side === 'forside') {
    hentForsideTilmelding();
    setTimeout(heroInit, 100);
  }
  // v9.5.2: EK Golf — hent kommende golfarrangementer asynkront
  if (side === 'golfarr') {
    hentGolfArrListe();
  }
}

/* ================================================================
   EK GOLF — hent kommende golfarrangementer (v9.5.2)
   ================================================================ */
/* v9.5.4: Er arrangementet et golfarrangement? (type/titel fra den fælles kalender) */
function erGolfArr(a) {
  const type  = (a.type  || '').toLowerCase();
  const titel = (a.titel || '').toLowerCase();
  return type.includes('golf') || type.includes('mesterskab') ||
         titel.includes('golf') || titel.includes('mesterskab');
}

/* v9.5.4: Tilmeldingsstatus — viser KUN det, der er bekræftet.
   Fuldt        → kun når backend bekræfter kapacitet (maks > 0) og tilmeldte >= maks
   Åbner senere → tilmelding er ikke åbnet (aaben === false)
   Ukendt       → ingen markering (hverken Fuldt eller ledigt) */
function golfStatusHtml(a, live) {
  if (a.aaben === false) return '<span class="golf-kort-status senere">Tilmelding åbner senere</span>';
  if (live && live.ok && Number(live.maks) > 0 && Number.isFinite(Number(live.tilmeldt))) {
    const maks = Number(live.maks), tilm = Number(live.tilmeldt);
    if (tilm >= maks) return '<span class="golf-kort-status fuldt">Fuldt</span>';
    return `<span class="golf-kort-status ledigt">${maks - tilm} ledig${maks - tilm !== 1 ? 'e' : ''}</span>`;
  }
  return '';
}

async function hentGolfArrListe() {
  const el = document.getElementById('golf-arr-liste');
  if (!el) return;
  try {
    const idag = new Date().toISOString().slice(0, 10);
    const golfArr = hentAktiveArr()
      .filter(a => a.dato >= idag && a.status !== 'aflyst' && erGolfArr(a))
      .sort((x, y) => (x.dato < y.dato ? -1 : x.dato > y.dato ? 1 : 0));

    if (!golfArr.length) {
      el.innerHTML = `<p class="ingen-arr-tekst">Ingen kommende golfarrangementer — se <button class="tekst-link" onclick="navTil('kalender')">hele kalenderen</button>.</p>`;
      return;
    }
    el.innerHTML = golfArr.map(a => {
      const d = new Date(a.dato + 'T12:00:00');
      const dag = String(d.getDate()).padStart(2, '0');
      const mdr = d.toLocaleDateString('da-DK', { month: 'short' }).replace('.', '').toUpperCase();
      const under = (a.sted && a.sted !== a.titel) ? a.sted : (a.type || '');
      return `
<button type="button" class="golf-kort" onclick="navTil('kalender',{id:'${esc(a.id)}'})" aria-label="${esc(a.titel)}, ${esc(datoKort(a.dato))}. Læs mere">
  <span class="golf-kort-dato"><strong>${dag}</strong><span>${mdr}</span></span>
  <span class="golf-kort-info">
    <span class="golf-kort-titel">${esc(a.titel)}</span>
    ${under ? `<span class="golf-kort-sub">${esc(under)}</span>` : ''}
    <span class="golf-kort-bund">
      <span class="golf-kort-laes">Læs mere</span>
      <span class="golf-kort-status-wrap" data-arr="${esc(a.id)}">${golfStatusHtml(a, null)}</span>
    </span>
  </span>
  <svg class="golf-kort-pil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>
</button>`;
    }).join('');

    /* Bekræftet pladsstatus fra backend — fejl/ukendt = ingen markering */
    if (CONFIG.scriptUrl && !CONFIG.scriptUrl.startsWith('INDSÆT')) {
      golfArr.filter(a => a.aaben !== false).forEach(a => {
        scriptGet({ handling: 'getPladsstatus', arrId: a.id }).then(r => {
          const wrap = el.querySelector(`.golf-kort-status-wrap[data-arr="${CSS.escape(a.id)}"]`);
          if (wrap) wrap.innerHTML = golfStatusHtml(a, r);
        }).catch(() => {});
      });
    }
  } catch(e) {
    el.innerHTML = `<p class="ingen-arr-tekst">Kalender utilgængelig — <button class="tekst-link" onclick="navTil('kalender')">prøv kalenderen</button>.</p>`;
  }
}

/* ================================================================
   INFORMATIONSBJÆLKE
   ================================================================ */
function opdaterInfoBjaelke(override) {
  const el = document.getElementById('info-bjaelke');
  if (!el) return;

  // Prioritér: override > Sheets-config (ek_infobjaelke) > næste arrangement
  const sheetsKonfig = override || DB.get('ek_infobjaelke');
  if (sheetsKonfig && sheetsKonfig.vis !== false && sheetsKonfig.besked) {
    const farve = sheetsKonfig.farve || 'guld';
    const farveMap = { guld:'var(--g)', grøn:'#22c55e', rød:'#ef4444', blå:'#3b82f6' };
    el.style.display = 'flex';
    el.style.borderBottom = `2px solid ${farveMap[farve]||'var(--g)'}`;
    el.innerHTML = `<div class="ib-inner"><span class="ib-tekst">${esc(sheetsKonfig.besked)}</span></div>`;
    return;
  }

  // Fallback: næste arrangement
  const arr = naestArr();
  if (!arr) { el.style.display = 'none'; return; }
  const dage = dageHidtil(arr.dato);
  const dageTekst = dage === 0 ? 'I DAG' : dage === 1 ? 'OM 1 DAG' : `OM ${dage} DAGE`;
  el.style.display = 'flex';
  el.style.borderBottom = '';
  el.innerHTML = `
    <div class="ib-inner" onclick="navTil('kalender')">
      <span class="ib-label">NÆSTE ARRANGEMENT</span>
      <span class="ib-sep">·</span>
      <span class="ib-titel">${esc(arr.titel)}</span>
      <span class="ib-sep">·</span>
      <span class="ib-dato">${datoKort(arr.dato)}</span>
      <span class="ib-badge">${dageTekst}</span>
    </div>`;
}

async function hentInfoBjaelkeFraSheets() {
  try {
    const r = await scriptGet({ handling:'getInfoBjaelke' });
    if (r.ok && r.konfig) {
      DB.set('ek_infobjaelke', r.konfig);
      opdaterInfoBjaelke();
    }
  } catch(e) { /* silent — brug lokalt cached */ }
}

/* ================================================================
   FORSIDE — v8.9.1
   ================================================================ */
function pgForside(params = {}) {
  const naest = naestArr();
  const arr = hentAktiveArr();
  const idag = new Date().toISOString().slice(0,10);
  const kommende = arr.filter(a => a.dato >= idag).slice(0,4);

  /* Ken Burns hero — 4 billeder i rækkefølge 01→04, 4 sek. pr. slide */
  const heroBilleder = [
    CONFIG.billeder.hero,    /* 01 — golfbane */
    CONFIG.billeder.ek,      /* 02 — klubhus  */
    CONFIG.billeder.arr,     /* 03 — golfspiller */
    CONFIG.billeder.klubhus  /* 04 — portræt  */
  ];

  return `
<div class="side-forside">

  <!-- ══ HERO (Ken Burns 4-foto slideshow) ══ -->
  <div class="hero-wrap" id="hero-wrap">
    <div class="hero-slides" id="hero-slides">
      ${heroBilleder.map((src, i) => `
      <div class="hero-slide ${i===0?'aktiv':''}" style="background-image:url('${src}')" aria-hidden="${i!==0}"></div>`).join('')}
    </div>
    <div class="hero-gradient"></div>
    <div class="hero-content">
      <div class="hero-logo-wrap">
        <img src="${CONFIG.billeder.logo}" alt="Lyngbygaard Golf logo" class="hero-logo" onerror="this.style.display='none'">
      </div>
      <p class="hero-eyebrow">LYNGBYGAARD GOLF · ERHVERVSKLUBBEN</p>
      <h1 class="hero-titel-serif">MERE END GOLF</h1>
      <p class="hero-tagline">Stærke relationer. Nye muligheder. Fælles oplevelser.</p>
      <div class="hero-cta-gruppe">
        <button class="hero-cta-p" onclick="navTil('kalender')">Arrangementer 2027</button>
        <button class="hero-cta-s" onclick="navTil('om')">Bliv en del af netværket</button>
      </div>
    </div>
    <div class="hero-prikker" id="hero-prikker">
      ${heroBilleder.map((_,i) => `<button class="hero-prik ${i===0?'aktiv':''}" onclick="heroSkift(${i})" aria-label="Billede ${i+1}"></button>`).join('')}
    </div>
  </div>

  <!-- PC-layout: næste arr + kommende side om side -->
  <div class="forside-pc-grid">

    <!-- Næste arrangement — PRIMÆR CTA -->
    <div class="naest-arr-kolonne">
      ${naest ? `
      <div class="naest-arr-banner" onclick="navTil('kalender',{id:'${naest.id}'})">
        <div class="nab-top">
          <span class="nab-label">NÆSTE ARRANGEMENT</span>
          <span class="nab-badge">${(() => { const d = dageHidtil(naest.dato); return d === 0 ? 'I DAG' : d === 1 ? 'OM 1 DAG' : `OM ${d} DAGE`; })()}</span>
        </div>
        <h2 class="nab-titel">${esc(naest.titel)}</h2>
        <div class="nab-meta">
          <span class="nab-meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            ${datoStr(naest.dato)}
          </span>
          ${naest.tid && naest.tid !== 'Information følger' ? `<span class="nab-meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            ${esc(naest.tid)}
          </span>` : ''}
          ${naest.sted && naest.sted !== 'Information følger' ? `<span class="nab-meta-item">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
            ${esc(naest.sted)}
          </span>` : ''}
        </div>
        <p class="nab-besk">${esc(naest.besk)}</p>
        <div class="nab-cta-wrap">
          <button class="knap-p nab-cta" onclick="event.stopPropagation();navTil('tilmelding',{id:'${naest.id}'})">Tilmeld dig</button>
          <button class="knap-sek nab-info" onclick="event.stopPropagation();navTil('kalender',{id:'${naest.id}'})">Læs mere</button>
        </div>
      </div>` : `
      <div class="naest-arr-banner ingen-arr">
        <p class="nab-label">SÆSON 2027</p>
        <h2 class="nab-titel">10 arrangementer klar</h2>
        <button class="knap-p" onclick="navTil('kalender')">Se årskalender</button>
      </div>`}
    </div>

    <!-- Kommende arrangementer (mini-liste) -->
    <div class="kommende-kolonne">
      <div class="forside-sek kommende-sek">
        <h2 class="sek-h">Årskalender 2027</h2>
        <div class="mini-arr-liste">
          ${kommende.map(a => `
          <div class="mini-arr-kort ${naest && a.id === naest.id ? 'naest-fremhaevet' : ''}" onclick="navTil('kalender',{id:'${a.id}'})">
            <div class="mak-dato">
              <span class="mak-dag">${new Date(a.dato+'T12:00:00').getDate()}</span>
              <span class="mak-mdr">${new Date(a.dato+'T12:00:00').toLocaleDateString('da-DK',{month:'short'})}</span>
            </div>
            <div class="mak-info">
              <strong class="mak-titel">${esc(a.titel)}</strong>
              <span class="mak-type">${esc(a.type)}</span>
            </div>
            <svg class="mak-pil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>`).join('')}
        </div>
        <button class="knap-sek full-w" onclick="navTil('kalender')">Se alle 10 arrangementer</button>
      </div>
    </div>

  </div><!-- /forside-pc-grid -->

  <!-- Premium guldbølge separator -->
  <div class="hero-gold-wave" aria-hidden="true">
    <svg viewBox="0 0 1440 60" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M0,30 C240,55 480,5 720,30 C960,55 1200,5 1440,30 L1440,60 L0,60 Z" fill="rgba(184,151,58,0.13)"/>
      <path d="M0,40 C200,20 400,55 720,38 C1000,22 1200,52 1440,40 L1440,60 L0,60 Z" fill="rgba(184,151,58,0.07)"/>
    </svg>
  </div>

  <!-- Kompakte genveje — 3 primære indgange med premium guldbaggrunde -->
  <div class="forside-genveje">
    <button class="forside-genvej genvej-kalender" onclick="navTil('kalender')">
      <span class="forside-genvej-ikon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
      </span>
      <span class="genvej-label">Årskalender</span>
      <span class="genvej-sub">10 arrangementer</span>
    </button>
    <button class="forside-genvej genvej-netvaerk" onclick="navTil('om')">
      <span class="forside-genvej-ikon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
      </span>
      <span class="genvej-label">Erhvervsnetværk</span>
      <span class="genvej-sub">100+ virksomheder</span>
    </button>
    <button class="forside-genvej genvej-company" onclick="navTil('golfarr')">
      <span class="forside-genvej-ikon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>
      </span>
      <span class="genvej-label">Company Day</span>
      <span class="genvej-sub">Book jeres dag</span>
    </button>
  </div>

  <!-- Erhvervsnetværk — mørkegrøn premium sektion -->
  <div class="ek-net-sek">
    <div class="ek-net-corner tl"></div><div class="ek-net-corner tr"></div>
    <div class="ek-net-corner bl"></div><div class="ek-net-corner br"></div>
    <div class="ek-net-layout">
      <img src="${CONFIG.billeder.ek}" alt="Erhvervsnetværk" class="ek-net-foto" onerror="this.style.display='none'">
      <div class="ek-net-tekst">
        <h2 class="ek-net-h">Stærke relationer.<br><span class="guld-tekst">Nye muligheder.</span></h2>
        <p class="ek-net-p">Over 100 virksomheder samlet i ét stærkt erhvervsnetværk på Lyngbygaard.</p>
        <div class="ek-net-virk-chips">
          <span class="ek-net-virk-chip">Grundfos</span>
          <span class="ek-net-virk-chip">Rambøll</span>
          <span class="ek-net-virk-chip">Norlys</span>
          <span class="ek-net-virk-chip">PFA Pension</span>
          <span class="ek-net-virk-chip">+96 mere</span>
        </div>
        <button class="knap-p" onclick="navTil('om')" style="margin-top:1rem">Se erhvervsnetværket →</button>
      </div>
    </div>
  </div>

  <!-- Ugens virksomheder — roterer hver mandag -->
  ${(() => {
    const ugensVirk = hentUgensVirksomheder(4);
    if (!ugensVirk.length) return '';
    return `<div class="ugens-virk-sek">
      <div class="ugens-virk-hd">
        <span class="ugens-virk-label">UGENS MEDLEMMER</span>
        <span class="ugens-virk-note">Roterer hver mandag</span>
      </div>
      <div class="ugens-virk-grid">
        ${ugensVirk.map(m => {
          const navn = typeof m === 'string' ? m : m.navn;
          const url  = typeof m === 'string' ? '' : (m.url || '');
          const bogstav = navn ? navn.charAt(0).toUpperCase() : '?';
          if (url && url.startsWith('http')) {
            return `<a href="${esc(url)}" target="_blank" rel="noopener" class="ugens-virk-kort">
              <span class="ugens-virk-initial">${esc(bogstav)}</span>
              <span class="ugens-virk-navn">${esc(navn)}</span>
              <svg class="ugens-virk-pil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>`;
          }
          return `<div class="ugens-virk-kort">
            <span class="ugens-virk-initial">${esc(bogstav)}</span>
            <span class="ugens-virk-navn">${esc(navn)}</span>
          </div>`;
        }).join('')}
      </div>
      <button class="knap-sek full-w" onclick="navTil('om')" style="margin-top:.75rem">Se alle ${hentMedlemsvirksomheder().length} virksomheder</button>
    </div>`;
  })()}

  <!-- Push-notifikationer (kun hvis konfigureret) -->
  <div id="push-sektion" style="display:none" class="forside-sek push-sek">
    <h2 class="sek-h">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
      Push-notifikationer
    </h2>
    <p class="sek-p">Bliv automatisk informeret om nye arrangementer, påmindelser og ændringer — direkte på din telefon.</p>
    <div id="push-status-vis"></div>
    <button class="knap-sek" id="push-knap" onclick="togglePush()">Aktiver notifikationer</button>
  </div>

  <!-- Footer -->
  <footer class="app-footer">
    <div class="footer-inner">
      <div class="footer-logo-blok">
        <img src="${CONFIG.billeder.logo}" alt="LYG" class="footer-logo-img" onerror="this.style.display='none'">
        <span class="footer-klub-navn">LYG Erhvervsklub</span>
      </div>
      <div class="footer-info-blok">
        <span>${esc(CONFIG.adresse)}</span>
        <span><a href="tel:${CONFIG.telefon}">${esc(CONFIG.telefon)}</a> · <a href="mailto:${CONFIG.email}">${esc(CONFIG.email)}</a></span>
        <span><a href="${CONFIG.website}" target="_blank" rel="noopener">lyg.dk</a></span>
      </div>
      <div class="footer-credit-blok">
        <span>Udviklet af <a href="https://nordic-operations.dk" target="_blank" rel="noopener">Nordic Operations</a></span>
        <span class="footer-ver">v9.5.4</span>
      </div>
    </div>
  </footer>
</div>`;
}

/* Ken Burns slideshow-controller */
let _heroTimer = null;
let _heroAktiv = 0;

function heroInit() {
  if (_heroTimer) clearInterval(_heroTimer);
  _heroAktiv = 0;
  _heroTimer = setInterval(() => heroSkift((_heroAktiv + 1) % 4), 4000);
}

function heroSkift(idx) {
  _heroAktiv = idx;
  document.querySelectorAll('.hero-slide').forEach((el, i) => {
    el.classList.toggle('aktiv', i === idx);
    el.setAttribute('aria-hidden', i !== idx);
  });
  document.querySelectorAll('.hero-prik').forEach((el, i) => {
    el.classList.toggle('aktiv', i === idx);
  });
}


function toggleTourArr(id) {
  const det = document.getElementById('tour-det-' + id);
  if (!det) return;
  const åben = det.style.display !== 'none';
  // Luk alle andre
  document.querySelectorAll('[id^="tour-det-"]').forEach(el => { el.style.display = 'none'; });
  document.querySelectorAll('.tour-arr').forEach(el => el.classList.remove('valgt'));
  if (!åben) {
    det.style.display = 'block';
    const row = document.getElementById('arr-' + id);
    if (row) { row.classList.add('valgt'); row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
  }
}

function hentForsideTilmelding() {
  // Vis push-sektion kun hvis CF Worker er konfigureret
  const pushSek = document.getElementById('push-sektion');
  if (pushSek && CONFIG.pushWorkerUrl && !CONFIG.pushWorkerUrl.startsWith('INDSÆT')) {
    pushSek.style.display = 'block';
    opdaterPushKnap();
  }
  // Start Animated Lower Third
  lowerThirdInit();
}

/* Animated Lower Third — vises én gang ved app-start (mobil/tablet) */
let _ltVist = false;
function lowerThirdInit() {
  // Kun mobil/tablet (skjult via CSS på pc), kun én gang per session
  if (_ltVist || window.matchMedia('(min-width:1024px)').matches) return;
  const naest = naestArr();
  if (!naest) return;
  _ltVist = true;
  const dage = dageHidtil(naest.dato);
  const dagTekst = dage === 0 ? 'I DAG' : dage === 1 ? 'OM 1 DAG' : `OM ${dage} DAGE`;
  const lt = document.createElement('div');
  lt.className = 'lower-third';
  lt.id = 'lower-third';
  lt.innerHTML = `
    <div class="lt-indre">
      <div class="lt-stripe"></div>
      <div class="lt-tekst">
        <span class="lt-label">NÆSTE ARRANGEMENT · <strong>${dagTekst}</strong></span>
        <span class="lt-titel">${esc(naest.titel)}</span>
      </div>
      <button class="lt-luk" onclick="document.getElementById('lower-third')?.remove()" aria-label="Luk">×</button>
    </div>`;
  document.body.appendChild(lt);
  // Fjern automatisk efter 7 sekunder
  setTimeout(() => { const el = document.getElementById('lower-third'); if (el) el.style.opacity = '0'; setTimeout(() => { document.getElementById('lower-third')?.remove(); }, 500); }, 7000);
}

/* ================================================================
   KALENDER
   ================================================================ */
function pgKalender(params = {}) {
  const arr = hentAktiveArr();
  const tilm = hentTilmeldinger();
  const email = brugerEmail();
  const idag = new Date().toISOString().slice(0,10);
  const kommende = arr.filter(a => a.dato >= idag).sort((a,b) => a.dato.localeCompare(b.dato));
  const afholdte = arr.filter(a => a.dato < idag).sort((a,b) => b.dato.localeCompare(a.dato));

  const naestId = naestArr()?.id;

  return `
<div class="side-kalender">

  <!-- Premium dark green header -->
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>Årskalender <span class="guld-tekst">2027</span></h1>
    <p>10 arrangementer — golf, netværk og oplevelser</p>
  </div>

  <!-- Tour Design kalender -->
  <div class="tour-kal">
    <div class="tour-kal-hd">
      <span class="tour-kal-sæson">SÆSON 2027</span>
      <span class="tour-kal-antal">${kommende.length} kommende</span>
    </div>

    ${kommende.map(a => {
    const dage = dageHidtil(a.dato);
    const tilmeldt = email && erTilmeldt(a.arrId || a.id, email);
    const fristen = a.frist && new Date().toISOString().slice(0,10) > a.frist;
    const erNaest = a.id === naestId;
    const datoObj = new Date(a.dato+'T12:00:00');
    const typeKlasse = a.type && a.type.toLowerCase().includes('golf') ? 'golf' : a.type && a.type.toLowerCase().includes('netværk') ? 'netvaerk' : 'oplevelse';
    return `
    <div class="tour-arr ${erNaest ? 'naest' : ''} ${params.id === a.id ? 'valgt' : ''}" id="arr-${a.id}" onclick="toggleTourArr('${esc(a.id)}')">
      <div class="tour-dato-boks">
        <span class="tour-dato-dag">${datoObj.getDate()}</span>
        <span class="tour-dato-mdr">${datoObj.toLocaleDateString('da-DK',{month:'short'}).toUpperCase()}</span>
      </div>
      <div class="tour-type-stripe ${typeKlasse}"></div>
      <div class="tour-arr-info">
        <span class="tour-arr-type">${esc(a.type)}</span>
        <h3 class="tour-arr-titel">${esc(a.titel)}</h3>
        ${a.sted && a.sted !== 'Information følger' ? `<span class="tour-arr-sted">${esc(a.sted)}</span>` : ''}
      </div>
      <div class="tour-arr-højre">
        ${erNaest ? `<span class="tour-ned-badge">NÆSTE</span>` : ''}
        ${dage >= 0 && dage <= 7 && !erNaest ? `<span class="tour-ned-badge" style="background:var(--p3)">${dage===0?'I DAG':`${dage}D`}</span>` : ''}
        ${tilmeldt ? `<span class="tour-tilmeldt-mark">✓</span>` : ''}
        <svg class="tour-arr-pil" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
    </div>

    <div class="tour-arr-detalje" id="tour-det-${a.id}" style="display:none">
      ${a.billede ? `<div class="tour-det-billede"><img src="${a.billede}" alt="${esc(a.titel)}" loading="lazy" onerror="this.parentNode.style.display='none'"></div>` : ''}
      ${a.salgstekst ? `<p class="tour-det-salgstekst">${esc(a.salgstekst)}</p>` : ''}
      <p class="tour-det-besk">${esc(a.besk)}</p>
      <div class="tour-det-meta">
        ${a.tid && a.tid !== 'Information følger' ? `<span class="tour-det-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>${esc(a.tid)}</span>` : ''}
        ${a.maks ? `<span class="tour-det-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>Maks ${a.maks}</span>` : ''}
        ${a.datoSlut ? `<span class="tour-det-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>Til ${datoKort(a.datoSlut)}</span>` : ''}
        ${a.pris && a.pris !== 'Information følger' ? `<span class="tour-det-item"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>${esc(a.pris)}</span>` : ''}
      </div>
      ${a.frist ? `<div class="ak-frist ${fristen?'frist-udloebet':''}">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
        ${fristen ? 'Tilmeldingsfrist udløbet' : `Tilmeldingsfrist: ${datoStr(a.frist)}`}
      </div>` : ''}
      <div class="tour-det-knapper">
        ${tilmeldt ? `
          <span class="tilmeldt-badge">✓ Tilmeldt</span>
          <button class="knap-sek sm" onclick="event.stopPropagation();visAfmeldDialog('${esc(a.id)}','${esc(a.titel)}')">Afmeld</button>
        ` : fristen ? `
          <span class="frist-badge">Tilmelding lukket</span>
        ` : a.aaben === true ? `
          <button class="knap-p" onclick="event.stopPropagation();navTil('tilmelding',{id:'${esc(a.id)}'})">Tilmeld dig</button>
        ` : `
          <span class="frist-badge">Information følger</span>
        `}
        <button class="knap-sek sm" onclick="event.stopPropagation();tilfoejKalender('${esc(a.id)}')">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          Kalender
        </button>
      </div>
      ${a.eksterneLinks && a.eksterneLinks.length ? `<div class="tour-det-ext-links">${a.eksterneLinks.map(l=>`<a class="tour-det-ext-link" href="${l.url}" target="_blank" rel="noopener" onclick="event.stopPropagation()">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        ${l.tekst}</a>`).join('')}</div>` : ''}

      <div id="afmeld-dialog-${a.id}" class="afmeld-dialog" style="display:none">
        <p>Bekræft afmelding fra <strong>${esc(a.titel)}</strong>?</p>
        <div style="display:flex;gap:.5rem;margin-top:.75rem">
          <button class="knap-p sm" onclick="gennemfoerAfmelding('${esc(a.id)}')">Ja, afmeld mig</button>
          <button class="knap-sek sm" onclick="document.getElementById('afmeld-dialog-${a.id}').style.display='none'">Annuller</button>
        </div>
        <div id="afmeld-status-${a.id}" class="form-status mt1"></div>
      </div>
    </div>`;
  }).join('')}

  </div><!-- /tour-kal -->

  ${afholdte.length ? `
  <div class="arkiv-sek">
    <h2 class="sek-h" style="margin-top:2rem;padding:0 1rem">Afholdte arrangementer 2027</h2>
    <div class="tour-kal" style="margin-top:.5rem">
    ${afholdte.map(a=>`
    <div class="tour-arr arkiv" onclick="this.querySelector('.tour-arr-detalje-ark') && (this.querySelector('.tour-arr-detalje-ark').style.display = this.querySelector('.tour-arr-detalje-ark').style.display==='none'?'block':'none')">
      <div class="tour-dato-boks" style="opacity:.5">
        <span class="tour-dato-dag">${new Date(a.dato+'T12:00:00').getDate()}</span>
        <span class="tour-dato-mdr">${new Date(a.dato+'T12:00:00').toLocaleDateString('da-DK',{month:'short'}).toUpperCase()}</span>
      </div>
      <div class="tour-type-stripe" style="background:rgba(184,151,58,.25)"></div>
      <div class="tour-arr-info">
        <span class="tour-arr-type" style="opacity:.6">${esc(a.type)}</span>
        <h3 class="tour-arr-titel" style="opacity:.7">${esc(a.titel)}</h3>
        ${a.sted && a.sted !== 'Information følger' ? `<span class="tour-arr-sted" style="opacity:.5">${esc(a.sted)}</span>` : ''}
      </div>
      <div class="tour-arr-højre">
        <span class="ak-afholdt-badge">Afholdt</span>
      </div>
    </div>`).join('')}
    </div>
  </div>` : ''}

  <div class="tidl-arr-link">
    <button class="knap-sek" onclick="visTidligereArr()">Se tidligere arrangementer (2026)</button>
    <div id="tidl-arr-vis"></div>
  </div>
</div>`;
}

function visTidligereArr() {
  const el = document.getElementById('tidl-arr-vis');
  if (!el) return;
  if (el.innerHTML) { el.innerHTML = ''; return; }
  el.innerHTML = `
    <h3 class="sek-h" style="margin-top:1.5rem">Arrangementer 2026</h3>
    ${ARR_ARKIV_2026.map(a=>`
    <div class="arr-kort arkiv-kort">
      <div class="ak-top">
        <div class="ak-dato-boks arkiv-dato">
          <span class="ak-dag">${new Date(a.dato+'T12:00:00').getDate()}</span>
          <span class="ak-mdr">${new Date(a.dato+'T12:00:00').toLocaleDateString('da-DK',{month:'short'})}</span>
        </div>
        <div class="ak-info">
          <span class="ak-type-badge muted-badge">${esc(a.type)}</span>
          <h2 class="ak-titel">${esc(a.titel)}</h2>
          <span class="muted">📍 ${esc(a.sted)}</span>
        </div>
        <span class="ak-afholdt-badge">Afholdt</span>
      </div>
    </div>`).join('')}`;
}

function hentTilmeldtStatus() {
  // Synkroniserer tilmeldtstatus med backend
  const email = brugerEmail();
  if (!email || CONFIG.scriptUrl.startsWith('INDSÆT')) return;
  scriptGet({ handling: 'getMineArr', email }).then(r => {
    if (r.ok && r.arr) {
      DB.set('ek_tilm', r.arr);
    }
  }).catch(()=>{});
}

/* ================================================================
   TILMELDING
   ================================================================ */
function pgTilmelding(params = {}) {
  const arr = hentAktiveArr();
  const idag = new Date().toISOString().slice(0,10);
  const aktive = arr.filter(a => a.dato >= idag && a.aaben !== false);

  return `
<div class="side-tilmelding">
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>Tilmeld dig</h1>
    <p>Sikker plads til sæsonens 10 arrangementer — golf, netværk og oplevelser</p>
  </div>

  <div class="tilm-form-wrap">
    <div class="form-row">
      <label for="tilm-arr-select">Vælg arrangement</label>
      <select id="tilm-arr-select" class="input-felt" onchange="opdaterTilmeldFormular(this.value)">
        <option value="">— Vælg arrangement —</option>
        ${aktive.map(a => `<option value="${esc(a.id)}" ${params.id===a.id?'selected':''}>${datoKort(a.dato)} · ${esc(a.titel)}</option>`).join('')}
      </select>
    </div>

    <div id="tilm-arr-info" style="display:none" class="tilm-arr-info"></div>

    <form id="tilm-form" onsubmit="gennemfoerTilmelding(event)" style="display:none">
      <div class="form-row">
        <label for="tilm-navn">Fulde navn *</label>
        <input type="text" id="tilm-navn" class="input-felt" required autocomplete="name" placeholder="Jens Jensen">
      </div>
      <div class="form-row">
        <label for="tilm-email">E-mail *</label>
        <input type="email" id="tilm-email" class="input-felt" required autocomplete="email" placeholder="jens@virksomhed.dk">
      </div>
      <div class="form-row">
        <label for="tilm-virk">Virksomhed *</label>
        <input type="text" id="tilm-virk" class="input-felt" required autocomplete="organization" placeholder="Virksomhed A/S">
      </div>
      <div class="form-row">
        <label for="tilm-tlf">Telefon</label>
        <input type="tel" id="tilm-tlf" class="input-felt" autocomplete="tel" placeholder="+45 xx xx xx xx">
      </div>
      <div class="form-row">
        <label for="tilm-komm">Kommentar / allergier</label>
        <textarea id="tilm-komm" class="input-felt" rows="3" placeholder="Eventuelle ønsker eller allergier…"></textarea>
      </div>
      <div class="form-row gdpr-check">
        <label class="check-label">
          <input type="checkbox" id="tilm-gdpr" required>
          Jeg accepterer at mine oplysninger behandles i overensstemmelse med <a href="${CONFIG.website}/privatlivspolitik" target="_blank" rel="noopener">privatlivspolitikken</a> *
        </label>
      </div>
      <div id="tilm-status" class="form-status" style="display:none"></div>
      <button type="submit" class="knap-p full-w" style="margin-top:1rem" id="tilm-send-knap">Tilmeld mig</button>
    </form>

    <div id="tilm-bekr" style="display:none" class="tilm-bekr-boks">
      <div class="bekr-ikon">✓</div>
      <h2>Tilmelding modtaget</h2>
      <p id="tilm-bekr-tekst"></p>
      <button class="knap-sek" onclick="navTil('kalender')">Se kalender</button>
    </div>
  </div>

  <div class="mine-tilm-sek">
    <h2 class="sek-h">Mine tilmeldinger</h2>
    <div id="mine-tilm-vis">
      ${visMineTilmeldinger()}
    </div>
    <button class="knap-sek sm" onclick="opdaterMineTilmeldinger()">Opdater</button>
  </div>
</div>`;
}

function opdaterTilmeldFormular(arrId) {
  const arr = hentAktiveArr();
  const valgt = arr.find(a => a.id === arrId);
  const infoEl = document.getElementById('tilm-arr-info');
  const formEl = document.getElementById('tilm-form');
  if (!valgt || !infoEl || !formEl) {
    if (infoEl) infoEl.style.display = 'none';
    if (formEl) formEl.style.display = 'none';
    return;
  }
  infoEl.style.display = 'block';
  infoEl.innerHTML = `
    <div class="valgt-arr-info">
      <strong>${esc(valgt.titel)}</strong>
      <span>${datoStr(valgt.dato)}${valgt.tid && valgt.tid !== 'Information følger' ?' · '+esc(valgt.tid):''}</span>
      ${valgt.sted && valgt.sted !== 'Information følger' ? `<span>${esc(valgt.sted)}</span>` : ''}
      ${valgt.pris && valgt.pris !== 'Information følger' ? `<span>${esc(valgt.pris)}</span>` : ''}
      ${valgt.maks ? `<span>Maks ${valgt.maks} deltagere</span>` : ''}
    </div>`;
  formEl.style.display = 'block';
  // Forudfyld e-mail hvis gemt
  const email = brugerEmail();
  if (email) {
    const emailFelt = document.getElementById('tilm-email');
    if (emailFelt) emailFelt.value = email;
  }
}

async function gennemfoerTilmelding(evt) {
  evt.preventDefault();
  const arrId   = document.getElementById('tilm-arr-select')?.value;
  const navn    = document.getElementById('tilm-navn')?.value?.trim();
  const email   = document.getElementById('tilm-email')?.value?.trim();
  const virk    = document.getElementById('tilm-virk')?.value?.trim();
  const tlf     = document.getElementById('tilm-tlf')?.value?.trim();
  const komm    = document.getElementById('tilm-komm')?.value?.trim();
  const statusEl = document.getElementById('tilm-status');
  const knap    = document.getElementById('tilm-send-knap');

  if (!arrId || !navn || !email || !virk) {
    if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status fejl'; statusEl.textContent='Udfyld alle påkrævede felter.'; }
    return;
  }

  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Sender tilmelding…'; }
  if (knap) knap.disabled = true;

  try {
    const arr = hentAktiveArr().find(a => a.id === arrId);
    const r = await scriptFetch({ handling:'tilmeld', arrId, arrTitel: arr?.titel||'', navn, email, virk, tlf, komm });
    if (!r.ok) throw new Error(r.fejl || 'Tilmelding fejlede');

    // Gem lokalt
    DB.set('ek_bruger', { email, navn, virk });
    const tilm = hentTilmeldinger();
    tilm.push({ arrId, titel: arr?.titel||'', navn, email, status:'aktiv', dato: new Date().toISOString() });
    DB.set('ek_tilm', tilm);

    // Vis bekræftelse
    document.getElementById('tilm-form').style.display = 'none';
    document.getElementById('tilm-arr-info').style.display = 'none';
    const bekr = document.getElementById('tilm-bekr');
    const bekrTekst = document.getElementById('tilm-bekr-tekst');
    if (bekr) bekr.style.display = 'block';
    if (bekrTekst) bekrTekst.textContent = `Du er tilmeldt ${arr?.titel||'arrangementet'}. Bekræftelse er sendt til ${email}.`;

    if (statusEl) statusEl.style.display = 'none';
  } catch(e) {
    if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status fejl'; statusEl.textContent='Fejl: ' + e.message; }
    if (knap) knap.disabled = false;
  }
}

function visMineTilmeldinger() {
  const tilm = hentTilmeldinger().filter(t => t.status !== 'afmeldt');
  if (!tilm.length) return '<p class="muted">Ingen aktive tilmeldinger.</p>';
  return `<div class="mine-tilm-liste">${tilm.map(t=>`
    <div class="mine-tilm-kort">
      <strong>${esc(t.titel||t.arrId)}</strong>
      <span class="tilmeldt-badge">✓ Tilmeldt</span>
      <button class="knap-sek sm" onclick="visAfmeldDialog('${esc(t.arrId)}','${esc(t.titel||'')}')">Afmeld</button>
    </div>`).join('')}</div>`;
}

function opdaterMineTilmeldinger() {
  const el = document.getElementById('mine-tilm-vis');
  if (!el) return;
  hentTilmeldtStatus();
  setTimeout(()=>{ if(el) el.innerHTML = visMineTilmeldinger(); }, 500);
}

function visAfmeldDialog(arrId, titel) {
  const d = document.getElementById('afmeld-dialog-'+arrId);
  if (d) d.style.display = 'block';
}

async function gennemfoerAfmelding(arrId) {
  const statusEl = document.getElementById('afmeld-status-'+arrId);
  const email = brugerEmail();
  if (!email) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Indtast venligst din e-mail.'; }
    return;
  }
  if (statusEl) { statusEl.className='form-status info'; statusEl.textContent='Sender afmelding…'; }
  try {
    const r = await scriptFetch({ handling:'afmeld', arrId, email });
    if (!r.ok) throw new Error(r.fejl || 'Afmelding fejlede');
    const tilm = hentTilmeldinger().map(t => t.arrId===arrId&&t.email===email ? {...t,status:'afmeldt'} : t);
    DB.set('ek_tilm', tilm);
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='Afmeldt. Bekræftelse sendt til '+email; }
    setTimeout(()=>navTil('kalender'), 1500);
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

function tilfoejKalender(arrId) {
  const arr = hentAktiveArr().find(a => a.id === arrId);
  if (!arr) return;
  const start = arr.dato.replace(/-/g,'') + (arr.tid ? 'T' + arr.tid.split('–')[0].replace(/\./g,'') + '00' : '');
  const slut  = arr.dato.replace(/-/g,'') + (arr.tid && arr.tid.includes('–') ? 'T' + arr.tid.split('–')[1].replace(/\./g,'') + '00' : '');
  const ics = [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LYG Erhvervsklub//v8.9.1/DA',
    'BEGIN:VEVENT',
    `DTSTART:${start}`,
    slut !== start ? `DTEND:${slut}` : '',
    `SUMMARY:${arr.titel}`,
    `DESCRIPTION:${arr.besk}`,
    `LOCATION:${arr.sted}`,
    `UID:${arr.id}@lyg-erhvervsklub`,
    'END:VEVENT','END:VCALENDAR'
  ].filter(Boolean).join('\r\n');
  const blob = new Blob([ics], {type:'text/calendar'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = arr.titel.replace(/\s+/g,'-') + '.ics';
  a.click();
}

/* ================================================================
   OM ERHVERVSKLUBBEN (EK)
   ================================================================ */
/* ================================================================
   pgOm — v9.5.2: Fokuseret på netværk, virksomheder, bliv-medlem
   EK-Golf onsdage er flyttet til pgGolf (EK Golf-siden)
   ================================================================ */
function pgOm(params = {}) {
  const medlemmer = hentMedlemsvirksomheder();
  return `
<div class="side-om">
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>Erhverv &amp; <span class="guld-tekst">Netværk</span></h1>
    <p>Professionelle rammer. Uformelt fællesskab.</p>
  </div>

  <div class="om-ed-layout">

    <!-- Erhvervsnetværk — editorial fremhævet med cirkulært billede -->
    <div class="om-ed-netvaerk-sek">
      <div class="om-ed-netvaerk-indre">
        <img src="${CONFIG.billeder.ek}" alt="Erhvervsnetværk" class="om-ed-foto-cirkel" onerror="this.style.display='none'">
        <div class="om-ed-netvaerk-tekst">
          <h2>Stærke relationer.<br><span class="guld-tekst">Nye muligheder.</span></h2>
          <p>Lyngbygaard Erhvervsklub samler virksomheder og beslutningstagere i Aarhus-regionen om relationer, netværk og golf. Med over 100 erhvervsmedlemmer er vi et af regionens stærkeste forretningsnetværk.</p>
          <button class="knap-p" onclick="navTil('kontakt')">Bliv en del af netværket →</button>
        </div>
      </div>
    </div>

    <!-- Erhvervsnetværket — hvad vi er -->
    <div class="om-sek" style="margin-top:1rem">
      <h2 class="sek-h">Erhvervsnetværket</h2>
      <p class="om-tekst">Erhvervsklubben er et aktivt forretningsnetværk baseret på Lyngbygaard Golf — med arrangementer, golf og fællesskab som bindeled. Vi samler lokale virksomheder og beslutningstagere på tværs af brancher og skaber rammer for relationer, som dur i hverdagen.</p>
      <div class="om-punkter" style="margin-top:.75rem">
        <div class="om-punkt-kort">
          <strong>🤝 Erhvervsarrangementer</strong>
          <p>Foredrag, rundvisninger, frokoster og netværksaftener med virksomheder i Aarhus-regionen.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>⛳ Golf & oplevelser</strong>
          <p>EK-Golf onsdage, turneringer, golfrejser og SIM-Golf for alle niveauer.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>🏢 Company Day</strong>
          <p>Skræddersyede firmadage med golf, forplejning og professionelt program.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>🌐 Synlighed</strong>
          <p>Bliv set af 100+ erhvervsmedlemmer i app, nyhedsbrev og ved alle arrangementer.</p>
        </div>
      </div>
    </div>

    <!-- Fordele ved erhvervsmedlemskab -->
    <div class="om-sek" style="margin-top:1rem">
      <h2 class="sek-h">Fordele ved erhvervsmedlemskab</h2>
      <p class="om-tekst">Erhvervsmedlemskabet giver adgang til hele EK-universet — arrangementer, golf, netværk og synlighed.</p>
      <div class="om-punkter" style="margin-top:.75rem">
        <div class="om-punkt-kort">
          <strong>📅 Alle EK-arrangementer</strong>
          <p>Prioriteret adgang og tilmelding til alle erhvervsarrangementer i sæsonen.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>⛳ EK-Golf</strong>
          <p>Adgang til EK-Golf onsdage, turneringer, golfrejser og SIM-Golf.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>📱 EK-appen</strong>
          <p>Tilmelding, kalender, push-notifikationer og overblik direkte i appen.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>🏆 Synlighed</strong>
          <p>Jeres virksomhed præsenteret for hele netværket ved arrangementer og i appen.</p>
        </div>
      </div>
    </div>

    <!-- Company Day -->
    <div class="om-sek" style="margin-top:1rem">
      <h2 class="sek-h">Company Day</h2>
      <p class="om-tekst">Company Day er Erhvervsklubbens signaturarrangement for virksomheder — en hel dag på Lyngbygaard med golf, forplejning og fællesskab. Program og pris aftales individuelt med kontoret.</p>
      <button class="knap-sek" style="margin-top:.75rem" onclick="navTil('golfarr')">Læs mere om EK Golf →</button>
    </div>

    <!-- Bliv medlem -->
    <div class="om-sek bliv-medl-sek" style="padding:1.25rem;margin-top:1rem">
      <h2 class="sek-h">Bliv erhvervsmedlem</h2>
      <p class="om-tekst">Kontakt os for at høre om mulighederne. Erhvervsmedlemskabet giver adgang til alle EK-arrangementer, EK-Golf og vores aktive netværk af 100+ virksomheder.</p>
      <button class="knap-p" onclick="navTil('kontakt')">Kontakt os →</button>
    </div>

    <!-- Installér PWA — v9.5.4: svævende golf-ikon -->
    <div class="install-kort">
      <div class="install-ikon-wrap">
        <img class="install-ikon" src="./images/golf-installer.jpg" alt="Golfjern og golfbold på græs" width="170" height="170" loading="lazy">
        <span class="install-ikon-skygge" aria-hidden="true"></span>
      </div>
      <img class="install-logo" src="./images/lyg-logo-transparent.png" alt="Lyngbygaard Golf" width="190" height="96" loading="lazy">
      <h2 class="install-titel">LYG Erhvervsklub</h2>
      <p class="install-tag">Stærke relationer. Nye muligheder.</p>
      <p class="install-sub">Dit erhvervsnetværk lige ved hånden.</p>
      <button class="install-knap" type="button" onclick="installFraKort()">Installér appen</button>
      <div id="install-guide" class="install-guide" hidden>${visInstallGuideAlle()}</div>
    </div>

    <!-- Medlemsvirksomheder -->
    <div class="om-sek">
      <div class="medl-hoved">
        <h2 class="sek-h">Medlemsvirksomheder</h2>
        <span class="medl-antal-badge">${medlemmer.length} virksomheder</span>
      </div>
      <div class="medl-soeg">
        <input type="search" id="medl-soeg-inp" class="input-felt" placeholder="Søg virksomhed…" oninput="filtrerMedlemmer(this.value)" aria-label="Søg i medlemsvirksomheder">
      </div>
      <div id="medl-liste" class="medl-grid">
        ${renderMedlemmer(medlemmer)}
      </div>
      <p class="medl-kilde-note">Kilde: <a href="https://lyg.dk/medlemmer/" target="_blank" rel="noopener" class="guld-link">lyg.dk/medlemmer</a></p>
    </div>

  </div><!-- /om-ed-layout -->
</div>`;
}


/* Officielle medlemsvirksomheder fra lyg.dk/medlemmer/ — opdateret december 2026 */
const MEDL_STANDARD = [
  { navn:'Aakjær Landinspektør',        url:'https://www.aalsp.dk/' },
  { navn:'Aarhus Blomst',               url:'https://www.aarhusblomst.dk/' },
  { navn:'Aarhus Malerforretning ApS',  url:'https://www.aarhusmalerforretning.dk/' },
  { navn:'Airtjek',                     url:'https://www.airtjek.dk/' },
  { navn:'AL Sydbank',                  url:'https://www.al-sydbank.dk/' },
  { navn:'Andelskassen',                url:'https://www.andelskassen.dk/' },
  { navn:'AP Pension',                  url:'https://appension.dk/' },
  { navn:'Apport Systems',              url:'https://apportsystems.com/' },
  { navn:'Ardess',                      url:'https://www.ardess.dk/' },
  { navn:'Asset Advisor',               url:'https://assetadvisor.dk/' },
  { navn:'ArthaScope',                  url:'https://arthascope.dk/' },
  { navn:'Aycap',                       url:'https://aycap.dk/' },
  { navn:'Bauhaus',                     url:'https://www.bauhaus.dk/' },
  { navn:'BG Service',                  url:'https://www.bgsc.dk/' },
  { navn:'Bjerregaard & CO.',           url:'https://bjerregaard-co.dk/' },
  { navn:'Bohnsen Invest',              url:'https://bohnseninvest.dk/' },
  { navn:'Buus Anlægsgartner',          url:'https://www.buus-ag.dk/' },
  { navn:'Byens Stilladser',            url:'https://byensstilladser.dk/' },
  { navn:'C.F. Andersen og søn VVS',   url:'https://cfavvs.dk/' },
  { navn:'Carl Ras',                    url:'https://www.carl-ras-gruppen.dk/' },
  { navn:'Carlsberg',                   url:'https://carlsbergdanmark.dk/' },
  { navn:'CE-IT',                       url:'https://www.ce-it.dk/' },
  { navn:'CIM Invest 2 ApS',            url:'' },
  { navn:'Cklar Rengøring',             url:'https://cklar-service.dk/' },
  { navn:'Clevr Engineering',           url:'http://www.clevr.dk/' },
  { navn:'Coralpoint',                  url:'https://coralpointgroup.com/' },
  { navn:'Daniatech',                   url:'https://daniatech.com/' },
  { navn:'Danske Bank',                 url:'https://danskebank.dk/' },
  { navn:'Defeuth Trading',             url:'https://defeuthopen.dk/' },
  { navn:'DK2 Bygherrerådgivning',      url:'https://d-k2.dk/' },
  { navn:'DLA Piper',                   url:'https://denmark.dlapiper.com/da/' },
  { navn:'Dreyer Arkitekter',           url:'https://www.dreyerarkitekter.dk/' },
  { navn:'Djurslands Bank',             url:'https://www.djurslandsbank.dk/' },
  { navn:'Duravit',                     url:'https://www.duravit.dk/' },
  { navn:'Ensure',                      url:'https://ensure.dk/' },
  { navn:'Expromo.eu',                  url:'https://expromo.com/da/' },
  { navn:'Family Office Club',          url:'https://www.foc.dk/' },
  { navn:'FB Trading',                  url:'https://fbtrading.com/' },
  { navn:'Firtal',                      url:'https://firtal.com/' },
  { navn:'Fischer Gardiner',            url:'https://fischergardiner.dk/' },
  { navn:'Flexlease.nu',                url:'https://www.flexlease.nu/' },
  { navn:'Fondsmæglerselskabet Marselis',url:'https://fmmarselis.dk/' },
  { navn:'Formuepleje',                 url:'https://formuepleje.dk/' },
  { navn:'Friis & Moltke Architects',  url:'https://friis-moltke.dk/' },
  { navn:'Fynske Bank',                 url:'http://www.fynskebank.dk/' },
  { navn:'Gottlieb Consult',            url:'https://gottliebpartners.dk/' },
  { navn:'Grædstrup Stål',             url:'https://graedstrupstaal.dk/' },
  { navn:'HLNR Holding',               url:'' },
  { navn:'Holm & Malling',             url:'' },
  { navn:'HR Mølby',                   url:'' },
  { navn:'Investering & Tryghed',      url:'https://i-t.dk/' },
  { navn:'JFM',                         url:'https://business.jfm.dk/' },
  { navn:'JHJ Bygherrerådgivning',     url:'' },
  { navn:'Jydsk Tagteknik',            url:'http://www.jydsktagteknik.dk/' },
  { navn:'Jysk Biludlejning',          url:'https://www.jysk-biludlejning.dk/' },
  { navn:'Jyske Bank',                 url:'https://www.jyskebank.dk/' },
  { navn:'KAENE Service',              url:'' },
  { navn:'Kaika Music',                url:'https://www.kaika.dk/' },
  { navn:'KANT Profil',                url:'https://kantprofil.dk/' },
  { navn:'Kirsch Group',               url:'https://www.kirsch.dk/kirsch-group/' },
  { navn:'Kohsel',                     url:'https://kohsel.dk/' },
  { navn:'Konkret HR',                 url:'' },
  { navn:'Lager Service Aarhus',       url:'' },
  { navn:'Leadmakers',                 url:'https://leadmakers.dk/' },
  { navn:'Let-Us-Print',               url:'https://letusprint.com/' },
  { navn:'Luplau & Poulsen Arkitektfirma', url:'https://luplau-poulsen.dk/' },
  { navn:'M. Tholund Mestermurer',     url:'https://mtholund-mestermurer.dk/' },
  { navn:'Martinsen',                  url:'https://martinsen.dk/' },
  { navn:'Menzer & Kristensen',        url:'https://www.miltonhuse.dk/' },
  { navn:'Mortalin',                   url:'https://www.mortalin.dk/' },
  { navn:'NIRAS',                      url:'https://www.niras.dk/' },
  { navn:'Nordea',                     url:'https://www.nordea.dk/' },
  { navn:'Nordicals',                  url:'https://nordicals.dk/' },
  { navn:'Norconsult Danmark',         url:'https://norconsult.dk/' },
  { navn:'Nykredit',                   url:'https://www.nykredit.dk/' },
  { navn:'Pantheon',                   url:'http://www.pantheon-as.dk/' },
  { navn:'PD Plus Advisers',           url:'https://www.pdplus.dk/' },
  { navn:'PWC',                        url:'https://www.pwc.dk/' },
  { navn:'Racehall',                   url:'https://racehall.com/' },
  { navn:'Recruit IT',                 url:'https://recruit-it.dk/' },
  { navn:'Risskov Vinlager',           url:'https://risskovvinlager.dk/' },
  { navn:'R\'LATIONZ consulting',      url:'' },
  { navn:'Rosborg Møbler',             url:'https://rosborgshop.dk/' },
  { navn:'Rousing Invest',             url:'http://www.hoeghogrousing.dk/' },
  { navn:'Skjold Forsikring & Pension',url:'https://www.skjold-forsikring.dk/' },
  { navn:'Sparkassen Kronjylland',     url:'https://www.sparkron.dk/' },
  { navn:'Sönderberg & Partners',      url:'https://www.soderbergpartners.dk/' },
  { navn:'Tal & Tanker',              url:'https://talogtanker.dk/' },
  { navn:'Tang + Krogh Ejendomme',    url:'https://tangkrogh.dk/' },
  { navn:'Thorsen Group',              url:'https://www.thorsengroup.dk/' },
  { navn:'TOLDBOD',                    url:'https://www.toldbod.com/' },
  { navn:'Tømrermester Claus Jensen', url:'' },
  { navn:'TOPSLIDE',                   url:'https://www.topslide.dk/' },
  { navn:'Unico Leasing',             url:'https://www.unicoleasing.dk/' },
  { navn:'VO Tagdækning',             url:'http://www.votag.dk/' },
  { navn:'Wolters Consulting',         url:'https://w-con.dk/' },
  { navn:'Youwee',                     url:'https://youwe.dk/' },
];

function hentMedlemsvirksomheder() {
  /* Returner objekt-format: { navn, url }. Baglæns kompatibilitet: */
  /* DB.get('ek_medl') gemmer objekter hvis admin har redigeret */
  const gemt = DB.get('ek_medl');
  if (gemt && gemt.length && typeof gemt[0] === 'object') return gemt;
  /* Fallback til standard-liste (officiel fra lyg.dk/medlemmer) */
  return MEDL_STANDARD;
}

/* ─── Ugentlig rotation: 4 virksomheder pr. mandag ────────────
   Deterministisk: samme 4 for alle brugere i samme uge.
   Roterer hele listen over tid — ligeligt synlighed.
   Ny uge starter mandag kl. 00:00 lokal tid.
   ──────────────────────────────────────────────────────────── */
function ugeNummer() {
  const nu = new Date();
  const aaret = new Date(nu.getFullYear(), 0, 1);
  const dage = Math.floor((nu - aaret) / 86400000);
  /* ISO-uge-nr approx: dag siden årets start + ugedag-offset / 7 */
  return Math.ceil((dage + aaret.getDay() + 1) / 7);
}

function hentUgensVirksomheder(antal = 4) {
  const liste = hentMedlemsvirksomheder();
  if (!liste || liste.length === 0) return [];
  const uge = ugeNummer() + new Date().getFullYear() * 100; /* unik pr. uge+år */
  const start = (uge * antal) % liste.length;
  const res = [];
  for (let i = 0; i < antal; i++) {
    res.push(liste[(start + i) % liste.length]);
  }
  return res;
}

function renderMedlemmer(liste) {
  return `<div class="medl-kort-wrap">${liste.map(m => {
    const navn = typeof m === 'string' ? m : m.navn;
    const url  = typeof m === 'string' ? '' : (m.url || '');
    const harLink = url && url.startsWith('http');
    if (harLink) {
      return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="medl-kort medl-kort-link" title="${esc(navn)}">
        <span class="medl-kort-navn">${esc(navn)}</span>
        <span class="medl-link-ikon" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        </span>
      </a>`;
    }
    return `<div class="medl-kort"><span class="medl-kort-navn">${esc(navn)}</span></div>`;
  }).join('')}</div>`;
}

function filtrerMedlemmer(q) {
  const liste = hentMedlemsvirksomheder();
  const filtr = q ? liste.filter(m => {
    const navn = typeof m === 'string' ? m : m.navn;
    return navn.toLowerCase().includes(q.toLowerCase());
  }) : liste;
  const el = document.getElementById('medl-liste');
  if (el) el.innerHTML = renderMedlemmer(filtr);
}

function visInstallVejledning() {
  const ua = navigator.userAgent;
  const isIos = /iphone|ipad|ipod/i.test(ua) && !/chrome/i.test(ua);
  const isAndroid = /android/i.test(ua);
  if (isIos) return `
    <div class="pwa-guide ios">
      <div class="pwa-trin"><span class="pwa-nr">1</span><p>Tryk på <strong>del-knappen</strong> (⬆) nederst i Safari</p></div>
      <div class="pwa-trin"><span class="pwa-nr">2</span><p>Vælg <strong>"Føj til hjemmeskærm"</strong></p></div>
      <div class="pwa-trin"><span class="pwa-nr">3</span><p>Tryk <strong>"Tilføj"</strong></p></div>
    </div>`;
  if (isAndroid) return `<p class="om-tekst">Tryk på de tre prikker i Chrome og vælg <strong>"Føj til startskærm"</strong>.</p>`;
  return `<p class="om-tekst">Åbn appen i Chrome eller Edge og klik på installér-ikonet i adresselinjen.</p>`;
}

/* ================================================================
   GOLF (Firmaarrangementer)
   ================================================================ */
/* SVG-ikoner til golf-arrangement typer */
const GOLF_IKONER = {
  'ga1': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>`,
  'ga2': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  'ga3': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  'ga4': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
  'ga5': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
  'ga6': `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
};

/* ================================================================
   pgGolf — v9.5.2: Sammenlægt EK Golf + Om EK Golf
   Indeholder: EK-Golf onsdage, Golfturneringer, Golfrejser,
   SIM-Golf, Golfrelaterede fordele, Kommende golfarrangementer,
   GolfBox-link, Company Day, Firmaarrangementer
   ================================================================ */
function pgGolf(params = {}) {
  // Hent kommende golfarrangementer fra fælles kalender (asynkront overlay)
  const golfArrHtml = pgGolfKommendeArr();
  return `
<div class="side-golf">
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>EK Golf</h1>
    <p>Golf, netværk og oplevelser i <span class="guld-tekst">professionelle rammer</span></p>
  </div>

  <div class="mag-layout">

    <!-- ── EK-Golf onsdage ──────────────────────────────────── -->
    <div class="golf-ek-intro-ed">
      <div class="golf-ek-intro-ed-ikon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
      </div>
      <div class="golf-ek-intro-ed-tekst">
        <h2>EK-Golf onsdage</h2>
        <p>Erhvervsklubbens uformelle onsdagsgolf er åben for alle niveauer — fra begynder til rutineret spiller. Socialt, afslappet og et fremragende sted at møde nye forretningsforbindelser på banen.</p>
        <div class="ekgolf-info-grid" style="margin:.75rem 0">
          <div class="ekgolf-kort"><span class="ek-ikon">📅</span><strong>Hvornår</strong><span>Onsdage i sæsonen</span></div>
          <div class="ekgolf-kort"><span class="ek-ikon">⛳</span><strong>Niveau</strong><span>Alle niveauer</span></div>
          <div class="ekgolf-kort"><span class="ek-ikon">📍</span><strong>Sted</strong><span>Lyngbygaard Golf</span></div>
          <div class="ekgolf-kort"><span class="ek-ikon">📱</span><strong>Tilmelding</strong><span>Via GolfBox</span></div>
        </div>
        <a href="${CONFIG.golfboxUrl}" target="_blank" rel="noopener" class="knap-p">Book via GolfBox →</a>
      </div>
    </div>

    <!-- ── Kommende golfarrangementer fra fælles kalender ───── -->
    <div id="golf-kommende-wrap">
      ${golfArrHtml}
    </div>

    <!-- ── Golfturneringer ───────────────────────────────────── -->
    <div class="om-sek" style="margin-top:1.25rem">
      <h2 class="sek-h">Golfturneringer</h2>
      <p class="om-tekst">Hvert år afholder Erhvervsklubben egne turneringer for medlemmer og inviterede gæster. Lav håndikap eller nybegynder — der er plads til alle. Turneringerne annonceres i kalenderen og via push-notifikationer.</p>
      <button class="knap-p" style="margin-top:.75rem" onclick="navTil('kalender')">Se kalender →</button>
    </div>

    <!-- ── Golfrejser ────────────────────────────────────────── -->
    <div class="om-sek" style="margin-top:1rem">
      <h2 class="sek-h">Golfrejser</h2>
      <p class="om-tekst">Lyngbygaard Erhvervsklub arrangerer golfrejser til udvalgte destinationer for erhvervsmedlemmer. Golf, oplevelser og netværk i ét. Rejserne planlægges i samarbejde med memberne — kontakt os for at høre nærmere.</p>
      <button class="knap-sek" style="margin-top:.75rem" onclick="navTil('kontakt')">Hør mere om golfrejser →</button>
    </div>

    <!-- ── SIM-Golf ──────────────────────────────────────────── -->
    <div class="om-sek" style="margin-top:1rem">
      <h2 class="sek-h">SIM-Golf</h2>
      <p class="om-tekst">Lyngbygaard Golf tilbyder indendørs golfsimulatorer til sæsonforlænget golf, træning og underholdning. Perfekt til firmaarrangementer, teambuilding eller en uformel aften med kollegaer — uanset vejret.</p>
      <div class="ekgolf-info-grid" style="margin:.75rem 0">
        <div class="ekgolf-kort"><span class="ek-ikon">🖥️</span><strong>Hvad</strong><span>Indendørs golf</span></div>
        <div class="ekgolf-kort"><span class="ek-ikon">🌧️</span><strong>Hvornår</strong><span>Året rundt</span></div>
        <div class="ekgolf-kort"><span class="ek-ikon">👥</span><strong>For hvem</strong><span>Alle niveauer</span></div>
        <div class="ekgolf-kort"><span class="ek-ikon">📍</span><strong>Sted</strong><span>Lyngbygaard Golf</span></div>
      </div>
      <button class="knap-sek" onclick="navTil('kontakt')">Forespørg om SIM-Golf →</button>
    </div>

    <!-- ── Golfrelaterede medlemsfordele ────────────────────── -->
    <div class="om-sek" style="margin-top:1rem">
      <h2 class="sek-h">Golfrelaterede medlemsfordele</h2>
      <div class="om-punkter" style="margin-top:.75rem">
        <div class="om-punkt-kort">
          <strong>⛳ Greenfee-adgang</strong>
          <p>Erhvervsmedlemmer har adgang til Lyngbygaard-banen ved alle EK-arrangementer.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>🏆 Turneringsdeltagelse</strong>
          <p>Prioriteret adgang til EK-turneringer og inviterede turnerings-events.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>🤝 Netværk på banen</strong>
          <p>Mød beslutningstagere fra 100+ virksomheder under uformelle golfformer.</p>
        </div>
        <div class="om-punkt-kort">
          <strong>🌍 Golfrejser</strong>
          <p>Adgang til eksklusive EK-golfrejser til udvalgte destinationer.</p>
        </div>
      </div>
    </div>

    <!-- ── Company Day — editorial fremhævet sektion ────────── -->
    <div class="company-day-sek" style="margin-top:1.25rem">
      <div class="company-day-inner">
        <div>
          <p class="company-day-eyebrow">Firmaarrangement</p>
          <h2 class="company-day-h">Company Day<br><span class="guld-tekst">på Lyngbygaard</span></h2>
          <p class="company-day-lead">En hel dag dedikeret til jeres virksomhed — med golf, forplejning og fællesskab i professionelle omgivelser. Program og pris aftales individuelt.</p>
          <ul class="company-day-liste">
            <li>Golf på Lyngbygaard-banen</li>
            <li>Forplejning tilpasset jeres ønsker</li>
            <li>Fleksibelt program — fra 10 til 100 deltagere</li>
            <li>Professionel tilrettelæggelse</li>
          </ul>
          <button class="knap-p" onclick="navTil('kontakt')">Forespørg om Company Day →</button>
        </div>
        <div class="company-day-foto-wrap">
          <img src="${CONFIG.billeder.arr}" alt="Company Day på Lyngbygaard" onerror="this.style.display='none'">
          <div class="company-day-foto-frame" aria-hidden="true"></div>
        </div>
      </div>
    </div>

    <!-- ── Alle firmaarrangementer — magasin-kort-grid ───────── -->
    <p class="mag-eyebrow" style="margin:1.5rem 0 .75rem">Alle firmaarrangementer</p>
    <div class="mag-kort-grid">
      ${CONFIG.golfArrangementer.map(g => `
      <div class="mag-kort">
        <div class="mag-kort-frame" aria-hidden="true"></div>
        <div class="mag-kort-ikon-top">
          ${GOLF_IKONER[g.id] || GOLF_IKONER['ga6']}
          <div class="mag-kort-guld-stripe"></div>
        </div>
        <div class="mag-kort-indhold">
          <h3 class="mag-kort-titel">${esc(g.titel)}</h3>
          <p class="mag-kort-besk">${esc(g.besk)}</p>
          <ul class="mag-kort-inkl">
            ${g.inkl.map(i=>`<li>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              ${esc(i)}
            </li>`).join('')}
          </ul>
          <div class="mag-kort-cta">
            <button class="knap-p" style="font-size:.82rem;padding:.45rem .9rem" onclick="navTil('kontakt')">Forespørg →</button>
          </div>
        </div>
      </div>`).join('')}
    </div>

    <!-- ── GolfBox-link ──────────────────────────────────────── -->
    <div style="text-align:center;padding:1.5rem 0 .5rem">
      <a href="${CONFIG.golfboxUrl}" target="_blank" rel="noopener" class="knap-sek" style="display:inline-flex;align-items:center;gap:.5rem">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 20.5V3"/><path d="M9 3.5l9 3.75L9 11"/><ellipse cx="9" cy="20.5" rx="5" ry="1.5"/></svg>
        Åbn GolfBox
      </a>
    </div>

  </div><!-- /mag-layout -->
</div>`;
}

/* Hjælpefunktion: hent kommende golfarrangementer fra fælles kalender */
function pgGolfKommendeArr() {
  // Returnerer en placeholder der udfyldes asynkront i efterRender
  return `
<div class="om-sek" style="margin-top:1.25rem">
  <h2 class="sek-h">Kommende golfarrangementer</h2>
  <div id="golf-arr-liste" class="golf-kort-liste">
    <div class="spinner" aria-label="Henter arrangementer…"></div>
  </div>
</div>`;
}

/* ================================================================
   SPONSOR
   ================================================================ */
function pgSponsor(params = {}) {
  return `
<div class="side-sponsor">
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>Sponsorater</h1>
    <p>Individuelt tilpassede <span class="guld-tekst">erhvervspartnerskaber</span></p>
  </div>
  <div class="sponsor-intro">
    <p>Sponsorater tilpasses individuelt. Priser og pakker aftales direkte med Lyngbygaard Erhvervsklub.</p>
  </div>
  <div class="sponsor-fordele-grid">
    ${CONFIG.sponsorFordele.map(s=>`
    <div class="sponsor-fordel-kort">
      <div class="sf-ikon">${s.ikon}</div>
      <strong>${esc(s.titel)}</strong>
      <p>${esc(s.tekst)}</p>
    </div>`).join('')}
  </div>
  <div class="sponsor-cta-sek">
    <h2 class="sek-h">Interesseret?</h2>
    <p>Kontakt os for et uforpligtende møde om mulighederne for et sponsorat.</p>
    <button class="knap-p" onclick="navTil('kontakt')">Kontakt os →</button>
  </div>
  <div class="nuv-sponsorer">
    <h2 class="sek-h">Nuværende sponsorer</h2>
    <div id="sponsor-liste" class="sponsor-liste">
      <div class="sponsor-kort ledig"><span>Hovedsponsor — ledigt</span></div>
      <div class="sponsor-kort ledig"><span>Partner — ledigt</span></div>
    </div>
  </div>
</div>`;
}

/* ================================================================
   NYHEDER
   ================================================================ */
function pgNyheder(params = {}) {
  const nyheder = DB.get('ek_nyheder') || [];
  const [topNyhed, ...resten] = nyheder;
  return `
<div class="side-nyheder">
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>Nyheder</h1>
    <p>Seneste nyt fra <span class="guld-tekst">Lyngbygaard Erhvervsklub</span></p>
  </div>

  <div class="nyheder-ed-layout">
    ${nyheder.length ? `
    <!-- Top-artikel — editorial fremhævet -->
    ${topNyhed ? `
    <div class="nyheder-ed-top-artikel">
      <div class="nyheder-ed-top-indhold">
        <p class="nyheder-ed-kat">Seneste nyhed</p>
        <h2 class="nyheder-ed-top-h">${esc(topNyhed.titel)}</h2>
        <p class="nyheder-ed-dato">${datoKort(topNyhed.dato||'')}</p>
        <p class="nyheder-ed-top-tekst">${esc(topNyhed.tekst)}</p>
        ${topNyhed.link ? `<a href="${esc(topNyhed.link)}" target="_blank" rel="noopener" class="knap-p" style="display:inline-block">Læs mere →</a>` : ''}
      </div>
    </div>` : ''}

    <!-- Øvrige nyheder — editorial kortgrid -->
    ${resten.length ? `
    <div class="nyheder-ed-liste">
      ${resten.map(n=>`
      <div class="nyheder-ed-kort">
        <p class="nyheder-ed-kort-dato">${datoKort(n.dato||'')}</p>
        <h3 class="nyheder-ed-kort-h">${esc(n.titel)}</h3>
        <p class="nyheder-ed-kort-tekst">${esc(n.tekst)}</p>
        ${n.link ? `<a href="${esc(n.link)}" target="_blank" rel="noopener" class="knap-sek sm" style="margin-top:.5rem;display:inline-block">Læs mere →</a>` : ''}
      </div>`).join('')}
    </div>` : ''}

    ` : `
    <!-- Tom tilstand — editorial -->
    <div class="nyheder-ed-tom">
      <div class="nyheder-ed-ikon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" style="color:var(--g);opacity:.4"><path d="M4 22h14a2 2 0 0 0 2-2V7.5L14.5 2H6a2 2 0 0 0-2 2v4"/><polyline points="14 2 14 8 20 8"/><path d="M2 15h10"/><path d="M9 18l3-3-3-3"/></svg>
      </div>
      <p><strong>Nyheder er på vej.</strong><br>Kommende arrangementer, resultater og nyheder fra Erhvervsklubben publiceres her. Kom tilbage snart.</p>
      <button class="knap-p" onclick="navTil('kalender')" style="margin-top:1rem">Se årets arrangementer →</button>
    </div>`}
  </div>
</div>`;
}

/* ================================================================
   KONTAKT
   ================================================================ */
function pgKontakt(params = {}) {
  return `
<div class="side-kontakt">
  <div class="prem-hero">
    <div class="prem-hero-deko" aria-hidden="true"></div>
    <h1>Kontakt</h1>
    <p>Vi svarer gerne på <span class="guld-tekst">spørgsmål</span> om erhvervsklubben</p>
  </div>
  <div class="kontakt-grid">
    <div class="kontakt-info-sek">
      <div class="kontakt-kort">
        <h2>Lyngbygaard Erhvervsklub</h2>
        <div class="kontakt-linje"><span>📍</span><span>${esc(CONFIG.adresse)}</span></div>
        <div class="kontakt-linje"><span>📞</span><a href="tel:${CONFIG.telefon}">${esc(CONFIG.telefon)}</a></div>
        <div class="kontakt-linje"><span>✉️</span><a href="mailto:${CONFIG.email}">${esc(CONFIG.email)}</a></div>
        <div class="kontakt-linje"><span>🌐</span><a href="${CONFIG.website}" target="_blank" rel="noopener">lyg.dk</a></div>
      </div>
      <div class="kontakt-kort">
        <h3>Erhvervsklubben — Bestyrelsen</h3>
        <p class="muted">Kontakt formanden via info@lyg.dk</p>
      </div>
    </div>
    <div class="kontakt-form-sek">
      <h2 class="sek-h">Send en besked</h2>
      <form onsubmit="sendKontaktForm(event)">
        <div class="form-row"><label>Navn *</label><input type="text" id="kf-navn" class="input-felt" required></div>
        <div class="form-row"><label>E-mail *</label><input type="email" id="kf-email" class="input-felt" required></div>
        <div class="form-row"><label>Virksomhed</label><input type="text" id="kf-virk" class="input-felt"></div>
        <div class="form-row"><label>Besked *</label><textarea id="kf-besked" class="input-felt" rows="5" required></textarea></div>
        <button type="submit" class="knap-p">Send besked</button>
        <div id="kf-status" class="form-status mt1" style="display:none"></div>
      </form>
    </div>
  </div>
</div>`;
}

async function sendKontaktForm(evt) {
  evt.preventDefault();
  const statusEl = document.getElementById('kf-status');
  const navn    = document.getElementById('kf-navn')?.value?.trim();
  const email   = document.getElementById('kf-email')?.value?.trim();
  const virk    = document.getElementById('kf-virk')?.value?.trim();
  const besked  = document.getElementById('kf-besked')?.value?.trim();
  if (!navn || !email || !besked) return;
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Sender…'; }
  try {
    const r = await scriptFetch({ handling:'kontaktHenvendelse', navn, email, virk, besked });
    if (!r.ok) throw new Error(r.fejl || 'Fejl');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='Tak! Vi svarer hurtigst muligt.'; }
    evt.target.reset();
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

/* ================================================================
   ADMIN
   ================================================================ */
function pgAdmin(params = {}) {
  const loggetInd = !!DB.get('ek_admin_token');
  if (!loggetInd) {
    return `
<div class="side-admin">
  <div class="side-hd">
    <h1>Administration</h1>
  </div>
  <div class="admin-login-boks">
    <p>Admin-adgang kræver Google-login. Åbn <strong>admin.html</strong> for at logge ind.</p>
    <a href="./admin.html" class="knap-p">Gå til admin-login</a>
    <p class="muted" style="margin-top:1rem;font-size:.85rem">Kun autoriserede administratorer har adgang.</p>
  </div>
</div>`;
  }
  return `
<div class="side-admin">
  <div class="admin-hd">
    <h1>Administration</h1>
    <button class="knap-sek sm" onclick="adminLogUd()">Log ud</button>
  </div>
  <div class="admin-tabs">
    <button class="ad-tab active" onclick="skiftAdTab(this,'arr')">Arrangementer</button>
    <button class="ad-tab" onclick="skiftAdTab(this,'komm')">Kommunikation</button>
    <button class="ad-tab" onclick="skiftAdTab(this,'nyheder')">Nyheder</button>
    <button class="ad-tab" onclick="skiftAdTab(this,'medl')">Virksomheder</button>
    <button class="ad-tab" onclick="skiftAdTab(this,'inst')">Indstillinger</button>
  </div>
  <div id="ad-arr"    class="ad-panel">${adArr()}</div>
  <div id="ad-komm"   class="ad-panel" style="display:none">${adKomm()}</div>
  <div id="ad-nyheder" class="ad-panel" style="display:none">${adNyheder()}</div>
  <div id="ad-medl"   class="ad-panel" style="display:none">${adMedlemmer()}</div>
  <div id="ad-inst"   class="ad-panel" style="display:none">${adInst()}</div>
</div>`;
}

function checkAdminLogin() {
  if (!DB.get('ek_admin_token')) return;
  // Hent alle data fra backend
  adminFetch({ handling:'adminHentAlt' }).then(r => {
    if (r.ok) {
      if (r.arrangementer) DB.set('ek_arr_backend', r.arrangementer);
      if (r.tilmeldte)     DB.set('ek_tilmeldte_backend', r.tilmeldte);
      if (r.venteliste)    DB.set('ek_venteliste_backend', r.venteliste);
      if (r.afmeldte)      DB.set('ek_afmeldte_backend', r.afmeldte);
    }
  }).catch(()=>{});
}

function adminLogUd() {
  DB.del('ek_admin_token');
  navTil('forside');
}

function skiftAdTab(el, panel) {
  document.querySelectorAll('.ad-tab').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.ad-panel').forEach(p=>p.style.display='none');
  el.classList.add('active');
  const panelEl = document.getElementById('ad-'+panel);
  if (panelEl) panelEl.style.display = 'block';
}

function adArr() {
  const arr = hentAktiveArr();
  return `
<div class="ad-sek">
  <h3 class="ad-sek-h">Arrangementer</h3>
  <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem">
    <button class="knap-p sm" onclick="visOpretArrForm()">+ Opret nyt arrangement</button>
    <button class="knap-sek sm" onclick="syncArrFraBackend()">Hent fra Google Sheets</button>
    <button class="knap-sek sm" onclick="adArrForhaandsvis()">Forhåndsvis pop-up</button>
    <button class="knap-sek sm" onclick="adNulstilPopupHistorik()" style="color:var(--g)">Nulstil pop-up historik</button>
  </div>
  <div id="arr-sync-status" class="form-status mb1" style="display:none"></div>

  <!-- Opret nyt arrangement form -->
  <div id="opret-arr-form" style="display:none" class="arr-crud-form">
    <h4>Opret nyt arrangement</h4>
    <div class="form-row"><label>Titel *</label><input type="text" id="oaf-titel" class="input-felt" required></div>
    <div class="form-row"><label>Type</label>
      <select id="oaf-type" class="input-felt">
        <option>Netværksmøde</option><option>Golfdag</option><option>Generalforsamling</option><option>Foredrag</option><option>Andet</option>
      </select></div>
    <div class="form-row"><label>Dato (DD.MM.YYYY)</label><input type="text" id="oaf-dato" class="input-felt" placeholder="01.03.2027"></div>
    <div class="form-row"><label>Frist (DD.MM.YYYY)</label><input type="text" id="oaf-frist" class="input-felt" placeholder="22.02.2027"></div>
    <div class="form-row"><label>Maks deltagere</label><input type="number" id="oaf-maks" class="input-felt" value="40" min="1"></div>
    <div class="form-row"><label>Sted</label><input type="text" id="oaf-sted" class="input-felt" placeholder="LYG Klubhus"></div>
    <div class="form-row"><label>Pris</label><input type="text" id="oaf-pris" class="input-felt" placeholder="Gratis / 395 kr."></div>
    <div class="form-row"><label>Kort beskrivelse</label><textarea id="oaf-beskrivelse" class="input-felt" rows="2"></textarea></div>
    <div class="form-row"><label>Salgstekst</label><textarea id="oaf-salgstekst" class="input-felt" rows="3"></textarea></div>
    <div class="form-row"><label>Billede URL</label><input type="url" id="oaf-billede" class="input-felt" placeholder="https://..."></div>
    <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
      <button class="knap-p sm" onclick="gemNytArr()">Opret arrangement</button>
      <button class="knap-sek sm" onclick="document.getElementById('opret-arr-form').style.display='none'">Annuller</button>
    </div>
    <div id="oaf-status" class="form-status mt1" style="display:none"></div>
  </div>

  <div class="arr-liste-admin">
    ${arr.map(a=>{
      const statusKlasse = a.status==='aflyst' ? 'style="opacity:.6"' : '';
      return `
    <div class="arr-kort-admin" ${statusKlasse}>
      <div style="display:flex;align-items:center;gap:.5rem;width:100%">
        <div class="aka-dato" onclick="adArrTogglePromo('${esc(a.id)}')" style="cursor:pointer">${datoKort(a.dato)}</div>
        <div class="aka-info" onclick="adArrTogglePromo('${esc(a.id)}')" style="cursor:pointer;flex:1">
          <strong>${esc(a.titel)}</strong>
          <span class="muted">${esc(a.type)}${a.status==='aflyst'?' · <em style="color:#ef4444">AFLYST</em>':''}</span>
          ${a.billede ? `<span class="aka-billede-ok">📷</span>` : ''}
        </div>
        <div style="display:flex;gap:.4rem;flex-shrink:0">
          <button class="knap-sek sm" title="Deltagelsesoversigt" onclick="visDeltagerOversigt('${esc(a.id)}','${esc(a.titel)}')">👥</button>
          ${a.status!=='aflyst' ? `<button class="knap-sek sm" style="color:#dc2626" title="Aflys arrangement" onclick="aflysArr('${esc(a.id)}','${esc(a.titel)}')">Aflys</button>` : ''}
        </div>
        <svg onclick="adArrTogglePromo('${esc(a.id)}')" style="flex-shrink:0;opacity:.5;cursor:pointer" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
      </div>
      <div style="font-size:.8rem;color:#6b7280;margin-top:.3rem;padding-left:3.5rem">
        Frist: ${a.frist?datoKort(a.frist):'–'} · Maks: ${a.maks||'–'} · Sted: ${esc(a.sted||'–')}
      </div>
    </div>
    <div class="arr-promo-panel" id="arr-promo-${esc(a.id)}" style="display:none">
      ${adArrRedigerForm(a)}
    </div>`;
    }).join('')}
  </div>
</div>

<!-- Deltagelsesoversigt modal -->
<div id="deltager-modal" class="modal-overlay" style="display:none" onclick="if(event.target===this)this.style.display='none'">
  <div class="modal-boks" style="max-width:700px;width:95vw;max-height:85vh;overflow-y:auto">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
      <h3 id="deltager-modal-titel" style="margin:0">Deltagelsesoversigt</h3>
      <button class="knap-sek sm" onclick="document.getElementById('deltager-modal').style.display='none'">✕</button>
    </div>
    <div style="display:flex;gap:.5rem;margin-bottom:1rem;flex-wrap:wrap">
      <input type="text" id="deltager-soeg" class="input-felt" placeholder="Søg navn eller e-mail…" oninput="filterDeltagere()" style="flex:1;min-width:180px">
      <button class="knap-sek sm" onclick="eksporterDeltagerExcel()">Excel-export</button>
      <button class="knap-sek sm" onclick="visManuelTilmeldForm()">+ Manuel tilmelding</button>
    </div>
    <div id="manuel-tilmeld-form" style="display:none" class="arr-crud-form">
      <h4 style="margin-top:0">Manuel tilmelding</h4>
      <div style="display:flex;gap:.5rem;flex-wrap:wrap">
        <input type="text" id="mt-navn" class="input-felt" placeholder="Fulde navn *" style="flex:1">
        <input type="email" id="mt-email" class="input-felt" placeholder="E-mail *" style="flex:1">
        <input type="text" id="mt-virk" class="input-felt" placeholder="Virksomhed" style="flex:1">
      </div>
      <div style="display:flex;gap:.5rem;margin-top:.5rem">
        <button class="knap-p sm" onclick="gemManuelTilmelding()">Tilmeld</button>
        <button class="knap-sek sm" onclick="document.getElementById('manuel-tilmeld-form').style.display='none'">Annuller</button>
      </div>
      <div id="mt-status" class="form-status mt1" style="display:none"></div>
    </div>
    <div id="deltager-liste-vis">Henter…</div>
  </div>
</div>`;
}

function adArrRedigerForm(a) {
  return `
<div class="arr-promo-form">
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:.75rem" class="arr-rediger-grid">
    <div class="form-row">
      <label>Titel</label>
      <input type="text" class="input-felt" id="red-titel-${esc(a.id)}" value="${esc(a.titel||'')}">
    </div>
    <div class="form-row">
      <label>Type</label>
      <select class="input-felt" id="red-type-${esc(a.id)}">
        ${['Netværksmøde','Golfdag','Generalforsamling','Foredrag','Andet'].map(t=>`<option${a.type===t?' selected':''}>${t}</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <label>Dato (DD.MM.YYYY)</label>
      <input type="text" class="input-felt" id="red-dato-${esc(a.id)}" value="${esc(a.dato||'')}">
    </div>
    <div class="form-row">
      <label>Frist (DD.MM.YYYY)</label>
      <input type="text" class="input-felt" id="red-frist-${esc(a.id)}" value="${esc(a.frist||'')}">
    </div>
    <div class="form-row">
      <label>Maks deltagere</label>
      <input type="number" class="input-felt" id="red-maks-${esc(a.id)}" value="${esc(String(a.maks||40))}">
    </div>
    <div class="form-row">
      <label>Sted</label>
      <input type="text" class="input-felt" id="red-sted-${esc(a.id)}" value="${esc(a.sted||'')}">
    </div>
    <div class="form-row">
      <label>Pris</label>
      <input type="text" class="input-felt" id="red-pris-${esc(a.id)}" value="${esc(a.pris||'')}">
    </div>
  </div>
  <div class="form-row">
    <label>Kort beskrivelse</label>
    <textarea class="input-felt" id="red-beskrivelse-${esc(a.id)}" rows="2">${esc(a.beskrivelse||'')}</textarea>
  </div>
  <div class="form-row">
    <label>Salgstekst (promo)</label>
    <textarea class="input-felt" id="red-salgstekst-${esc(a.id)}" rows="3">${esc(a.salgstekst||'')}</textarea>
  </div>
  <div class="form-row">
    <label>Motivationsbillede (URL)</label>
    <input type="url" class="input-felt" id="red-billede-${esc(a.id)}" value="${esc(a.billede||'')}" placeholder="https://...">
    <small class="muted">Frit licenseret billede (Wikimedia Commons m.fl.)</small>
  </div>
  <div class="form-row">
    <label>Eksterne links</label>
    <div id="red-links-liste-${esc(a.id)}">
      ${(a.eksterneLinks||[]).map((l,i)=>`
      <div class="promo-link-rad" id="red-linkrad-${esc(a.id)}-${i}">
        <input type="text" class="input-felt" style="flex:1" value="${esc(l.tekst)}" placeholder="Knaptekst" id="red-linktekst-${esc(a.id)}-${i}">
        <input type="url" class="input-felt" style="flex:2" value="${esc(l.url)}" placeholder="https://..." id="red-linkurl-${esc(a.id)}-${i}">
        <button class="knap-sek sm" type="button" onclick="fjernRedLink('${esc(a.id)}',${i})">×</button>
      </div>`).join('')}
    </div>
    <button class="knap-sek sm" type="button" onclick="tilfoejRedLink('${esc(a.id)}')">+ Tilføj link</button>
  </div>
  <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
    <button class="knap-p sm" onclick="gemArrOpdatering('${esc(a.id)}')">Gem ændringer i Sheets</button>
    <button class="knap-sek sm" onclick="adArrForhaandsvisArr('${esc(a.id)}')">Forhåndsvis</button>
    <button class="knap-sek sm" onclick="gemArrPromoLokalt('${esc(a.id)}')">Gem lokalt (promo-overlay)</button>
  </div>
  <div id="red-status-${esc(a.id)}" class="form-status mt1" style="display:none"></div>
</div>`;
}

function adArrPromoForm(a) {
  const linksJson = JSON.stringify(a.eksterneLinks || []).replace(/"/g,'&quot;');
  return `
<div class="arr-promo-form">
  <div class="form-row">
    <label>Motivationsbillede (URL)</label>
    <input type="url" class="input-felt" id="promo-billede-${esc(a.id)}"
      placeholder="https://..." value="${esc(a.billede||'')}">
    <small class="muted">Brug Wikimedia Commons eller andet frit licenseret billede. Indsæt direkte URL.</small>
  </div>
  <div class="form-row">
    <label>Salgstekst</label>
    <textarea class="input-felt" id="promo-salgstekst-${esc(a.id)}" rows="3"
      placeholder="Kort, engagerende beskrivelse der sælger arrangementet…">${esc(a.salgstekst||'')}</textarea>
  </div>
  <div class="form-row">
    <label>Eksterne links</label>
    <div id="promo-links-liste-${esc(a.id)}">
      ${(a.eksterneLinks||[]).map((l,i)=>`
      <div class="promo-link-rad" id="promo-linkrad-${esc(a.id)}-${i}">
        <input type="text" class="input-felt" style="flex:1" value="${esc(l.tekst)}" placeholder="Knaptekst" id="promo-linktekst-${esc(a.id)}-${i}">
        <input type="url" class="input-felt" style="flex:2" value="${esc(l.url)}" placeholder="https://..." id="promo-linkurl-${esc(a.id)}-${i}">
        <button class="knap-sek sm" type="button" onclick="fjernPromoLink('${esc(a.id)}',${i})">×</button>
      </div>`).join('')}
    </div>
    <button class="knap-sek sm" type="button" onclick="tilfoejPromoLink('${esc(a.id)}')">+ Tilføj link</button>
  </div>
  <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
    <button class="knap-p sm" type="button" onclick="gemArrPromo('${esc(a.id)}')">Gem ændringer</button>
    <button class="knap-sek sm" type="button" onclick="adArrForhaandsvisArr('${esc(a.id)}')">Forhåndsvis</button>
  </div>
  <div id="promo-status-${esc(a.id)}" class="form-status mt1" style="display:none"></div>
</div>`;
}

function adArrTogglePromo(id) {
  const panel = document.getElementById('arr-promo-' + id);
  if (!panel) return;
  const åben = panel.style.display !== 'none';
  document.querySelectorAll('.arr-promo-panel').forEach(p => { p.style.display = 'none'; });
  if (!åben) {
    panel.style.display = 'block';
    panel.scrollIntoView({ behavior:'smooth', block:'nearest' });
  }
}

function tilfoejPromoLink(arrId) {
  const container = document.getElementById('promo-links-liste-' + arrId);
  if (!container) return;
  const i = container.querySelectorAll('.promo-link-rad').length;
  const div = document.createElement('div');
  div.className = 'promo-link-rad';
  div.id = `promo-linkrad-${arrId}-${i}`;
  div.innerHTML = `
    <input type="text" class="input-felt" style="flex:1" placeholder="Knaptekst" id="promo-linktekst-${arrId}-${i}">
    <input type="url" class="input-felt" style="flex:2" placeholder="https://..." id="promo-linkurl-${arrId}-${i}">
    <button class="knap-sek sm" type="button" onclick="fjernPromoLink('${arrId}',${i})">×</button>`;
  container.appendChild(div);
}

function fjernPromoLink(arrId, idx) {
  const rad = document.getElementById(`promo-linkrad-${arrId}-${idx}`);
  if (rad) rad.remove();
}

/* ---- Rediger-form hjælpefunktioner ---- */
function tilfoejRedLink(arrId) {
  const container = document.getElementById('red-links-liste-' + arrId);
  if (!container) return;
  const i = container.querySelectorAll('.promo-link-rad').length;
  const div = document.createElement('div');
  div.className = 'promo-link-rad';
  div.id = `red-linkrad-${arrId}-${i}`;
  div.innerHTML = `
    <input type="text" class="input-felt" style="flex:1" placeholder="Knaptekst" id="red-linktekst-${arrId}-${i}">
    <input type="url" class="input-felt" style="flex:2" placeholder="https://..." id="red-linkurl-${arrId}-${i}">
    <button class="knap-sek sm" type="button" onclick="fjernRedLink('${arrId}',${i})">×</button>`;
  container.appendChild(div);
}

function fjernRedLink(arrId, idx) {
  const rad = document.getElementById(`red-linkrad-${arrId}-${idx}`);
  if (rad) rad.remove();
}

function _samlRedLinks(arrId) {
  const container = document.getElementById('red-links-liste-' + arrId);
  const nyeLinks = [];
  if (container) {
    container.querySelectorAll('.promo-link-rad').forEach(rad => {
      const inputs = rad.querySelectorAll('input');
      if (inputs.length >= 2) {
        const tekst = inputs[0].value.trim();
        const url   = inputs[1].value.trim();
        if (tekst && url) nyeLinks.push({ tekst, url });
      }
    });
  }
  return nyeLinks;
}

async function gemArrOpdatering(arrId) {
  const statusEl = document.getElementById('red-status-' + arrId);
  const felt = id => document.getElementById(id)?.value?.trim();
  const opdateringer = {
    id:           arrId,
    titel:        felt(`red-titel-${arrId}`),
    type:         felt(`red-type-${arrId}`),
    dato:         felt(`red-dato-${arrId}`),
    frist:        felt(`red-frist-${arrId}`),
    maks:         Number(felt(`red-maks-${arrId}`)) || 40,
    sted:         felt(`red-sted-${arrId}`),
    pris:         felt(`red-pris-${arrId}`),
    beskrivelse:  felt(`red-beskrivelse-${arrId}`),
    salgstekst:   felt(`red-salgstekst-${arrId}`),
    billede:      felt(`red-billede-${arrId}`),
    eksterneLinks: _samlRedLinks(arrId)
  };
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Gemmer i Google Sheets…'; }
  try {
    const r = await adminFetch({ handling:'adminOpdaterArr', ...opdateringer });
    if (!r.ok) throw new Error(r.fejl || 'Ukendt fejl');
    // Opdatér promo-overlay lokalt også
    let po = DB.get('ek_arr_promo') || {};
    po[arrId] = { billede: opdateringer.billede, salgstekst: opdateringer.salgstekst, eksterneLinks: opdateringer.eksterneLinks };
    DB.set('ek_arr_promo', po);
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='✓ Gemt i Google Sheets og synkroniseret.'; }
    // Opdatér backend-cache
    if (r.arr) DB.set('ek_arr_backend', r.arr);
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

function gemArrPromoLokalt(arrId) {
  const felt = id => document.getElementById(id)?.value?.trim();
  let po = DB.get('ek_arr_promo') || {};
  po[arrId] = {
    billede:      felt(`red-billede-${arrId}`),
    salgstekst:   felt(`red-salgstekst-${arrId}`),
    eksterneLinks: _samlRedLinks(arrId)
  };
  DB.set('ek_arr_promo', po);
  const statusEl = document.getElementById('red-status-' + arrId);
  if (statusEl) {
    statusEl.style.display='block'; statusEl.className='form-status ok';
    statusEl.textContent='Gemt lokalt ✓ — synligbart straks på forsiden.';
    setTimeout(()=>{ statusEl.style.display='none'; }, 3000);
  }
}

function visOpretArrForm() {
  const form = document.getElementById('opret-arr-form');
  if (!form) return;
  form.style.display = form.style.display==='none' ? 'block' : 'none';
  if (form.style.display==='block') form.scrollIntoView({ behavior:'smooth', block:'nearest' });
}

async function gemNytArr() {
  const statusEl = document.getElementById('oaf-status');
  const felt = id => document.getElementById(id)?.value?.trim();
  const data = {
    titel:       felt('oaf-titel'),
    type:        felt('oaf-type'),
    dato:        felt('oaf-dato'),
    frist:       felt('oaf-frist'),
    maks:        Number(felt('oaf-maks')) || 40,
    sted:        felt('oaf-sted'),
    pris:        felt('oaf-pris'),
    beskrivelse: felt('oaf-beskrivelse'),
    salgstekst:  felt('oaf-salgstekst'),
    billede:     felt('oaf-billede')
  };
  if (!data.titel) {
    if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status fejl'; statusEl.textContent='Titel er påkrævet.'; }
    return;
  }
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Opretter arrangement…'; }
  try {
    const r = await adminFetch({ handling:'adminGemArr', ...data });
    if (!r.ok) throw new Error(r.fejl || 'Ukendt fejl');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='✓ Arrangement oprettet i Google Sheets!'; }
    if (r.arr) DB.set('ek_arr_backend', r.arr);
    setTimeout(() => { navTil('admin'); }, 1500);
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

async function aflysArr(arrId, titel) {
  const besked = prompt(`Aflys "${titel}"?\nSkriv besked til tilmeldte (eller lad stå tom):`);
  if (besked === null) return; // annulleret
  if (!confirm(`Bekræft: Aflys arrangementet "${titel}"? Alle tilmeldte modtager aflysningsmail.`)) return;
  const statusEl = document.getElementById('arr-sync-status');
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Aflyser…'; }
  try {
    const r = await adminFetch({ handling:'adminAflysArr', arrId, besked });
    if (!r.ok) throw new Error(r.fejl || 'Ukendt fejl');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent=`✓ "${titel}" er aflyst. Aflysningsmail sendt til alle tilmeldte.`; }
    if (r.arr) DB.set('ek_arr_backend', r.arr);
    setTimeout(() => { navTil('admin'); }, 2000);
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

/* ---- Deltagelsesoversigt ---- */
let _aktivArrIdModal = null;
let _alleDeltagerData = null;

async function visDeltagerOversigt(arrId, titel) {
  _aktivArrIdModal = arrId;
  _alleDeltagerData = null;
  const modal = document.getElementById('deltager-modal');
  const titelEl = document.getElementById('deltager-modal-titel');
  const listeEl = document.getElementById('deltager-liste-vis');
  if (!modal) return;
  if (titelEl) titelEl.textContent = `Deltagelsesoversigt: ${titel}`;
  if (listeEl) listeEl.textContent = 'Henter…';
  modal.style.display = 'flex';
  const soeg = document.getElementById('deltager-soeg');
  if (soeg) soeg.value = '';
  document.getElementById('manuel-tilmeld-form').style.display = 'none';
  try {
    const r = await adminFetch({ handling:'adminHentAlt' });
    if (!r.ok) throw new Error(r.fejl);
    const tilmeldte  = (r.tilmeldte||[]).filter(t=>t.arrId===arrId);
    const venteliste = (r.venteliste||[]).filter(t=>t.arrId===arrId);
    const afmeldte   = (r.afmeldte||[]).filter(t=>t.arrId===arrId);
    _alleDeltagerData = { tilmeldte, venteliste, afmeldte };
    renderDeltagerListe();
  } catch(e) {
    if (listeEl) listeEl.innerHTML = `<p style="color:#ef4444">Fejl: ${esc(e.message)}</p>`;
  }
}

function renderDeltagerListe(soegTerm='') {
  const listeEl = document.getElementById('deltager-liste-vis');
  if (!listeEl || !_alleDeltagerData) return;
  const filter = t => {
    if (!soegTerm) return true;
    const s = soegTerm.toLowerCase();
    return (t.navn||'').toLowerCase().includes(s) ||
           (t.email||'').toLowerCase().includes(s) ||
           (t.virksomhed||'').toLowerCase().includes(s);
  };
  const { tilmeldte, venteliste, afmeldte } = _alleDeltagerData;
  const visT = tilmeldte.filter(filter);
  const visV = venteliste.filter(filter);
  const visA = afmeldte.filter(filter);

  const tblRek = (liste, type) => liste.length === 0 ? '' : `
    <table class="ad-tbl" style="margin-top:.75rem">
      <thead><tr><th>#</th><th>Navn</th><th>E-mail</th><th>Virksomhed</th><th>Dato</th><th>Handlinger</th></tr></thead>
      <tbody>${liste.map((t,i)=>`
        <tr>
          <td>${i+1}</td>
          <td>${esc(t.navn||'–')}</td>
          <td>${esc(t.email||'–')}</td>
          <td>${esc(t.virksomhed||'–')}</td>
          <td>${esc(t.dato||t.tilmeldtDato||'–')}</td>
          <td>${type==='tilmeldt' ? `<button class="knap-sek sm" style="color:#dc2626" onclick="adminAfmeldDeltager('${esc(t.email)}','${esc(_aktivArrIdModal)}')">Afmeld</button>` : ''}
              ${type==='venteliste' ? `<button class="knap-sek sm" onclick="adminFlytFraVenteliste('${esc(t.email)}','${esc(_aktivArrIdModal)}')">Rykup</button>` : ''}
          </td>
        </tr>`).join('')}
      </tbody>
    </table>`;

  listeEl.innerHTML = `
    <div style="display:flex;gap:1rem;margin-bottom:.75rem;font-size:.9rem">
      <span>✅ Tilmeldte: <strong>${tilmeldte.length}</strong></span>
      <span>⏳ Venteliste: <strong>${venteliste.length}</strong></span>
      <span>❌ Afmeldte: <strong>${afmeldte.length}</strong></span>
    </div>
    ${visT.length+visV.length+visA.length===0 ? '<p class="muted">Ingen matcher søgningen.</p>' : ''}
    ${visT.length ? `<h4 style="margin:.5rem 0 0">Tilmeldte (${visT.length})</h4>${tblRek(visT,'tilmeldt')}` : ''}
    ${visV.length ? `<h4 style="margin:1rem 0 0;color:var(--g)">Venteliste (${visV.length})</h4>${tblRek(visV,'venteliste')}` : ''}
    ${visA.length ? `<h4 style="margin:1rem 0 0;color:#6b7280">Afmeldte (${visA.length})</h4>${tblRek(visA,'afmeldt')}` : ''}
  `;
}

function filterDeltagere() {
  const soeg = document.getElementById('deltager-soeg')?.value?.trim();
  renderDeltagerListe(soeg);
}

function eksporterDeltagerExcel() {
  if (!_alleDeltagerData) return;
  const { tilmeldte, venteliste } = _alleDeltagerData;
  const rækker = [
    ['Status','Navn','E-mail','Virksomhed','Dato'],
    ...tilmeldte.map(t=>['Tilmeldt', t.navn||'', t.email||'', t.virksomhed||'', t.dato||t.tilmeldtDato||'']),
    ...venteliste.map(t=>['Venteliste', t.navn||'', t.email||'', t.virksomhed||'', t.dato||''])
  ];
  const csv = rækker.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n');
  const bom = '﻿'; // UTF-8 BOM for Excel
  const blob = new Blob([bom+csv], { type:'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href=url; a.download=`deltagere-${_aktivArrIdModal}.csv`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function visManuelTilmeldForm() {
  const f = document.getElementById('manuel-tilmeld-form');
  if (f) f.style.display = f.style.display==='none'?'block':'none';
}

async function gemManuelTilmelding() {
  const statusEl = document.getElementById('mt-status');
  const navn  = document.getElementById('mt-navn')?.value?.trim();
  const email = document.getElementById('mt-email')?.value?.trim();
  const virk  = document.getElementById('mt-virk')?.value?.trim();
  if (!navn || !email) {
    if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status fejl'; statusEl.textContent='Navn og e-mail er påkrævet.'; }
    return;
  }
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Registrerer…'; }
  try {
    const r = await adminFetch({ handling:'tilmeld', arrId:_aktivArrIdModal, navn, email, virksomhed:virk||'', adminManuel:true });
    if (!r.ok) throw new Error(r.fejl || r.besked || 'Ukendt fejl');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='✓ Tilmeldt!'; }
    ['mt-navn','mt-email','mt-virk'].forEach(id => { const el=document.getElementById(id); if(el) el.value=''; });
    // Genindlæs oversigten
    const titEl = document.getElementById('deltager-modal-titel');
    await visDeltagerOversigt(_aktivArrIdModal, titEl?.textContent?.replace('Deltagelsesoversigt: ','') || '');
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

async function adminAfmeldDeltager(email, arrId) {
  if (!confirm(`Afmeld ${email} fra dette arrangement?`)) return;
  try {
    const r = await adminFetch({ handling:'afmeld', arrId, email, adminManuel:true });
    if (!r.ok) throw new Error(r.fejl || 'Fejl ved afmelding');
    const titEl = document.getElementById('deltager-modal-titel');
    await visDeltagerOversigt(arrId, titEl?.textContent?.replace('Deltagelsesoversigt: ','') || '');
  } catch(e) {
    alert('Afmelding fejlede: '+e.message);
  }
}

async function adminFlytFraVenteliste(email, arrId) {
  if (!confirm(`Flyt ${email} fra venteliste til tilmeldte?`)) return;
  try {
    const r = await adminFetch({ handling:'adminFlytFraVenteliste', arrId, email });
    if (!r.ok) throw new Error(r.fejl || 'Fejl');
    const titEl = document.getElementById('deltager-modal-titel');
    await visDeltagerOversigt(arrId, titEl?.textContent?.replace('Deltagelsesoversigt: ','') || '');
  } catch(e) {
    alert('Fejl: '+e.message);
  }
}

function gemArrPromo(arrId) {
  // Hent værdier fra formularen (gammel promo-overlay funktion — nu bruger vi primært gemArrPromoLokalt)
  const billedeEl = document.getElementById('promo-billede-' + arrId);
  const salgstekstEl = document.getElementById('promo-salgstekst-' + arrId);
  const statusEl = document.getElementById('promo-status-' + arrId);

  const nytBillede = billedeEl ? billedeEl.value.trim() : '';
  const nySalgstekst = salgstekstEl ? salgstekstEl.value.trim() : '';

  // Saml links
  const linksContainer = document.getElementById('promo-links-liste-' + arrId);
  const nyeLinks = [];
  if (linksContainer) {
    linksContainer.querySelectorAll('.promo-link-rad').forEach(rad => {
      const inputs = rad.querySelectorAll('input');
      if (inputs.length >= 2) {
        const tekst = inputs[0].value.trim();
        const url = inputs[1].value.trim();
        if (tekst && url) nyeLinks.push({ tekst, url });
      }
    });
  }

  // Opdatér i DB-overlay
  let promoOverlay = DB.get('ek_arr_promo') || {};
  promoOverlay[arrId] = {
    billede: nytBillede,
    salgstekst: nySalgstekst,
    eksterneLinks: nyeLinks
  };
  DB.set('ek_arr_promo', promoOverlay);

  if (statusEl) {
    statusEl.style.display = 'block';
    statusEl.className = 'form-status ok';
    statusEl.textContent = 'Gemt ✓ — ændringer vises straks på forsiden, i kalender og pop-up.';
    setTimeout(() => { statusEl.style.display = 'none'; }, 3500);
  }
}

function adArrForhaandsvis() {
  // Forhåndsvis popup med næste arrangement
  _popupVist = false;
  initPopup();
}

function adNulstilPopupHistorik() {
  // Slet alle "vis ikke igen"-nøgler for arrangementer og manuelle beskeder
  const keysToDelete = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && (k.startsWith('popup_vist_arr_') || k.startsWith('popup_vist_manuel_'))) {
      keysToDelete.push(k);
    }
  }
  keysToDelete.forEach(k => localStorage.removeItem(k));
  _popupVist = false;
  const st = document.getElementById('arr-sync-status');
  if (st) {
    st.style.display = 'block';
    st.className = 'form-status mt1 ok';
    st.textContent = `Pop-up historik nulstillet (${keysToDelete.length} nøgler slettet). Pop-up vises igen ved næste besøg.`;
    setTimeout(() => { st.style.display = 'none'; }, 4000);
  }
}

function adArrForhaandsvisArr(arrId) {
  // Forhåndsvis popup for specifikt arrangement
  const arr = hentAktiveArr();
  const a = arr.find(x => x.id === arrId);
  if (!a) return;
  _popupVist = false;
  _visPopup({
    eyebrow:      'Forhåndsvisning — ' + a.type,
    titel:        a.titel,
    salgstekst:   a.salgstekst || '',
    dateTekst:    _datoKort(a.dato),
    arrId:        a.id,
    billede:      a.billede || '',
    eksterneLinks: a.eksterneLinks || [],
    noegle:       '__forhåndsvis__',
    visEnGang:    false
  }, 0);
  _popupVist = false; // tillad genvisning
}

async function syncArrFraBackend() {
  const statusEl = document.getElementById('arr-sync-status');
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Henter fra Google Sheets…'; }
  try {
    const r = await adminFetch({ handling:'adminHentAlt' });
    if (!r.ok) throw new Error(r.fejl || 'Fejl fra server');
    if (r.arrangementer) DB.set('ek_arr_backend', r.arrangementer);
    if (r.tilmeldte)     DB.set('ek_tilmeldte_backend', r.tilmeldte);
    if (r.venteliste)    DB.set('ek_venteliste_backend', r.venteliste);
    if (r.afmeldte)      DB.set('ek_afmeldte_backend', r.afmeldte);
    const antal = (r.arrangementer||[]).length;
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent=`✓ ${antal} arrangementer synkroniseret fra Google Sheets.`; }
    setTimeout(() => { navTil('admin'); }, 1500);
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

function adKomm() {
  const cfOk = CONFIG.pushWorkerUrl && !CONFIG.pushWorkerUrl.startsWith('INDSÆT');
  const arr = hentAktiveArr().filter(a=>a.status!=='aflyst');
  return `
<div class="ad-sek" style="border-left:4px solid ${cfOk?'#22c55e':'#b8973a'}">
  <h3 class="ad-sek-h">🔔 Web Push — Cloudflare Worker</h3>
  <div class="push-info-boks">
    <p><strong>${cfOk?'✅ Cloudflare Worker konfigureret':'⚠️ Cloudflare Worker ikke konfigureret'}</strong></p>
    ${cfOk ? `<p>Push sendes via CF Worker: <code>${esc(CONFIG.pushWorkerUrl)}</code></p>`
           : `<p>Sæt <code>CONFIG.pushWorkerUrl</code> i app.js til din CF Worker URL. Se installationsvejledningen.</p>`}
  </div>
  <div style="margin-top:1rem">
    <h4>Aktive push-abonnementer</h4>
    <div id="push-abonnenter-vis">Henter…</div>
    <button class="knap-sek sm" onclick="hentPushAbonnenter()">Opdater</button>
  </div>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">🎯 Send arrangement-push (smart filtrering)</h3>
  <p class="muted mb1">Push sendes til alle abonnenter — tilmeldte til det valgte arrangement springes automatisk over (de modtager allerede e-mail-påmindelser).</p>
  <form onsubmit="sendArrPush(event)">
    <div class="form-row">
      <label>Vælg arrangement</label>
      <select id="ap-arr" class="input-felt">
        <option value="">— Ingen filtrering (send til alle) —</option>
        ${arr.map(a=>`<option value="${esc(a.id)}">${esc(a.titel)} (${datoKort(a.dato)})</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <label>Overskrift</label>
      <input type="text" id="ap-titel" class="input-felt" required placeholder="F.eks. Tilmeld dig nu!">
    </div>
    <div class="form-row">
      <label>Besked</label>
      <textarea id="ap-besked" class="input-felt" rows="3" required placeholder="Kort besked til modtagerne…"></textarea>
    </div>
    <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
      <button type="submit" class="knap-p">Send push</button>
      <button type="button" class="knap-sek" onclick="forhåndsvisPush()">Forhåndsvis</button>
    </div>
    <div id="ap-status" class="form-status mt1" style="display:none"></div>
  </form>
  <div id="ap-preview" style="display:none;margin-top:1rem;padding:1rem;background:var(--cr2);border-radius:8px;border:1px solid var(--g)">
    <strong>Push-forhåndsvisning:</strong><br>
    <div id="ap-preview-indhold"></div>
  </div>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">⏰ Automatiske påmindelser</h3>
  <p class="muted mb1">Sendes automatisk via daglig trigger i Apps Script kl. 08:00 (e-mail + push).</p>
  <div class="paamind-grid">
    <div class="paamind-kort"><strong>14 dage før tilmeldingsfrist</strong><span class="muted">Push til alle abonnenter (ekskl. tilmeldte)</span></div>
    <div class="paamind-kort"><strong>7 dage før tilmeldingsfrist</strong><span class="muted">E-mail + push til tilmeldte</span></div>
    <div class="paamind-kort"><strong>3 dage før tilmeldingsfrist</strong><span class="muted">E-mail + push til tilmeldte</span></div>
    <div class="paamind-kort"><strong>1 dag før tilmeldingsfrist</strong><span class="muted">E-mail + push til tilmeldte</span></div>
    <div class="paamind-kort"><strong>1 dag før arrangement</strong><span class="muted">E-mail + push til tilmeldte</span></div>
  </div>
  <h4 style="margin-top:1.5rem">Forventede udsendelser (næste 30 dage)</h4>
  <div id="paamind-preview-vis">Henter…</div>
  <button class="knap-sek sm" onclick="hentPaamindPreview()">Opdater preview</button>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">✉️ Send manuel besked</h3>
  <form onsubmit="sendManuelBesked(event)">
    <div class="form-row">
      <label>Målgruppe</label>
      <select id="mb-maalgruppe" class="input-felt">
        <option value="alle_medl">Alle erhvervsmedlemmer (Brevo-liste)</option>
        <option value="tilmeldte">Tilmeldte til specifikt arrangement</option>
      </select>
    </div>
    <div class="form-row" id="mb-arr-vaelg" style="display:none">
      <label>Arrangement</label>
      <select id="mb-arr" class="input-felt">
        ${arr.map(a=>`<option value="${esc(a.id)}">${esc(a.titel)} (${datoKort(a.dato)})</option>`).join('')}
      </select>
    </div>
    <div class="form-row">
      <label>Kanal</label>
      <select id="mb-kanal" class="input-felt">
        <option value="begge">E-mail + push (begge)</option>
        <option value="email">Kun e-mail</option>
        <option value="push">Kun push-notifikation</option>
      </select>
    </div>
    <div class="form-row">
      <label>Emne</label>
      <input type="text" id="mb-emne" class="input-felt" required placeholder="Emne…">
    </div>
    <div class="form-row">
      <label>Indhold</label>
      <textarea id="mb-indhold" class="input-felt" rows="5" required placeholder="Skriv beskeden…"></textarea>
    </div>
    <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
      <button type="submit" class="knap-p">Send besked</button>
      <button type="button" class="knap-sek" onclick="sendTestBesked()">Send testbesked til admin</button>
    </div>
    <div id="mb-status" class="form-status mt1" style="display:none"></div>
  </form>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">📋 Udsendelseshistorik</h3>
  <div id="email-historik-vis">Henter…</div>
  <button class="knap-sek sm" onclick="hentEmailHistorik()">Opdater</button>
</div>`;
}

function _bindKommEvents() {
  // Sæt event listener for målgruppe-skifte
  const mg = document.getElementById('mb-maalgruppe');
  const arrVaelg = document.getElementById('mb-arr-vaelg');
  if (mg && arrVaelg) {
    mg.addEventListener('change', ()=>{ arrVaelg.style.display = mg.value==='tilmeldte'?'block':'none'; });
  }
  // Auto-hent data til kommunikationspanelet
  hentPushAbonnenter();
  hentPaamindPreview();
  hentEmailHistorik();
}

async function sendArrPush(evt) {
  evt.preventDefault();
  const statusEl = document.getElementById('ap-status');
  const arrId  = document.getElementById('ap-arr')?.value || '';
  const titel  = document.getElementById('ap-titel')?.value?.trim();
  const besked = document.getElementById('ap-besked')?.value?.trim();
  if (!titel || !besked) return;
  const arrNavn = arrId ? (hentAktiveArr().find(a=>a.id===arrId)?.titel || '') : '';
  const bekraeft = arrId
    ? `Send push til alle abonnenter UNDTAGEN allerede tilmeldte til "${arrNavn}"?`
    : 'Send push til ALLE abonnenter? (ingen filtrering)';
  if (!confirm(bekraeft)) return;
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Sender push…'; }
  try {
    const r = await adminFetch({ handling:'adminSendPush', titel, besked, arrId: arrId||undefined, url: CONFIG.scriptUrl });
    if (!r.ok) throw new Error(r.fejl || 'Ukendt fejl');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent=`✓ Push sendt til ${r.sendt||0} abonnenter (${r.sprungetOver||0} sprunget over).`; }
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

function forhåndsvisPush() {
  const titel  = document.getElementById('ap-titel')?.value?.trim() || '(ingen overskrift)';
  const besked = document.getElementById('ap-besked')?.value?.trim() || '(ingen besked)';
  const preview = document.getElementById('ap-preview');
  const indhold = document.getElementById('ap-preview-indhold');
  if (!preview || !indhold) return;
  indhold.innerHTML = `<strong>${esc(titel)}</strong><br>${esc(besked)}`;
  preview.style.display = preview.style.display==='none' ? 'block' : 'none';
}

function adNyheder() {
  const nyheder = DB.get('ek_nyheder') || [];
  return `
<div class="ad-sek">
  <h3 class="ad-sek-h">Nyheder</h3>
  <form onsubmit="opretNyhed(event)">
    <div class="form-row"><label>Overskrift</label><input type="text" id="ny-titel" class="input-felt" required></div>
    <div class="form-row"><label>Tekst</label><textarea id="ny-tekst" class="input-felt" rows="4" required></textarea></div>
    <div class="form-row"><label>Link (valgfrit)</label><input type="url" id="ny-link" class="input-felt"></div>
    <button type="submit" class="knap-p">Publicér nyhed</button>
    <div id="ny-status" class="form-status mt1" style="display:none"></div>
  </form>
  <div class="nyhed-admin-liste mt1">
    ${nyheder.map((n,i)=>`
    <div class="nyhed-admin-kort">
      <strong>${esc(n.titel)}</strong>
      <span class="muted">${datoKort(n.dato||'')}</span>
      <button class="knap-sek sm" onclick="sletNyhed(${i})">Slet</button>
    </div>`).join('') || '<p class="muted">Ingen nyheder.</p>'}
  </div>
</div>`;
}

async function opretNyhed(evt) {
  evt.preventDefault();
  const titel = document.getElementById('ny-titel')?.value?.trim();
  const tekst = document.getElementById('ny-tekst')?.value?.trim();
  const link  = document.getElementById('ny-link')?.value?.trim();
  const statusEl = document.getElementById('ny-status');
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Gemmer…'; }
  try {
    const r = await adminFetch({ handling:'adminOpretNyhed', titel, tekst, link });
    if (!r.ok) throw new Error(r.fejl);
    const nyheder = DB.get('ek_nyheder') || [];
    nyheder.unshift({ titel, tekst, link, dato: new Date().toISOString().slice(0,10) });
    DB.set('ek_nyheder', nyheder);
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='Nyhed publiceret ✓'; }
    evt.target.reset();
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

function sletNyhed(idx) {
  if (!confirm('Slet denne nyhed?')) return;
  const nyheder = (DB.get('ek_nyheder')||[]).filter((_,i)=>i!==idx);
  DB.set('ek_nyheder', nyheder);
  adminFetch({ handling:'adminSletNyhed', idx }).catch(()=>{});
  navTil('admin');
}

/* ----------------------------------------------------------------
   ADMIN – Virksomhedsoversigt
   ---------------------------------------------------------------- */
function adMedlemmer() {
  const liste = hentMedlemsvirksomheder();
  return `
<div class="ad-sek">
  <h3 class="ad-sek-h">Virksomhedsoversigt <span class="medl-antal-badge" style="margin-left:.5rem">${liste.length} virksomheder</span></h3>
  <p class="muted mb1">Tilføj, rediger eller fjern virksomheder. Kilde: <a href="https://lyg.dk/medlemmer/" target="_blank" rel="noopener">lyg.dk/medlemmer</a>.</p>

  <form onsubmit="tilfoejMedlem(event)" style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem;align-items:flex-end">
    <div class="form-row" style="flex:1;min-width:140px;margin:0">
      <label style="font-size:.8rem">Virksomhedsnavn *</label>
      <input type="text" id="medl-ny-navn" class="input-felt" placeholder="Navn…" required>
    </div>
    <div class="form-row" style="flex:1;min-width:200px;margin:0">
      <label style="font-size:.8rem">Hjemmeside (valgfrit)</label>
      <input type="url" id="medl-ny-url" class="input-felt" placeholder="https://…">
    </div>
    <button type="submit" class="knap-p" style="white-space:nowrap;padding:.6rem 1rem">Tilføj virksomhed</button>
  </form>
  <div id="medl-ad-status" class="form-status mb1" style="display:none"></div>

  <div class="medl-ad-liste">
    ${liste.map((m,i) => {
      const navn = typeof m === 'string' ? m : m.navn;
      const url  = typeof m === 'string' ? '' : (m.url || '');
      return `
    <div class="medl-ad-rad" id="medl-rad-${i}">
      <span class="medl-ad-navn">${esc(navn)}</span>
      <span class="medl-ad-url muted" style="font-size:.8rem">${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" style="color:var(--g)">${esc(url)}</a>` : '—'}</span>
      <div class="medl-ad-knapper">
        <button class="knap-sek sm" onclick="redigerMedlem(${i},'${esc(navn).replace(/'/g,"\\'")}','${(url||'').replace(/'/g,"\\'")}')">Rediger</button>
        <button class="knap-sek sm" style="color:#dc2626" onclick="sletMedlem(${i})">Slet</button>
      </div>
    </div>`;
    }).join('')}
  </div>

  <div style="margin-top:1rem;display:flex;gap:.75rem;flex-wrap:wrap">
    <button class="knap-sek sm" onclick="nulstilMedlemmer()">Nulstil til officiel liste</button>
  </div>
</div>`;
}

function tilfoejMedlem(evt) {
  evt.preventDefault();
  const navn = document.getElementById('medl-ny-navn')?.value?.trim();
  const url  = document.getElementById('medl-ny-url')?.value?.trim();
  if (!navn) return;
  const liste = hentMedlemsvirksomheder();
  liste.push({ navn, url: url || '' });
  liste.sort((a,b) => (a.navn||a).localeCompare(b.navn||b, 'da'));
  DB.set('ek_medl', liste);
  const st = document.getElementById('medl-ad-status');
  if (st) { st.style.display='block'; st.className='form-status ok'; st.textContent=`"${navn}" tilføjet ✓`; }
  evt.target.reset();
  navTil('admin');
}

function redigerMedlem(idx, gammeltNavn, gammeltUrl) {
  const nytNavn = prompt('Virksomhedsnavn:', gammeltNavn);
  if (nytNavn === null) return;
  const nyUrl = prompt('Hjemmeside (tomt = ingen link):', gammeltUrl);
  if (nyUrl === null) return;
  const liste = hentMedlemsvirksomheder();
  liste[idx] = { navn: nytNavn.trim(), url: nyUrl.trim() };
  liste.sort((a,b) => (a.navn||a).localeCompare(b.navn||b, 'da'));
  DB.set('ek_medl', liste);
  navTil('admin');
}

function sletMedlem(idx) {
  const liste = hentMedlemsvirksomheder();
  const navn = liste[idx]?.navn || liste[idx] || '';
  if (!confirm(`Slet "${navn}" fra listen?`)) return;
  liste.splice(idx, 1);
  DB.set('ek_medl', liste);
  navTil('admin');
}

function nulstilMedlemmer() {
  if (!confirm('Nulstil til den officielle liste fra lyg.dk? Dine ændringer slettes.')) return;
  DB.del('ek_medl');
  navTil('admin');
}

function adInst() {
  const scriptOk = !CONFIG.scriptUrl.startsWith('INDSÆT');
  const pushOk   = CONFIG.pushWorkerUrl && !CONFIG.pushWorkerUrl.startsWith('INDSÆT');
  return `
<div class="ad-sek">
  <h3 class="ad-sek-h">Teknisk status</h3>
  <div class="inst-info" style="display:grid;gap:.5rem">
    <p><strong>Apps Script:</strong> ${scriptOk?'✅ Konfigureret':'⚠️ Ikke konfigureret — sæt scriptUrl i app.js'}</p>
    <p><strong>Cloudflare Worker:</strong> ${pushOk?'✅ Konfigureret':'⚠️ Ikke konfigureret — sæt pushWorkerUrl i app.js'}</p>
    <p><strong>Version:</strong> v9.4.2</p>
  </div>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">App-indstillinger (lokal)</h3>
  <div class="form-row">
    <label>GolfBox URL</label>
    <input type="url" id="inst-golfbox" class="input-felt" value="${esc(DB.get('ek_golfbox')||CONFIG.golfboxUrl)}">
    <small class="muted">Vises som link i app'en</small>
  </div>
  <button class="knap-p" onclick="gemInstillinger()">Gem lokale indstillinger</button>
  <div id="inst-status" class="form-status mt1" style="display:none"></div>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">Google Sheets-indstillinger</h3>
  <p class="muted mb1">Disse indstillinger gemmes i Google Sheets og deles på tværs af alle admins.</p>
  <div id="sheets-inst-vis">Henter…</div>
  <button class="knap-sek sm" onclick="hentSheetsInst()">Hent fra Sheets</button>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">🧹 GDPR — Slet personoplysninger</h3>
  <p class="muted mb1">Anonymiserer personoplysninger for en specifik person. Handlingen kan ikke fortrydes.</p>
  <div style="display:flex;gap:.5rem;flex-wrap:wrap">
    <input type="email" id="gdpr-email" class="input-felt" placeholder="e-mail@eksempel.dk" style="flex:1">
    <button class="knap-sek" style="color:#dc2626" onclick="gdprSletPerson()">Slet personoplysninger</button>
  </div>
  <div id="gdpr-status" class="form-status mt1" style="display:none"></div>
</div>

<div class="ad-sek">
  <h3 class="ad-sek-h">ℹ️ Informationsbjælke</h3>
  <p class="muted mb1">Vises øverst på forsiden. Gem i Sheets for at gøre den synlig for alle.</p>
  <div class="form-row">
    <label>Besked</label>
    <input type="text" id="bjaelke-besked" class="input-felt" placeholder="F.eks. Tilmeldinger er åbne for 2027!" value="${esc((DB.get('ek_infobjaelke')||{}).besked||'')}">
  </div>
  <div class="form-row">
    <label>Synlig</label>
    <select id="bjaelke-vis" class="input-felt">
      <option value="ja"${(DB.get('ek_infobjaelke')||{}).vis!==false?' selected':''}>Vis bjælke</option>
      <option value="nej"${(DB.get('ek_infobjaelke')||{}).vis===false?' selected':''}>Skjul bjælke</option>
    </select>
  </div>
  <div class="form-row">
    <label>Farve</label>
    <select id="bjaelke-farve" class="input-felt">
      ${['guld','grøn','rød','blå'].map(f=>`<option value="${f}"${(DB.get('ek_infobjaelke')||{}).farve===f?' selected':''}>${f}</option>`).join('')}
    </select>
  </div>
  <div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-top:1rem">
    <button class="knap-p sm" onclick="gemBjaelkeConfig()">Gem i Sheets</button>
    <button class="knap-sek sm" onclick="forhåndsvisBjaelke()">Forhåndsvis</button>
  </div>
  <div id="bjaelke-status" class="form-status mt1" style="display:none"></div>
</div>`;
}

function gemInstillinger() {
  const golfbox = document.getElementById('inst-golfbox')?.value?.trim();
  if (golfbox) DB.set('ek_golfbox', golfbox);
  const statusEl = document.getElementById('inst-status');
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status ok'; statusEl.textContent='Gemt lokalt ✓'; }
}

async function hentSheetsInst() {
  const el = document.getElementById('sheets-inst-vis');
  if (!el) return;
  el.textContent = 'Henter…';
  try {
    const r = await adminFetch({ handling:'adminHentIndstillinger' });
    if (!r.ok) throw new Error(r.fejl || 'Fejl');
    const inst = r.indstillinger || {};
    el.innerHTML = `
      <table class="ad-tbl">
        <thead><tr><th>Nøgle</th><th>Værdi</th></tr></thead>
        <tbody>${Object.entries(inst).map(([k,v])=>`<tr><td>${esc(k)}</td><td>${esc(String(v))}</td></tr>`).join('')}
        </tbody>
      </table>
      <div style="margin-top:1rem">
        <div class="form-row"><label>Nøgle</label><input type="text" id="si-nogle" class="input-felt" placeholder="BREVO_SENDER_EMAIL"></div>
        <div class="form-row"><label>Værdi</label><input type="text" id="si-vaerdi" class="input-felt" placeholder="noreply@lyg.dk"></div>
        <button class="knap-p sm" onclick="gemSheetsInst()">Gem i Sheets</button>
        <div id="si-status" class="form-status mt1" style="display:none"></div>
      </div>`;
  } catch(e) {
    el.innerHTML = `<p style="color:#ef4444">Fejl: ${esc(e.message)}</p><p class="muted">Indstillinger gemmes i Script Properties i Apps Script — ikke her.</p>`;
  }
}

async function gemSheetsInst() {
  const statusEl = document.getElementById('si-status');
  const nøgle  = document.getElementById('si-nogle')?.value?.trim();
  const værdi  = document.getElementById('si-vaerdi')?.value?.trim();
  if (!nøgle) return;
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Gemmer…'; }
  try {
    const r = await adminFetch({ handling:'adminGemIndstillinger', nøgle, værdi });
    if (!r.ok) throw new Error(r.fejl);
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='✓ Gemt i Sheets.'; }
    hentSheetsInst();
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

async function gdprSletPerson() {
  const email = document.getElementById('gdpr-email')?.value?.trim();
  const statusEl = document.getElementById('gdpr-status');
  if (!email) { if(statusEl){statusEl.style.display='block';statusEl.className='form-status fejl';statusEl.textContent='Indtast en e-mail.';} return; }
  if (!confirm(`⚠️ GDPR-sletning: Anonymisér ALLE personoplysninger for ${email}?\n\nHandlingen kan IKKE fortrydes.`)) return;
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Sletter…'; }
  try {
    const r = await adminFetch({ handling:'adminSletPersonoplysninger', email });
    if (!r.ok) throw new Error(r.fejl || 'Fejl');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent=`✓ Personoplysninger for ${email} er anonymiseret.`; }
    document.getElementById('gdpr-email').value = '';
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

async function gemBjaelkeConfig() {
  const statusEl = document.getElementById('bjaelke-status');
  const besked = document.getElementById('bjaelke-besked')?.value?.trim();
  const vis    = document.getElementById('bjaelke-vis')?.value === 'ja';
  const farve  = document.getElementById('bjaelke-farve')?.value || 'guld';
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Gemmer…'; }
  try {
    const r = await adminFetch({ handling:'adminGemBjaelkeKonfig', besked, vis, farve });
    if (!r.ok) throw new Error(r.fejl || 'Fejl');
    DB.set('ek_infobjaelke', { besked, vis, farve });
    opdaterInfoBjaelke({ besked, vis, farve });
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent='✓ Informationsbjælke opdateret.'; }
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

function forhåndsvisBjaelke() {
  const besked = document.getElementById('bjaelke-besked')?.value?.trim();
  const vis    = document.getElementById('bjaelke-vis')?.value === 'ja';
  const farve  = document.getElementById('bjaelke-farve')?.value || 'guld';
  opdaterInfoBjaelke({ besked, vis, farve });
}

/* ================================================================
   MERE-OVERLAY
   ================================================================ */
function pgMere() {
  return `<div class="side-mere"><p>Vælg fra menuen herover.</p></div>`;
}

/* ================================================================
   PUSH-NOTIFIKATIONER
   ================================================================ */
async function opdaterPushKnap() {
  const knap = document.getElementById('push-knap');
  const status = document.getElementById('push-status-vis');
  if (!knap || !status) return;
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    status.innerHTML = '<p class="muted">Push-notifikationer understøttes ikke i denne browser.</p>';
    knap.style.display = 'none';
    return;
  }
  const perm = Notification.permission;
  if (perm === 'granted') {
    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.getSubscription();
    if (sub) {
      status.innerHTML = '<p style="color:#22c55e">✓ Push-notifikationer er aktiveret</p>';
      knap.textContent = 'Deaktiver notifikationer';
    } else {
      status.innerHTML = '<p class="muted">Push-notifikationer er ikke aktiveret</p>';
      knap.textContent = 'Aktiver notifikationer';
    }
  } else if (perm === 'denied') {
    status.innerHTML = '<p class="muted">Push-notifikationer er blokeret af browseren. Tillad dem i browserindstillinger.</p>';
    knap.style.display = 'none';
  } else {
    status.innerHTML = '';
    knap.textContent = 'Aktiver notifikationer';
  }
}

async function togglePush() {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    await afmeldPush(sub);
  } else {
    await abonnerPush();
  }
}

async function abonnerPush() {
  const email = brugerEmail();
  if (!email) {
    alert('Tilmeld dig et arrangement først for at aktivere push-notifikationer. Din e-mail bruges som ID.');
    return;
  }
  try {
    // Hent VAPID public key fra CF Worker først, derefter Apps Script
    let vapidPublicKey = null;
    if (CONFIG.pushWorkerUrl) {
      try {
        const r = await fetch(CONFIG.pushWorkerUrl + '/public-key');
        const d = await r.json();
        if (d.ok && d.publicKey) vapidPublicKey = d.publicKey;
      } catch(e) { console.warn('[Push] CF Worker ikke tilgængelig'); }
    }
    if (!vapidPublicKey) {
      const r = await scriptGet({ handling:'getVapidPublicKey' });
      if (!r.ok) throw new Error(r.fejl || 'Kunne ikke hente push-konfiguration');
      vapidPublicKey = r.vapidPublicKey;
    }
    if (!vapidPublicKey) throw new Error('Ingen VAPID public key tilgængelig');

    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublicKey)
    });
    const r = await scriptFetch({ handling:'registrerPushSubscription', email, subscription: sub.toJSON() });
    if (!r.ok) throw new Error(r.fejl || 'Kunne ikke gemme abonnement');
    DB.set('ek_push_sub', sub.toJSON());
    opdaterPushKnap();
  } catch(e) {
    console.error('[Push]', e);
    alert('Push-notifikationer kunne ikke aktiveres: ' + e.message);
  }
}

async function afmeldPush(sub) {
  const email = brugerEmail();
  await sub.unsubscribe();
  DB.del('ek_push_sub');
  if (email) {
    scriptFetch({ handling:'afmeldPushSubscription', email }).catch(()=>{});
  }
  opdaterPushKnap();
}

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding).replace(/-/g,'+').replace(/_/g,'/');
  const raw = window.atob(base64);
  return new Uint8Array([...raw].map(c => c.charCodeAt(0)));
}

/* ================================================================
   ADMIN — KOMMUNIKATION
   ================================================================ */
async function hentPushAbonnenter() {
  const el = document.getElementById('push-abonnenter-vis');
  if (!el) return;
  el.textContent = 'Henter…';
  try {
    const r = await adminFetch({ handling:'adminHentPushAbonnenter' });
    if (!r.ok) throw new Error(r.fejl);
    if (!r.abonnenter?.length) { el.innerHTML = '<p class="muted">Ingen aktive push-abonnementer.</p>'; return; }
    el.innerHTML = `<p><strong>${r.abonnenter.length}</strong> aktive abonnementer</p>
    <table class="ad-tbl"><thead><tr><th>E-mail</th><th>Dato</th><th>Status</th></tr></thead>
    <tbody>${r.abonnenter.map(a=>`<tr><td>${esc(a.email)}</td><td>${esc(a.dato)}</td><td>${esc(a.status)}</td></tr>`).join('')}
    </tbody></table>`;
  } catch(e) { el.innerHTML = `<p class="muted" style="color:#ef4444">Fejl: ${esc(e.message)}</p>`; }
}

async function hentPaamindPreview() {
  const el = document.getElementById('paamind-preview-vis');
  if (!el) return;
  el.textContent = 'Henter…';
  try {
    const r = await adminFetch({ handling:'adminHentPaamindPreview' });
    if (!r.ok) throw new Error(r.fejl);
    if (!r.preview?.length) { el.innerHTML = '<p class="muted">Ingen forventede udsendelser i de næste 30 dage.</p>'; return; }
    el.innerHTML = `<table class="ad-tbl"><thead><tr><th>Dato</th><th>Arrangement</th><th>Type</th></tr></thead>
    <tbody>${r.preview.map(p=>`<tr><td>${esc(p.udsendelsesDato)}</td><td>${esc(p.arrTitel)}</td><td>${esc(p.type)}</td></tr>`).join('')}
    </tbody></table>`;
  } catch(e) { el.innerHTML = `<p class="muted" style="color:#ef4444">Fejl: ${esc(e.message)}</p>`; }
}

async function sendManuelBesked(evt) {
  evt.preventDefault();
  const statusEl   = document.getElementById('mb-status');
  const maalgruppe = document.getElementById('mb-maalgruppe')?.value || 'alle_medl';
  const kanal      = document.getElementById('mb-kanal')?.value || 'begge';
  const emne       = document.getElementById('mb-emne')?.value?.trim();
  const indhold    = document.getElementById('mb-indhold')?.value?.trim();
  if (!emne || !indhold) {
    if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status fejl'; statusEl.textContent='Udfyld emne og indhold.'; }
    return;
  }
  const kanalTekst = kanal==='email'?'kun e-mail':kanal==='push'?'kun push':'e-mail + push';
  if (!confirm(`Bekræft: Send besked (${kanalTekst}) til alle erhvervsmedlemmer?\n\nEmne: ${emne}`)) return;
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Sender…'; }
  try {
    const r = await adminFetch({ handling:'adminSendManuelBesked', maalgruppe, emne, indhold, kanal });
    if (!r.ok) throw new Error(r.fejl);
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent=`✓ Sendt til ${r.modtagere||0} modtagere (${r.emailSendt||0} e-mails, ${r.pushSendt||0} push).`; }
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

async function sendTestBesked() {
  const statusEl = document.getElementById('mb-status');
  const kanal = document.getElementById('mb-kanal')?.value || 'begge';
  const emne  = document.getElementById('mb-emne')?.value?.trim() || 'Testbesked v8.9.1';
  const indhold = document.getElementById('mb-indhold')?.value?.trim() || 'Dette er en testbesked fra LYG Erhvervsklub v8.9.1';
  if (statusEl) { statusEl.style.display='block'; statusEl.className='form-status info'; statusEl.textContent='Sender testbesked…'; }
  try {
    const r = await adminFetch({ handling:'adminSendTestBesked', emne, indhold, kanal, type:'manuel' });
    if (!r.ok) throw new Error(r.fejl || 'Sæt TEST_EMAIL i Script Properties');
    if (statusEl) { statusEl.className='form-status ok'; statusEl.textContent=`✓ Testbesked (${kanal}) sendt til ${esc(r.testEmail)}`; }
  } catch(e) {
    if (statusEl) { statusEl.className='form-status fejl'; statusEl.textContent='Fejl: '+e.message; }
  }
}

async function hentEmailHistorik() {
  const el = document.getElementById('email-historik-vis');
  if (!el) return;
  el.textContent = 'Henter…';
  try {
    const r = await adminFetch({ handling:'adminHentEmailHistorik' });
    if (!r.ok) throw new Error(r.fejl);
    if (!r.historik?.length) { el.innerHTML = '<p class="muted">Ingen historik.</p>'; return; }
    el.innerHTML = `<table class="ad-tbl"><thead><tr><th>Dato</th><th>Emne</th><th>Modtagere</th><th>Kanal</th></tr></thead>
    <tbody>${r.historik.map(h=>`<tr><td>${esc(h.dato)}</td><td>${esc(h.emne)}</td><td>${h.modtagere}</td><td>${esc(h.kanal||'email')}</td></tr>`).join('')}
    </tbody></table>`;
  } catch(e) { el.innerHTML = `<p class="muted" style="color:#ef4444">Fejl: ${esc(e.message)}</p>`; }
}

/* ================================================================
   APP OPDATERING
   ================================================================ */
let nySW = null;
function opdaterApp() {
  if (nySW) { nySW.postMessage({ type:'SKIP_WAITING' }); }
  window.location.reload();
}

/* ================================================================
   PWA — SERVICE WORKER REGISTRERING
   ================================================================ */
let installPromptEvt = null;

function registrerSW() {
  if (!('serviceWorker' in navigator)) return;
  navigator.serviceWorker.register('./service-worker.js?v=8.9')
    .then(reg => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            nySW = newWorker;
            const banner = document.getElementById('update-banner');
            if (banner) banner.style.display = 'flex';
          }
        });
      });
    }).catch(e => console.warn('[SW]', e));

  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload());

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installPromptEvt = e;
    if (!DB.get('ek_install_afvist')) {
      const banner = document.getElementById('install-banner');
      if (banner) banner.style.display = 'flex';
    }
  });

  // iOS install-guide
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/chrome/i.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode:standalone)').matches || navigator.standalone;
  if (isIos && !isStandalone && !DB.get('ek_ios_guide_vist')) {
    setTimeout(() => {
      const modal = document.getElementById('ios-install-modal');
      if (modal) modal.style.display = 'flex';
    }, 3000);
  }
}

async function installApp() {
  if (!installPromptEvt) return;
  installPromptEvt.prompt();
  await installPromptEvt.userChoice;
  installPromptEvt = null;
  const banner = document.getElementById('install-banner');
  if (banner) banner.style.display = 'none';
}

/* v9.5.4: Installér-knap på EK Netværk-siden — bruger den eksisterende PWA-funktion.
   Uden browser-prompt foldes vejledningen ud under knappen (ingen pop-up). */
function installFraKort() {
  if (installPromptEvt) { installApp(); return; }
  const g = document.getElementById('install-guide');
  if (g) g.hidden = !g.hidden;
}

/* Vejledning til iPhone, iPad, Android og PC — enhedens egen række fremhæves */
function visInstallGuideAlle() {
  const ua = navigator.userAgent;
  const touchMac = /macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
  const aktiv = /iphone|ipod/i.test(ua) ? 'iphone'
              : (/ipad/i.test(ua) || touchMac) ? 'ipad'
              : /android/i.test(ua) ? 'android' : 'pc';
  const rk = [
    ['iphone',  'iPhone',  'Åbn siden i <strong>Safari</strong>. Tryk på <strong>del-knappen</strong> nederst, vælg <strong>"Føj til hjemmeskærm"</strong> og tryk <strong>"Tilføj"</strong>.'],
    ['ipad',    'iPad',    'Åbn siden i <strong>Safari</strong>. Tryk på <strong>del-knappen</strong> øverst, vælg <strong>"Føj til hjemmeskærm"</strong> og tryk <strong>"Tilføj"</strong>.'],
    ['android', 'Android', 'Åbn siden i <strong>Chrome</strong>. Tryk på de <strong>tre prikker</strong> og vælg <strong>"Installér app"</strong> eller <strong>"Føj til startskærm"</strong>.'],
    ['pc',      'PC',      'Åbn siden i <strong>Chrome</strong> eller <strong>Edge</strong>. Klik på <strong>installér-ikonet</strong> yderst i adresselinjen og vælg <strong>"Installér"</strong>.']
  ];
  return `<ul class="install-guide-liste">${rk.map(([k, navn, tekst]) =>
    `<li class="${k === aktiv ? 'aktiv' : ''}"><strong>${navn}</strong><span>${tekst}</span></li>`).join('')}</ul>`;
}

function afvisInstall() {
  DB.set('ek_install_afvist', true);
  const banner = document.getElementById('install-banner');
  if (banner) banner.style.display = 'none';
}

function afvisIosInstall() {
  DB.set('ek_ios_guide_vist', true);
  const modal = document.getElementById('ios-install-modal');
  if (modal) modal.style.display = 'none';
}

/* ================================================================
   INTRO-ANIMATION
   ================================================================ */
function visIntro() {
  if (DB.get('ek_intro_vist_v89')) { springIntroOver(); return; }
  const overlay = document.getElementById('intro-overlay');
  if (!overlay) { springIntroOver(); return; }
  overlay.style.display = 'flex';
  setTimeout(() => { overlay.classList.add('intro-aktiv'); }, 100);
  setTimeout(() => springIntroOver(), 3800);
}

function springIntroOver() {
  DB.set('ek_intro_vist_v89', true);
  const overlay = document.getElementById('intro-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity .4s';
    setTimeout(() => { overlay.style.display = 'none'; }, 400);
  }
  const splash = document.getElementById('splash');
  if (splash) { splash.style.opacity = '0'; setTimeout(()=>{ splash.style.display='none'; }, 400); }
}

/* ================================================================
   NAVIGATION-SETUP
   ================================================================ */
function setupNav() {
  document.querySelectorAll('#bottom-nav .nav-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const side = btn.dataset.side;
      if (!side) return;
      navTil(side);
    });
  });
}

/* ================================================================
   INIT
   ================================================================ */
function init() {
  // Migration backup
  if (!DB.get('ek_v89_init')) {
    DB.set('ek_tilm', DB.get('ek_tilm') || []);
    DB.set('ek_v89_init', { dato: new Date().toISOString(), fra: 'v8.9' });
    console.log('[v8.9.1] Initialiseret');
  }

  setupNav();
  registrerSW();

  // Push-service worker message handler
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', evt => {
      if (evt.data?.type === 'PUSH_RECEIVED') {
        console.log('[Push] modtaget:', evt.data);
      }
    });
  }

  // Skjul splash og vis intro
  setTimeout(() => {
    const splash = document.getElementById('splash');
    if (splash) {
      splash.style.opacity = '0';
      splash.style.transition = 'opacity .3s';
      setTimeout(() => { splash.style.display = 'none'; visIntro(); }, 300);
    }
  }, 800);

  // Start på forside
  navTil('forside');
  opdaterInfoBjaelke();

  // Hent informationsbjælke fra Sheets (asynkront, overskriver lokalt cached hvis nyere)
  hentInfoBjaelkeFraSheets();
}

document.addEventListener('DOMContentLoaded', init);

/* ================================================================
   POP-UP v9.2.0
   · Auto-viser næste arrangement (medmindre admin har slukket)
   · Admin kan oprette manuel popup med start/slut-dato
   · "Vis ikke igen" pr. arrangement-id (localStorage)
   · Vises kun ved sideindlæsning – ikke ved SPA-navigation
   ================================================================ */

let _popupVist = false;

async function initPopup() {
  if (_popupVist) return;
  try {
    // Hent popup-konfiguration fra backend
    let cfg = null;
    if (!CONFIG.scriptUrl.startsWith('INDSÆT')) {
      try {
        const r = await scriptGet({ handling: 'getPopupKonfig' });
        if (r?.ok) cfg = r.konfig;
      } catch {}
    }

    // Dato-filter: vis ikke uden for aktiv periode
    if (cfg) {
      const idag = new Date().toISOString().slice(0,10);
      if (cfg.fra_dato && idag < cfg.fra_dato) return;
      if (cfg.til_dato && idag > cfg.til_dato) return;
      if (!cfg.aktiv) return;
    }

    const tilstand = cfg?.tilstand || 'auto';

    if (tilstand === 'manuel' && cfg?.manuel_titel) {
      const noegle = 'popup_vist_manuel_' + (cfg.manuel_titel||'').substring(0,20).replace(/\s/g,'');
      const visEnGang = cfg.vis_en_gang !== false;
      if (visEnGang && DB.get(noegle)) return;
      _visPopup({
        eyebrow:    'Besked fra Erhvervsklubben',
        titel:      cfg.manuel_titel,
        tekst:      cfg.manuel_tekst || '',
        linkUrl:    cfg.manuel_link || '',
        linkTekst:  cfg.manuel_linktekst || 'Læs mere',
        noegle,
        visEnGang
      }, cfg?.forsinkelse ?? 2);
    } else {
      // Auto: vis næste arrangement
      const naest = naestArr();
      if (!naest) return;
      const noegle = 'popup_vist_arr_' + naest.id;
      const visEnGang = cfg?.vis_en_gang !== false;
      if (visEnGang && DB.get(noegle)) return;
      const ledige = naest.maks ? Math.max(0, parseInt(naest.maks) - (parseInt(naest.tilmeldte)||0)) : null;
      _visPopup({
        eyebrow:      'Næste arrangement',
        titel:        naest.titel,
        tekst:        naest.beskrivelse || '',
        salgstekst:   naest.salgstekst || '',
        dateTekst:    _datoKort(naest.dato),
        pladser:      ledige,
        maks:         parseInt(naest.maks) || 0,
        arrId:        naest.id,
        billede:      naest.billede || '',
        eksterneLinks: naest.eksterneLinks || [],
        tilmeldUrl:   '#tilmelding/' + naest.id,
        noegle,
        visEnGang
      }, cfg?.forsinkelse ?? 3);
    }
  } catch {}
}

function _datoKort(iso) {
  if (!iso) return '';
  try {
    const d = new Date(iso + 'T12:00:00');
    return d.toLocaleDateString('da-DK', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
  } catch { return iso; }
}

function _visPopup(data, forsinkelsesSek) {
  const indhold = document.getElementById('ek-popup-indhold');
  if (!indhold) return;

  // Pladser badge
  let pladserHtml = '';
  if (data.pladser !== undefined && data.maks) {
    const pct = (data.maks - data.pladser) / data.maks;
    const cls = pct >= 1 ? 'roed' : pct >= 0.75 ? 'lav' : 'ok';
    const tekst = data.pladser === 0 ? 'Fuldt booket' : data.pladser + ' ledige pladser';
    pladserHtml = `<div class="ek-popup-pladser pladser-badge ${cls}">${tekst}</div>`;
  }

  // Billede: prioriter lokalt arr-billede → arr.billede → tomt
  const lokaltBillede = data.arrId ? (CONFIG.arrBilleder?.[data.arrId] || '') : '';
  const billedeUrl = lokaltBillede || data.billede || '';
  const billedeHtml = billedeUrl
    ? `<div class="ek-popup-billede-wrap"><img src="${billedeUrl}" alt="${data.titel || ''}" loading="lazy" onerror="this.parentNode.style.display='none'"></div>`
    : '';

  // Salgstekst eller beskrivelse
  const salgsTekst = data.salgstekst || data.tekst || '';

  // Guldbølge SVG
  const bølgeHtml = `<svg class="ek-popup-wave" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0,20 C60,35 140,5 200,20 C260,35 340,5 400,20 L400,40 L0,40 Z" fill="url(#popup-wave-grad)"/>
    <defs><linearGradient id="popup-wave-grad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="rgba(184,151,58,0)"/>
      <stop offset="50%" stop-color="rgba(212,176,90,0.22)"/>
      <stop offset="100%" stop-color="rgba(184,151,58,0)"/>
    </linearGradient></defs>
  </svg>`;

  // CTA-knap — gylden primærknap
  let ctaHtml = '';
  if (data.arrId) {
    ctaHtml = `<button class="ek-popup-cta-btn" onclick="lukPopup(false);navTil('tilmelding',{id:'${data.arrId}'})">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
      Tilmeld dig nu
    </button>`;
  } else if (data.linkUrl) {
    ctaHtml = `<a class="ek-popup-cta-btn" href="${data.linkUrl}" target="_blank" rel="noopener">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      ${data.linkTekst || 'Læs mere'}
    </a>`;
  }

  // Eksterne links (fra arrangement-data)
  let eksterneLinksHtml = '';
  if (data.eksterneLinks && data.eksterneLinks.length) {
    eksterneLinksHtml = `<div class="ek-popup-ext-links">` +
      data.eksterneLinks.map(l => `<a class="ek-popup-ext-link" href="${l.url}" target="_blank" rel="noopener">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
        ${l.tekst}
      </a>`).join('') +
    `</div>`;
  }

  indhold.innerHTML = `
    ${billedeHtml}
    <div class="ek-popup-eyebrow">${data.eyebrow || ''}</div>
    <div class="ek-popup-titre">${data.titel || ''}</div>
    ${data.dateTekst ? `<div class="ek-popup-dato">${data.dateTekst}</div>` : ''}
    ${salgsTekst ? `<p class="ek-popup-salgstekst">${salgsTekst}</p>` : ''}
    ${pladserHtml}
    <div class="ek-popup-cta">${ctaHtml}</div>
    ${eksterneLinksHtml}
    ${bølgeHtml}`;

  // Husk-nøgle i checkbox
  const cb = document.getElementById('ek-popup-skjul-cb');
  if (cb) cb.dataset.noegle = data.noegle || '';
  if (cb) cb.checked = false;

  // Gem ref til aktuel nøgle
  _popupAktuelNoegle  = data.noegle || '';
  _popupAktuelEnGang  = data.visEnGang !== false;

  // Vis med forsinkelse
  setTimeout(() => {
    const backdrop = document.getElementById('ek-popup');
    if (backdrop) {
      backdrop.style.display = 'flex';
      requestAnimationFrame(() => backdrop.classList.add('ek-popup-ind'));
    }
    _popupVist = true;
  }, (forsinkelsesSek || 0) * 1000);
}

let _popupAktuelNoegle = '';
let _popupAktuelEnGang = true;

function lukPopup(gemValg) {
  const backdrop = document.getElementById('ek-popup');
  if (!backdrop) return;
  backdrop.classList.remove('ek-popup-ind');
  backdrop.classList.add('ek-popup-ud');
  setTimeout(() => {
    backdrop.style.display = 'none';
    backdrop.classList.remove('ek-popup-ud');
  }, 300);

  // Gem kun "vis ikke igen" hvis checkboxen er markeret
  const cb = document.getElementById('ek-popup-skjul-cb');
  if (cb?.checked && _popupAktuelNoegle && _popupAktuelEnGang) {
    DB.set(_popupAktuelNoegle, 1);
  }
}

/* ================================================================
   ANTAL DELTAGERE-STEPPER (tilmelding v9.2)
   ================================================================ */

function antalStep(retning) {
  const el = document.getElementById('tilm-antal-tal');
  if (!el) return;
  let val = parseInt(el.textContent) || 1;
  val = Math.max(1, Math.min(20, val + retning));
  el.textContent = val;
  const hidden = document.getElementById('tilm-antal-hidden');
  if (hidden) hidden.value = val;
}

function antalFraInput() {
  const el  = document.getElementById('tilm-antal-tal');
  const inp = document.getElementById('tilm-antal-hidden');
  if (el && inp) el.textContent = Math.max(1, Math.min(20, parseInt(inp.value)||1));
}

/* ================================================================
   MINE ARRANGEMENTER v9.2
   · Brugeren indtaster sin e-mail → henter personlig liste
   · Viser aktive tilmeldinger + afmeldingslink
   ================================================================ */

async function visMineArr() {
  const modal = document.getElementById('mine-arr-modal');
  if (!modal) {
    // Opbyg modal dynamisk
    const div = document.createElement('div');
    div.id = 'mine-arr-modal';
    div.className = 'mine-arr-modal';
    div.innerHTML = `
      <div class="mine-arr-panel" id="mine-arr-panel">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem">
          <h2 style="font-size:1rem;font-weight:800;color:var(--p)">Mine arrangementer</h2>
          <button onclick="lukMineArr()" style="background:none;border:none;font-size:1.3rem;cursor:pointer;color:var(--muted)">✕</button>
        </div>
        <div id="mine-arr-email-sek">
          <p style="font-size:.88rem;color:var(--txt2);margin-bottom:.75rem">
            Indtast din e-mail for at se dine tilmeldinger.
          </p>
          <div style="display:flex;gap:.5rem">
            <input type="email" id="mine-arr-email" placeholder="din@email.dk"
              style="flex:1;padding:.5rem .75rem;border:1px solid rgba(13,43,26,.2);border-radius:.4rem;font-size:.88rem"
              onkeydown="if(event.key==='Enter')hentMineArr()">
            <button class="knap-p" onclick="hentMineArr()">Hent</button>
          </div>
          <div id="mine-arr-status" style="font-size:.82rem;margin-top:.5rem;color:var(--muted)"></div>
        </div>
        <div id="mine-arr-liste" style="display:none;margin-top:1rem"></div>
      </div>`;
    document.body.appendChild(div);
    div.addEventListener('click', e => { if (e.target === div) lukMineArr(); });
  }
  const m = document.getElementById('mine-arr-modal');
  m.style.display = 'flex';
  requestAnimationFrame(() => m.classList.add('mine-arr-aktiv'));
  document.getElementById('mine-arr-email')?.focus();
}

function lukMineArr() {
  const m = document.getElementById('mine-arr-modal');
  if (!m) return;
  m.classList.remove('mine-arr-aktiv');
  setTimeout(() => { m.style.display = 'none'; }, 250);
}

async function hentMineArr() {
  const emailEl = document.getElementById('mine-arr-email');
  const status  = document.getElementById('mine-arr-status');
  const liste   = document.getElementById('mine-arr-liste');
  if (!emailEl || !status || !liste) return;
  const email = emailEl.value.trim();
  if (!email || !email.includes('@')) {
    status.textContent = 'Indtast en gyldig e-mail.';
    return;
  }
  status.textContent = 'Henter…';
  try {
    const r = await scriptFetch({ handling:'getMineArr', email });
    if (!r.ok) throw new Error(r.fejl || 'Kunne ikke hente');
    const mine = r.arr || [];
    if (!mine.length) {
      status.textContent = 'Ingen aktive tilmeldinger fundet for denne e-mail.';
      return;
    }
    status.textContent = '';
    document.getElementById('mine-arr-email-sek').style.display = 'none';
    liste.style.display = 'block';
    liste.innerHTML = mine.map(a => `
      <div class="mine-arr-kort">
        <div style="font-weight:800;color:var(--p);margin-bottom:.2rem">${esc(a.arrTitel||'—')}</div>
        <div style="font-size:.8rem;color:var(--muted)">${_datoKort(a.arrDato||'')} · ${a.antal||1} deltager(e)</div>
        ${a.status==='venteliste'?'<div style="font-size:.75rem;color:#8a6e1a;margin-top:.2rem">🕐 På venteliste</div>':''}
        ${a.afmeldLink?`<a href="${esc(a.afmeldLink)}" class="mine-arr-afmeld" target="_blank">Afmeld</a>`:''}
      </div>`).join('');
  } catch(e) {
    status.textContent = 'Fejl: ' + e.message;
  }
}

/* ================================================================
   TILMELDING v9.2 — antal deltagere + realtids pladser
   ================================================================ */

// Hent realtids pladsstatus fra backend og opdater UI
async function opdaterPladsstatus(arrId) {
  try {
    const r = await scriptGet({ handling:'getPladsstatus', arrId });
    if (!r.ok) return;
    const el = document.getElementById('tilm-pladser-vis');
    if (!el) return;
    const ledige = parseInt(r.ledig ?? r.ledige);   /* v9.5.4: backend returnerer "ledig" */
    const maks   = parseInt(r.maks) || 0;
    if (!maks || Number.isNaN(ledige)) { el.style.display = 'none'; return; }
    const pct = (maks - ledige) / maks;
    const cls = pct >= 1 ? 'roed' : pct >= 0.75 ? 'lav' : 'ok';
    el.className = 'pladser-badge ' + cls;
    el.textContent = ledige <= 0 ? '⛔ Fuldt booket' : `${ledige} ledige pladser`;
    el.style.display = 'inline-flex';
    // Deaktivér knap hvis fuldt
    const knap = document.getElementById('tilm-send-knap');
    if (knap) knap.disabled = ledige <= 0;
  } catch {}
}

/* ================================================================
   ADMIN-POPUP EDITOR (injectes i adKomm() popup-panel)
   ================================================================ */

function bygAdminPopupPanel() {
  return `
    <div class="a-kort-h" style="margin-bottom:.75rem">🔔 Pop-up indstillinger</div>
    <div class="form-rad">
      <label>Tilstand</label>
      <select id="ap-tilstand" class="input-felt" onchange="toggleAdPopupFelter()">
        <option value="auto">Automatisk — vis næste arrangement</option>
        <option value="manuel">Manuel — tilpasset besked</option>
      </select>
    </div>
    <div id="ap-manuel-felter" style="display:none">
      <div class="form-rad">
        <label>Overskrift</label>
        <input type="text" id="ap-titel" class="input-felt" placeholder="Vigtig meddelelse">
      </div>
      <div class="form-rad">
        <label>Tekst</label>
        <textarea id="ap-tekst" class="input-felt" rows="3"></textarea>
      </div>
      <div class="form-rad">
        <label>Link URL</label>
        <input type="url" id="ap-link" class="input-felt" placeholder="https://…">
      </div>
    </div>
    <div class="form-rad">
      <label>Aktiv</label>
      <select id="ap-aktiv" class="input-felt">
        <option value="1">Ja</option>
        <option value="0">Nej (skjult)</option>
      </select>
    </div>
    <div class="form-rad">
      <label>Vis fra dato</label>
      <input type="date" id="ap-fra" class="input-felt">
    </div>
    <div class="form-rad">
      <label>Vis til dato</label>
      <input type="date" id="ap-til" class="input-felt">
    </div>
    <div class="form-rad">
      <label>Forsinkelse (sek.)</label>
      <input type="number" id="ap-delay" class="input-felt" min="0" max="30" value="2">
    </div>
    <div class="form-rad">
      <label>Vis kun én gang</label>
      <select id="ap-en-gang" class="input-felt">
        <option value="1">Ja</option>
        <option value="0">Nej</option>
      </select>
    </div>
    <button class="knap-p knap-sm" onclick="gemAdPopup()" style="margin-top:.25rem">Gem pop-up</button>
    <div id="ap-status" class="form-status" style="display:none;margin-top:.5rem"></div>`;
}

function toggleAdPopupFelter() {
  const val = document.getElementById('ap-tilstand')?.value;
  const el  = document.getElementById('ap-manuel-felter');
  if (el) el.style.display = val === 'manuel' ? 'block' : 'none';
}

async function gemAdPopup() {
  const konfig = {
    tilstand:      document.getElementById('ap-tilstand')?.value || 'auto',
    manuel_titel:  document.getElementById('ap-titel')?.value?.trim() || '',
    manuel_tekst:  document.getElementById('ap-tekst')?.value?.trim() || '',
    manuel_link:   document.getElementById('ap-link')?.value?.trim() || '',
    aktiv:         document.getElementById('ap-aktiv')?.value === '1',
    fra_dato:      document.getElementById('ap-fra')?.value || '',
    til_dato:      document.getElementById('ap-til')?.value || '',
    forsinkelse:   parseInt(document.getElementById('ap-delay')?.value) || 2,
    vis_en_gang:   document.getElementById('ap-en-gang')?.value !== '0',
  };
  _visAdStatus('ap-status','Gemmer…','info');
  try {
    const r = await adminFetch({ handling:'adminGemPopupKonfig', konfig });
    if (!r.ok) throw new Error(r.fejl);
    _visAdStatus('ap-status','✓ Gemt','ok');
  } catch(e) {
    _visAdStatus('ap-status','Fejl: '+e.message,'fejl');
  }
}

function _visAdStatus(id, tekst, type) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = tekst;
  el.className = 'form-status ' + type;
  el.style.display = 'block';
  if (type === 'ok') setTimeout(() => { el.style.display='none'; }, 3000);
}

/* Kald initPopup fra init() — tilføjet nedenfor automatisk via init-patch */
const _origInit = typeof init === 'function' ? init : null;
// initPopup kaldes eksplicit fra init() — se nedenfor

/* ================================================================
   PATCH: kald initPopup fra init()
   ================================================================ */
(function patchInit() {
  const _op = window._origNavTil || null;
  // Kald popup efter app er klar (ikke ved SPA-navigation)
  document.addEventListener('DOMContentLoaded', () => {
    setTimeout(initPopup, 500);
  });
})();
