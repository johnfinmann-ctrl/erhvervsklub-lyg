/**
 * LYNGBYGAARD ERHVERVSKLUB — Google Apps Script v9.5.1
 * ═══════════════════════════════════════════════════════════════
 *
 * CHANGELOG:
 *   v9.5.1 — Drift og integration
 *            + adminEksportDeltagere: CSV-download af deltagerliste pr. arrangement
 *            + adminPrintDeltagere: HTML-tabel til print/eksport
 *            + Registreret i doPost og adminHandlinger
 *   v9.4.2 — Komplet integration & drift
 *            + Ark: Venteliste, Afmeldinger, Informationsbjælke, Indstillinger
 *            + Arrangement CRUD fra admin (adminGemArr, adminOpdaterArr, adminAflysArr)
 *            + 14-dages og 1-dag-før-arrangement påmindelser
 *            + Smart push: springer registrerede over ved frist-påmindelser
 *            + GDPR sletning (adminSletPersonoplysninger)
 *            + Medlemsvirksomheder i Sheets
 *            + Informationsbjælke fra Sheets
 *   v9.2.0 — Grundlæggende tilmelding, afmelding, venteliste, push, email
 *
 * OPSÆTNING (Script Properties — Projektet → Indstillinger → Scriptegenskaber):
 *   BREVO_API_KEY      = <din Brevo API-nøgle>
 *   ADMIN_EMAILS       = admin@lyg.dk,admin2@lyg.dk   (kommasepareret)
 *   SHEET_ID           = <Google Sheets ID>
 *   PUSH_WORKER_URL    = <Cloudflare Worker URL>
 *   PUSH_WORKER_SECRET = <hemmeligt token>
 *   APP_URL            = https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/
 *   BREVO_SENDER_EMAIL = info@lyg.dk
 *   BREVO_SENDER_NAVN  = LYG Erhvervsklub
 *
 * ARK I GOOGLE SHEETS (opret disse præcis med disse navne):
 *   Arrangementer · Tilmeldinger · Afmeldinger · Venteliste
 *   Medlemsvirksomheder · Pop-up · Informationsbjælke
 *   Indstillinger · Udsendelseshistorik
 *
 * TIDSSTYRET TRIGGER (én gang pr. dag — kl. 08:00):
 *   Triggers → Tilføj trigger → sendPaamindelser → Time-based → Day timer → 8am-9am
 * ═══════════════════════════════════════════════════════════════
 */

/* ================================================================
   KONSTANTER & KONFIGURATION
   ================================================================ */

const PROP = PropertiesService.getScriptProperties();

function cfg(key) { return (PROP.getProperty(key) || '').trim(); }

const ADMIN_TOKEN_TTL = 8 * 3600 * 1000; // 8 timer
let _adminTokens = {};  // in-memory cache: { token: { email, exp } }

/* ================================================================
   HTTP ROUTER
   ================================================================ */

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const handling = body.handling;
    const params   = body;

    // Admin-handlinger kræver token
    const adminHandlinger = [
      'adminHentAlt','adminManuelTilmeld','adminAfmeld','adminSletPersonoplysninger',
      'adminGemPopupKonfig','adminGemBjaelkeKonfig','adminSendPush','adminSendTestBesked',
      'adminSendManuelBesked','adminHentEmailHistorik','adminGemArr','adminOpdaterArr',
      'adminAflysArr','adminGenaktiverArr','adminHentMedlemsvirksomheder',
      'adminGemMedlemsvirksomhed','adminSletMedlemsvirksomhed',
      'adminGemIndstillinger','adminHentIndstillinger',
      'adminEksportDeltagere','adminPrintDeltagere',
    ];

    if (adminHandlinger.includes(handling)) {
      const authResult = validerAdminToken(params.adminToken);
      if (!authResult.ok) return jsonSvar({ ok: false, fejl: 'Ikke autoriseret' });
    }

    switch (handling) {
      case 'tilmeld':               return jsonSvar(tilmeld(params));
      case 'afmeld':                return jsonSvar(afmeld(params));
      case 'afmeldMedToken':        return jsonSvar(afmeldMedToken(params));
      case 'registrerPush':         return jsonSvar(registrerPushSubscription(params));
      case 'afmeldPush':            return jsonSvar(afmeldPushSubscription(params));
      case 'adminHentAlt':          return jsonSvar(adminHentAlt(params));
      case 'adminManuelTilmeld':    return jsonSvar(adminManuelTilmeld(params));
      case 'adminAfmeld':           return jsonSvar(adminAfmeld(params));
      case 'adminSletPersonoplysninger': return jsonSvar(adminSletPersonoplysninger(params));
      case 'adminGemArr':           return jsonSvar(adminGemArr(params));
      case 'adminOpdaterArr':       return jsonSvar(adminOpdaterArr(params));
      case 'adminAflysArr':         return jsonSvar(adminAflysArr(params));
      case 'adminGenaktiverArr':    return jsonSvar(adminGenaktiverArr(params));
      case 'adminGemPopupKonfig':   return jsonSvar(adminGemPopupKonfig(params));
      case 'adminGemBjaelkeKonfig': return jsonSvar(adminGemBjaelkeKonfig(params));
      case 'adminSendPush':         return jsonSvar(adminSendPush(params));
      case 'adminSendTestBesked':   return jsonSvar(adminSendTestBesked(params));
      case 'adminSendManuelBesked': return jsonSvar(adminSendManuelBesked(params));
      case 'adminHentEmailHistorik': return jsonSvar(adminHentEmailHistorik(params));
      case 'adminHentMedlemsvirksomheder': return jsonSvar(adminHentMedlemsvirksomheder(params));
      case 'adminGemMedlemsvirksomhed':    return jsonSvar(adminGemMedlemsvirksomhed(params));
      case 'adminSletMedlemsvirksomhed':   return jsonSvar(adminSletMedlemsvirksomhed(params));
      case 'adminGemIndstillinger':  return jsonSvar(adminGemIndstillinger(params));
      case 'adminHentIndstillinger': return jsonSvar(adminHentIndstillinger(params));
      case 'adminEksportDeltagere':  return adminEksportDeltagere(params);
      case 'adminPrintDeltagere':    return jsonSvar(adminPrintDeltagere(params));
      default:
        return jsonSvar({ ok: false, fejl: 'Ukendt handling: ' + handling });
    }
  } catch (err) {
    console.error('doPost fejl:', err);
    return jsonSvar({ ok: false, fejl: 'Serverfejl: ' + err.message });
  }
}

function doGet(e) {
  const handling = (e.parameter.handling || '').trim();
  switch (handling) {
    case 'getArrangementer':       return jsonSvar(getArrangementer());
    case 'getPopupKonfig':         return jsonSvar(getPopupKonfig());
    case 'getInfoBjaelke':         return jsonSvar(getInfoBjaelke());
    case 'getPladsstatus':         return jsonSvar(getPladsstatus(e.parameter));
    case 'getVapidPublicKey':      return jsonSvar(getVapidPublicKey());
    case 'adminLogin':             return jsonSvar(adminLogin(e.parameter));
    case 'getMedlemsvirksomheder': return jsonSvar(getMedlemsvirksomheder());
    case 'adminEksportDeltagereGet':
      // GET-variant til download via URL (kræver token i query-parameter)
      const tokenCheck = validerAdminToken(e.parameter.adminToken || '');
      if (!tokenCheck.ok) return jsonSvar({ ok: false, fejl: 'Ikke autoriseret' });
      return adminEksportDeltagere(e.parameter);
    default:
      return jsonSvar({ ok: true, version: 'v9.5.1', service: 'LYG Erhvervsklub Apps Script' });
  }
}

function jsonSvar(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ================================================================
   ADMIN GODKENDELSE (Google OAuth JWT)
   ================================================================ */

function adminLogin(params) {
  const idToken = params.idToken;
  if (!idToken) return { ok: false, fejl: 'Mangler idToken' };

  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) return { ok: false, fejl: 'Ugyldig JWT' };

    const payload = JSON.parse(Utilities.newBlob(
      Utilities.base64DecodeWebSafe(parts[1] + '==')
    ).getDataAsString());

    const now = Math.floor(Date.now() / 1000);
    if (payload.exp < now) return { ok: false, fejl: 'Token udløbet' };

    const adminEmails = cfg('ADMIN_EMAILS').split(',').map(function(e) { return e.trim().toLowerCase(); });
    const email = (payload.email || '').toLowerCase();

    if (!adminEmails.includes(email)) {
      return { ok: false, fejl: 'Ikke autoriseret admin-email' };
    }

    const token = uuid();
    _adminTokens[token] = { email: email, exp: Date.now() + ADMIN_TOKEN_TTL };

    return { ok: true, token: token, email: email };
  } catch (err) {
    return { ok: false, fejl: 'JWT-valideringsfejl: ' + err.message };
  }
}

function validerAdminToken(token) {
  if (!token) return { ok: false };
  const entry = _adminTokens[token];
  if (!entry || entry.exp < Date.now()) {
    if (entry) delete _adminTokens[token];
    return { ok: false };
  }
  return { ok: true, email: entry.email };
}

/* ================================================================
   SHEET HJÆLPERE
   ================================================================ */

function getSheet(navn) {
  const id = cfg('SHEET_ID');
  if (!id) throw new Error('SHEET_ID ikke konfigureret');
  const ss = SpreadsheetApp.openById(id);
  const sheet = ss.getSheetByName(navn);
  if (!sheet) throw new Error('Ark ikke fundet: ' + navn);
  return sheet;
}

function alleRaekker(arknavn) {
  const sheet = getSheet(arknavn);
  const data = sheet.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0].map(function(h) { return String(h).trim(); });
  return data.slice(1).map(function(row) {
    const obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i] !== undefined ? row[i] : ''; });
    return obj;
  });
}

function tilfoejRaekke(arknavn, obj) {
  const sheet = getSheet(arknavn);
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const row = headers.map(function(h) { return obj[h] !== undefined ? obj[h] : ''; });
  sheet.appendRow(row);
}

function opdaterRaekke(arknavn, noegleKolonne, noegleVaerdi, opdateringer) {
  const sheet = getSheet(arknavn);
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const keyIdx = headers.indexOf(noegleKolonne);
  if (keyIdx === -1) throw new Error('Kolonne ikke fundet: ' + noegleKolonne);

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][keyIdx]) === String(noegleVaerdi)) {
      Object.keys(opdateringer).forEach(function(k) {
        const ci = headers.indexOf(k);
        if (ci !== -1) sheet.getRange(i + 1, ci + 1).setValue(opdateringer[k]);
      });
      return true;
    }
  }
  return false;
}

function findRaekke(arknavn, noegleKolonne, noegleVaerdi) {
  const rows = alleRaekker(arknavn);
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][noegleKolonne]) === String(noegleVaerdi)) return rows[i];
  }
  return null;
}

function sletRaekke(arknavn, noegleKolonne, noegleVaerdi) {
  const sheet = getSheet(arknavn);
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const keyIdx = headers.indexOf(noegleKolonne);
  if (keyIdx === -1) return false;

  for (let i = data.length - 1; i >= 1; i--) {
    if (String(data[i][keyIdx]) === String(noegleVaerdi)) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

/* ================================================================
   ARRANGEMENTER
   ================================================================ */

function getArrangementer() {
  try {
    const raekker = alleRaekker('Arrangementer');
    const aktive = raekker
      .filter(function(r) { return r['Status'] !== 'arkiv' && r['Status'] !== 'slettet'; })
      .map(function(r) { return berigArr(r); })
      .filter(function(r) { return r !== null; });
    return { ok: true, arrangementer: aktive };
  } catch (err) {
    return { ok: false, fejl: err.message };
  }
}

function berigArr(r) {
  if (!r['ID']) return null;
  return {
    id:           String(r['ID']),
    titel:        r['Titel']        || '',
    dato:         r['Dato']         || '',
    tid:          r['Tid']          || '',
    sted:         r['Sted']         || '',
    beskrivelse:  r['Beskrivelse']  || '',
    pris:         r['Pris']         || '',
    maks:         Number(r['Maks']) || 0,
    tilmeldfrist: r['Tilmeldfrist'] || '',
    billede:      r['Billede']      || '',
    link:         r['Link']         || '',
    linkTekst:    r['LinkTekst']    || '',
    salgstekst:   r['Salgstekst']  || '',
    status:       r['Status']       || 'aktiv',
    oprettet:     r['Oprettet']     || '',
    opdateret:    r['Opdateret']    || '',
  };
}

function getPladsstatus(params) {
  const arrId = params.arrId;
  if (!arrId) return { ok: false, fejl: 'Mangler arrId' };

  const tilmeldinger = alleRaekker('Tilmeldinger')
    .filter(function(r) { return String(r['ArrID']) === String(arrId) && r['Status'] === 'aktiv'; });
  const venteliste = alleRaekker('Venteliste')
    .filter(function(r) { return String(r['ArrID']) === String(arrId); });
  const arr = findRaekke('Arrangementer', 'ID', arrId);
  const maks = arr ? Number(arr['Maks']) || 0 : 0;

  return {
    ok: true,
    arrId: arrId,
    tilmeldt:   tilmeldinger.length,
    maks:       maks,
    ledig:      Math.max(0, maks - tilmeldinger.length),
    venteliste: venteliste.length,
  };
}

function adminGemArr(params) {
  const arr = params.arr;
  if (!arr || !arr.titel || !arr.dato) return { ok: false, fejl: 'Mangler titel eller dato' };

  const id = 'arr_' + Date.now();
  const nu = isoNu();

  tilfoejRaekke('Arrangementer', {
    ID:           id,
    Titel:        arr.titel        || '',
    Dato:         arr.dato         || '',
    Tid:          arr.tid          || '',
    Sted:         arr.sted         || '',
    Beskrivelse:  arr.beskrivelse  || '',
    Pris:         arr.pris         || '',
    Maks:         arr.maks         || 0,
    Tilmeldfrist: arr.tilmeldfrist || '',
    Billede:      arr.billede      || '',
    Link:         arr.link         || '',
    LinkTekst:    arr.linkTekst    || '',
    Salgstekst:   arr.salgstekst   || '',
    Status:       'aktiv',
    Oprettet:     nu,
    Opdateret:    nu,
  });

  return { ok: true, id: id };
}

function adminOpdaterArr(params) {
  const arrId = params.arrId;
  const arr   = params.arr;
  if (!arrId) return { ok: false, fejl: 'Mangler arrId' };

  const felter = {
    titel:        'Titel',
    dato:         'Dato',
    tid:          'Tid',
    sted:         'Sted',
    beskrivelse:  'Beskrivelse',
    pris:         'Pris',
    maks:         'Maks',
    tilmeldfrist: 'Tilmeldfrist',
    billede:      'Billede',
    link:         'Link',
    linkTekst:    'LinkTekst',
    salgstekst:   'Salgstekst',
    status:       'Status',
  };

  const opdSheet = {};
  Object.keys(felter).forEach(function(key) {
    if (arr[key] !== undefined) opdSheet[felter[key]] = arr[key];
  });
  opdSheet['Opdateret'] = isoNu();

  const ok = opdaterRaekke('Arrangementer', 'ID', arrId, opdSheet);
  return { ok: ok, fejl: ok ? undefined : 'Arrangement ikke fundet' };
}

function adminAflysArr(params) {
  const arrId  = params.arrId;
  const besked = params.besked;
  if (!arrId) return { ok: false, fejl: 'Mangler arrId' };

  opdaterRaekke('Arrangementer', 'ID', arrId, { Status: 'aflyst', Opdateret: isoNu() });

  const tilmeldte = alleRaekker('Tilmeldinger')
    .filter(function(r) { return String(r['ArrID']) === String(arrId) && r['Status'] === 'aktiv'; });
  const arr = findRaekke('Arrangementer', 'ID', arrId);
  const arrTitel = arr ? arr['Titel'] : 'arrangementet';

  let sendt = 0;
  tilmeldte.forEach(function(t) {
    if (t['Email']) {
      sendAflysningsmail(t['Email'], t['Navn'], arrTitel, besked || '');
      sendt++;
    }
  });

  return { ok: true, sendt: sendt };
}

function adminGenaktiverArr(params) {
  const arrId = params.arrId;
  if (!arrId) return { ok: false, fejl: 'Mangler arrId' };
  const ok = opdaterRaekke('Arrangementer', 'ID', arrId, { Status: 'aktiv', Opdateret: isoNu() });
  return { ok: ok, fejl: ok ? undefined : 'Arrangement ikke fundet' };
}

/* ================================================================
   TILMELDING
   ================================================================ */

function tilmeld(params) {
  const arrId   = params.arrId;
  const navn    = params.navn;
  const email   = params.email;
  const firma   = params.firma;
  const telefon = params.telefon;

  if (!arrId || !navn || !email) return { ok: false, fejl: 'Mangler obligatoriske felter' };
  if (!email.includes('@')) return { ok: false, fejl: 'Ugyldig email' };

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch(e) {
    return { ok: false, fejl: 'Serveren er optaget — prøv igen om et øjeblik' };
  }

  try {
    const eksisterende = alleRaekker('Tilmeldinger').filter(function(r) {
      return String(r['ArrID']) === String(arrId)
          && r['Email'].toLowerCase() === email.toLowerCase()
          && r['Status'] === 'aktiv';
    });
    if (eksisterende.length > 0) return { ok: false, fejl: 'Du er allerede tilmeldt dette arrangement', kode: 'ALLEREDE_TILMELDT' };

    const paaVenteliste = alleRaekker('Venteliste').filter(function(r) {
      return String(r['ArrID']) === String(arrId)
          && r['Email'].toLowerCase() === email.toLowerCase();
    });
    if (paaVenteliste.length > 0) return { ok: false, fejl: 'Du er allerede på ventelisten', kode: 'PAA_VENTELISTE' };

    const aktive = alleRaekker('Tilmeldinger').filter(function(r) {
      return String(r['ArrID']) === String(arrId) && r['Status'] === 'aktiv';
    });
    const arr = findRaekke('Arrangementer', 'ID', arrId);
    if (!arr) return { ok: false, fejl: 'Arrangement ikke fundet' };
    if (arr['Status'] === 'aflyst') return { ok: false, fejl: 'Arrangementet er aflyst' };

    const maks = Number(arr['Maks']) || 0;
    const pladsTilgaengelig = maks === 0 || aktive.length < maks;
    const id = uuid();
    const afmeldToken = uuid();
    const nu = isoNu();

    if (pladsTilgaengelig) {
      tilfoejRaekke('Tilmeldinger', {
        ID:          id,
        ArrID:       arrId,
        ArrTitel:    arr['Titel'] || '',
        Navn:        navn,
        Email:       email,
        Firma:       firma   || '',
        Telefon:     telefon || '',
        Status:      'aktiv',
        AfmeldToken: afmeldToken,
        Tilmeldt:    nu,
        Opdateret:   nu,
      });
      sendBekraeftelsesMail(email, navn, arr, afmeldToken);
      logEmail(arrId, email, 'bekraeftelse');
      return { ok: true, status: 'tilmeldt', id: id, afmeldToken: afmeldToken };
    } else {
      const ventelisteRaekker = alleRaekker('Venteliste').filter(function(r) {
        return String(r['ArrID']) === String(arrId);
      });
      const plads = ventelisteRaekker.length + 1;
      tilfoejRaekke('Venteliste', {
        ID:       uuid(),
        ArrID:    arrId,
        ArrTitel: arr['Titel'] || '',
        Navn:     navn,
        Email:    email,
        Firma:    firma   || '',
        Telefon:  telefon || '',
        PladsNr:  plads,
        Tilfojet: nu,
      });
      sendVentelisteMail(email, navn, arr, plads);
      logEmail(arrId, email, 'venteliste');
      return { ok: true, status: 'venteliste', plads: plads };
    }
  } finally {
    lock.releaseLock();
  }
}

/* ================================================================
   AFMELDING
   ================================================================ */

function afmeld(params) {
  const arrId = params.arrId;
  const email = params.email;
  if (!arrId || !email) return { ok: false, fejl: 'Mangler arrId eller email' };
  return udfoerafmeld(arrId, email, false);
}

function afmeldMedToken(params) {
  const token = params.token;
  if (!token) return { ok: false, fejl: 'Mangler token' };

  const tilmelding = findRaekke('Tilmeldinger', 'AfmeldToken', token);
  if (!tilmelding) return { ok: false, fejl: 'Ugyldigt eller brugt afmeldingslink' };
  if (tilmelding['Status'] !== 'aktiv') return { ok: false, fejl: 'Tilmelding er ikke aktiv' };

  return udfoerafmeld(tilmelding['ArrID'], tilmelding['Email'], true);
}

function udfoerafmeld(arrId, email, fraToken) {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(10000); } catch(e) { return { ok: false, fejl: 'Serveren er optaget' }; }

  try {
    const raekker = alleRaekker('Tilmeldinger');
    let tilmelding = null;
    for (let i = 0; i < raekker.length; i++) {
      if (String(raekker[i]['ArrID']) === String(arrId)
          && raekker[i]['Email'].toLowerCase() === email.toLowerCase()
          && raekker[i]['Status'] === 'aktiv') {
        tilmelding = raekker[i];
        break;
      }
    }
    if (!tilmelding) return { ok: false, fejl: 'Tilmelding ikke fundet' };

    const nu = isoNu();
    opdaterRaekke('Tilmeldinger', 'ID', tilmelding['ID'], { Status: 'afmeldt', Opdateret: nu });

    tilfoejRaekke('Afmeldinger', {
      ID:       uuid(),
      ArrID:    arrId,
      ArrTitel: tilmelding['ArrTitel'] || '',
      Navn:     tilmelding['Navn']     || '',
      Email:    email,
      Firma:    tilmelding['Firma']    || '',
      Afmeldt:  nu,
      Metode:   fraToken ? 'link' : 'admin',
    });

    const arr = findRaekke('Arrangementer', 'ID', arrId);
    sendAfmeldingsMail(email, tilmelding['Navn'], arr);
    logEmail(arrId, email, 'afmelding');
    opdaterVenteliste(arrId, arr);

    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function opdaterVenteliste(arrId, arr) {
  const venteliste = alleRaekker('Venteliste').filter(function(r) {
    return String(r['ArrID']) === String(arrId);
  }).sort(function(a, b) { return Number(a['PladsNr']) - Number(b['PladsNr']); });

  if (venteliste.length === 0) return;

  const naeste = venteliste[0];
  const afmeldToken = uuid();
  const nu = isoNu();

  tilfoejRaekke('Tilmeldinger', {
    ID:          uuid(),
    ArrID:       arrId,
    ArrTitel:    naeste['ArrTitel'] || '',
    Navn:        naeste['Navn']     || '',
    Email:       naeste['Email']    || '',
    Firma:       naeste['Firma']    || '',
    Telefon:     naeste['Telefon']  || '',
    Status:      'aktiv',
    AfmeldToken: afmeldToken,
    Tilmeldt:    nu,
    Opdateret:   nu,
  });

  sletRaekke('Venteliste', 'ID', naeste['ID']);

  if (naeste['Email']) {
    sendLedigPladsmail(naeste['Email'], naeste['Navn'], arr, afmeldToken);
    logEmail(arrId, naeste['Email'], 'ledig_plads');
  }
}

/* ================================================================
   ADMIN — DELTAGELSESOVERSIGT
   ================================================================ */

function adminHentAlt(params) {
  const arrId = params.arrId;

  if (arrId) {
    const tilmeldte  = alleRaekker('Tilmeldinger').filter(function(r) { return String(r['ArrID']) === String(arrId); });
    const venteliste = alleRaekker('Venteliste').filter(function(r)   { return String(r['ArrID']) === String(arrId); });
    const afmeldte   = alleRaekker('Afmeldinger').filter(function(r)  { return String(r['ArrID']) === String(arrId); });
    return { ok: true, tilmeldte: tilmeldte, venteliste: venteliste, afmeldte: afmeldte };
  }

  const tilmeldte  = alleRaekker('Tilmeldinger');
  const venteliste = alleRaekker('Venteliste');
  const afmeldte   = alleRaekker('Afmeldinger');
  const arrangementer = getArrangementer().arrangementer || [];

  return { ok: true, tilmeldte: tilmeldte, venteliste: venteliste, afmeldte: afmeldte, arrangementer: arrangementer };
}

function adminManuelTilmeld(params) {
  return tilmeld(params);
}

function adminAfmeld(params) {
  return udfoerafmeld(params.arrId, params.email, false);
}

function adminSletPersonoplysninger(params) {
  const email = params.email;
  if (!email) return { ok: false, fejl: 'Mangler email' };

  const kolonner = {
    'Tilmeldinger': { emailKol: 'Email', felter: ['Navn', 'Email', 'Firma', 'Telefon'] },
    'Venteliste':   { emailKol: 'Email', felter: ['Navn', 'Email', 'Firma', 'Telefon'] },
    'Afmeldinger':  { emailKol: 'Email', felter: ['Navn', 'Email', 'Firma'] },
  };

  let slettet = 0;
  Object.keys(kolonner).forEach(function(arknavn) {
    const kfg = kolonner[arknavn];
    const sheet = getSheet(arknavn);
    const data = sheet.getDataRange().getValues();
    const headers = data[0].map(function(h) { return String(h).trim(); });
    const emailIdx = headers.indexOf(kfg.emailKol);
    if (emailIdx === -1) return;

    for (let i = 1; i < data.length; i++) {
      if (String(data[i][emailIdx]).toLowerCase() === email.toLowerCase()) {
        kfg.felter.forEach(function(felt) {
          const fi = headers.indexOf(felt);
          if (fi !== -1) sheet.getRange(i + 1, fi + 1).setValue('[SLETTET]');
        });
        slettet++;
      }
    }
  });

  sletRaekke('PushAbonnenter', 'Email', email);

  tilfoejRaekke('Udsendelseshistorik', {
    Tidspunkt: isoNu(),
    ArrID:     '',
    Type:      'GDPR-sletning',
    Modtager:  email,
    Status:    'ok',
  });

  return { ok: true, slettet: slettet };
}

/* ================================================================
   POPUP KONFIGURATION
   ================================================================ */

function getPopupKonfig() {
  try {
    const raekker = alleRaekker('Pop-up');
    if (raekker.length === 0) return { ok: true, popup: null };
    const r = raekker[0];
    return {
      ok: true,
      popup: {
        aktiv:     r['Aktiv'] === true || r['Aktiv'] === 'TRUE' || r['Aktiv'] === 1,
        titel:     r['Titel']    || '',
        tekst:     r['Tekst']    || '',
        billede:   r['Billede']  || '',
        ctaTekst:  r['CTATekst'] || '',
        ctaLink:   r['CTALink']  || '',
        arrId:     r['ArrID']    || '',
        enGang:    r['EnGang'] === true || r['EnGang'] === 'TRUE' || r['EnGang'] === 1,
        opdateret: r['Opdateret'] || '',
      }
    };
  } catch (err) {
    return { ok: false, fejl: err.message };
  }
}

function adminGemPopupKonfig(params) {
  const popup = params.popup;
  if (!popup) return { ok: false, fejl: 'Mangler popup-data' };

  const sheet = getSheet('Pop-up');
  sheet.clearContents();
  sheet.appendRow(['Aktiv','Titel','Tekst','Billede','CTATekst','CTALink','ArrID','EnGang','Opdateret']);
  sheet.appendRow([
    popup.aktiv   ? 'TRUE' : 'FALSE',
    popup.titel   || '',
    popup.tekst   || '',
    popup.billede || '',
    popup.ctaTekst || '',
    popup.ctaLink  || '',
    popup.arrId    || '',
    popup.enGang  ? 'TRUE' : 'FALSE',
    isoNu(),
  ]);
  return { ok: true };
}

/* ================================================================
   INFORMATIONSBJÆLKE
   ================================================================ */

function getInfoBjaelke() {
  try {
    const raekker = alleRaekker('Informationsbjælke');
    if (raekker.length === 0) return { ok: true, bjaelke: null };
    const r = raekker[0];
    return {
      ok: true,
      bjaelke: {
        aktiv:     r['Aktiv'] === true || r['Aktiv'] === 'TRUE' || r['Aktiv'] === 1,
        tekst:     r['Tekst'] || '',
        link:      r['Link']  || '',
        opdateret: r['Opdateret'] || '',
      }
    };
  } catch (err) {
    return { ok: false, fejl: err.message };
  }
}

function adminGemBjaelkeKonfig(params) {
  const bjaelke = params.bjaelke;
  if (!bjaelke) return { ok: false, fejl: 'Mangler bjælke-data' };

  const sheet = getSheet('Informationsbjælke');
  sheet.clearContents();
  sheet.appendRow(['Aktiv','Tekst','Link','Opdateret']);
  sheet.appendRow([
    bjaelke.aktiv ? 'TRUE' : 'FALSE',
    bjaelke.tekst || '',
    bjaelke.link  || '',
    isoNu(),
  ]);
  return { ok: true };
}

/* ================================================================
   INDSTILLINGER
   ================================================================ */

function adminHentIndstillinger(params) {
  try {
    const raekker = alleRaekker('Indstillinger');
    const indst = {};
    raekker.forEach(function(r) { if (r['Noegle']) indst[r['Noegle']] = r['Vaerdi']; });
    return { ok: true, indstillinger: indst };
  } catch (err) {
    return { ok: false, fejl: err.message };
  }
}

function adminGemIndstillinger(params) {
  const indstillinger = params.indstillinger;
  if (!indstillinger) return { ok: false, fejl: 'Mangler indstillinger' };

  const sheet = getSheet('Indstillinger');
  const data = sheet.getDataRange().getValues();
  const headers = data[0].map(function(h) { return String(h).trim(); });
  const noegleIdx = headers.indexOf('Noegle');
  const vaerdiIdx = headers.indexOf('Vaerdi');

  Object.keys(indstillinger).forEach(function(key) {
    const val = indstillinger[key];
    let fundet = false;
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][noegleIdx]) === key) {
        sheet.getRange(i + 1, vaerdiIdx + 1).setValue(val);
        fundet = true;
        break;
      }
    }
    if (!fundet) {
      sheet.appendRow([key, val, isoNu()]);
    }
  });

  return { ok: true };
}

/* ================================================================
   MEDLEMSVIRKSOMHEDER
   ================================================================ */

function getMedlemsvirksomheder() {
  try {
    const raekker = alleRaekker('Medlemsvirksomheder').filter(function(r) { return !!r['Navn']; });
    return { ok: true, virksomheder: raekker };
  } catch (err) {
    return { ok: false, fejl: err.message };
  }
}

function adminHentMedlemsvirksomheder(params) {
  return getMedlemsvirksomheder();
}

function adminGemMedlemsvirksomhed(params) {
  const virksomhed = params.virksomhed;
  if (!virksomhed || !virksomhed.navn) return { ok: false, fejl: 'Mangler virksomhedsnavn' };

  const nu = isoNu();
  if (virksomhed.id) {
    opdaterRaekke('Medlemsvirksomheder', 'ID', virksomhed.id, {
      Navn:      virksomhed.navn     || '',
      Cvr:       virksomhed.cvr      || '',
      Branche:   virksomhed.branche  || '',
      Kontakt:   virksomhed.kontakt  || '',
      Email:     virksomhed.email    || '',
      Telefon:   virksomhed.telefon  || '',
      Opdateret: nu,
    });
    return { ok: true, id: virksomhed.id };
  } else {
    const id = 'mv_' + Date.now();
    tilfoejRaekke('Medlemsvirksomheder', {
      ID:        id,
      Navn:      virksomhed.navn    || '',
      Cvr:       virksomhed.cvr     || '',
      Branche:   virksomhed.branche || '',
      Kontakt:   virksomhed.kontakt || '',
      Email:     virksomhed.email   || '',
      Telefon:   virksomhed.telefon || '',
      Oprettet:  nu,
      Opdateret: nu,
    });
    return { ok: true, id: id };
  }
}

function adminSletMedlemsvirksomhed(params) {
  const id = params.id;
  if (!id) return { ok: false, fejl: 'Mangler id' };
  const ok = sletRaekke('Medlemsvirksomheder', 'ID', id);
  return { ok: ok };
}

/* ================================================================
   PUSH NOTIFIKATIONER
   ================================================================ */

function getVapidPublicKey() {
  const url = cfg('PUSH_WORKER_URL');
  if (!url) return { ok: false, fejl: 'PUSH_WORKER_URL ikke konfigureret' };
  try {
    const resp = UrlFetchApp.fetch(url + '/public-key');
    const data = JSON.parse(resp.getContentText());
    return { ok: true, publicKey: data.publicKey };
  } catch (err) {
    return { ok: false, fejl: err.message };
  }
}

function registrerPushSubscription(params) {
  const subscription = params.subscription;
  const email        = params.email;
  if (!subscription || !subscription.endpoint) return { ok: false, fejl: 'Mangler subscription' };

  const eksisterende = findRaekke('PushAbonnenter', 'Endpoint', subscription.endpoint);
  if (eksisterende) {
    opdaterRaekke('PushAbonnenter', 'Endpoint', subscription.endpoint, {
      Email:     email || eksisterende['Email'] || '',
      Opdateret: isoNu(),
    });
  } else {
    tilfoejRaekke('PushAbonnenter', {
      ID:        uuid(),
      Email:     email || '',
      Endpoint:  subscription.endpoint,
      P256dh:    (subscription.keys && subscription.keys.p256dh) || '',
      Auth:      (subscription.keys && subscription.keys.auth)   || '',
      Tilfojet:  isoNu(),
      Opdateret: isoNu(),
    });
  }
  return { ok: true };
}

function afmeldPushSubscription(params) {
  const endpoint = params.endpoint;
  if (!endpoint) return { ok: false, fejl: 'Mangler endpoint' };
  sletRaekke('PushAbonnenter', 'Endpoint', endpoint);
  return { ok: true };
}

function sendPushViaCF(subscription, titel, besked, url) {
  const workerUrl = cfg('PUSH_WORKER_URL');
  const secret    = cfg('PUSH_WORKER_SECRET');
  if (!workerUrl || !secret) return false;

  try {
    const resp = UrlFetchApp.fetch(workerUrl + '/send', {
      method: 'post',
      contentType: 'application/json',
      headers: { 'X-Push-Secret': secret },
      payload: JSON.stringify({
        subscription: subscription,
        titel:        titel,
        besked:       besked,
        url:          url || cfg('APP_URL'),
      }),
      muteHttpExceptions: true,
    });
    const data = JSON.parse(resp.getContentText());
    return data.ok === true;
  } catch (err) {
    console.error('Push fejl:', err);
    return false;
  }
}

function adminSendPush(params) {
  const titel   = params.titel;
  const besked  = params.besked;
  const linkUrl = params.url;
  const arrId   = params.arrId;

  if (!titel || !besked) return { ok: false, fejl: 'Mangler titel eller besked' };

  // Smart push: hop over allerede tilmeldte (ved frist-påmindelser)
  const udelad = {};
  if (arrId) {
    alleRaekker('Tilmeldinger').filter(function(r) {
      return String(r['ArrID']) === String(arrId) && r['Status'] === 'aktiv';
    }).forEach(function(t) {
      if (t['Email']) udelad[t['Email'].toLowerCase()] = true;
    });
  }

  const abonnenter = alleRaekker('PushAbonnenter');
  let sendt = 0, fejlet = 0;

  abonnenter.forEach(function(ab) {
    if (!ab['Endpoint']) return;
    if (arrId && ab['Email'] && udelad[ab['Email'].toLowerCase()]) return;

    const sub = {
      endpoint: ab['Endpoint'],
      keys: { p256dh: ab['P256dh'], auth: ab['Auth'] }
    };
    if (sendPushViaCF(sub, titel, besked, linkUrl)) sendt++; else fejlet++;
  });

  logUdsendelse(arrId || '', 'push', titel, 'Sendt: ' + sendt + ', Fejlet: ' + fejlet);
  return { ok: true, sendt: sendt, fejlet: fejlet };
}

function adminSendTestBesked(params) {
  const subscription = params.subscription;
  const titel        = params.titel;
  const besked       = params.besked;
  if (!subscription) return { ok: false, fejl: 'Mangler subscription' };

  const ok = sendPushViaCF(subscription, titel || 'Test fra LYG', besked || 'Dette er en testbesked');
  return { ok: ok };
}

function adminSendManuelBesked(params) {
  return adminSendPush(params);
}

/* ================================================================
   EMAIL (Brevo REST API)
   ================================================================ */

function sendBrevoMail(to, navn, emne, htmlIndhold) {
  const apiKey      = cfg('BREVO_API_KEY');
  const senderEmail = cfg('BREVO_SENDER_EMAIL') || 'info@lyg.dk';
  const senderNavn  = cfg('BREVO_SENDER_NAVN')  || 'LYG Erhvervsklub';

  if (!apiKey) {
    console.error('BREVO_API_KEY ikke konfigureret');
    return false;
  }

  const payload = {
    sender:      { name: senderNavn, email: senderEmail },
    to:          [{ email: to, name: navn || '' }],
    subject:     emne,
    htmlContent: htmlIndhold,
  };

  try {
    const resp = UrlFetchApp.fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'post',
      contentType: 'application/json',
      headers: { 'api-key': apiKey },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true,
    });
    return resp.getResponseCode() === 201;
  } catch (err) {
    console.error('Brevo fejl:', err);
    return false;
  }
}

function emailSkabelon(indhold) {
  return '<!DOCTYPE html><html lang="da"><head><meta charset="UTF-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1"><style>'
    + 'body{margin:0;padding:0;background:#f5f0e6;font-family:Georgia,serif;color:#1a1a1a}'
    + '.wrap{max-width:600px;margin:30px auto;background:#fff;border-radius:4px;overflow:hidden}'
    + '.header{background:#0d2b1a;padding:28px 32px;text-align:center}'
    + '.header h1{color:#b8973a;font-size:22px;margin:0;letter-spacing:1px;font-weight:400}'
    + '.header p{color:#ede6d4;font-size:12px;margin:6px 0 0;letter-spacing:2px;text-transform:uppercase}'
    + '.body{padding:32px}.body p{line-height:1.7;font-size:15px;margin:0 0 16px}'
    + '.cta{display:inline-block;background:#b8973a;color:#fff!important;padding:12px 28px;'
    + 'border-radius:3px;text-decoration:none;font-size:14px;letter-spacing:1px;margin:8px 0}'
    + '.footer{background:#163d25;padding:20px 32px;text-align:center}'
    + '.footer p{color:#ede6d4;font-size:12px;margin:0;line-height:1.6}'
    + 'hr{border:none;border-top:1px solid #ede6d4;margin:24px 0}'
    + '</style></head><body><div class="wrap">'
    + '<div class="header"><h1>LYNGBYGAARD</h1><p>Erhvervsklub</p></div>'
    + '<div class="body">' + indhold + '</div>'
    + '<div class="footer"><p>Lyngbygaard Golf &amp; Country Club · Erhvervsklub<br>'
    + 'Lyngbygaardvej 35, 8520 Lystrup<br>'
    + '<a href="mailto:info@lyg.dk" style="color:#b8973a">info@lyg.dk</a></p></div>'
    + '</div></body></html>';
}

function sendBekraeftelsesMail(email, navn, arr, afmeldToken) {
  const appUrl    = cfg('APP_URL') || 'https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/';
  const afmeldUrl = appUrl + '?afmeld=' + afmeldToken;
  const arrTitel  = arr ? arr['Titel'] : 'arrangementet';
  const arrDato   = arr ? arr['Dato']  : '';
  const arrSted   = arr ? arr['Sted']  : '';

  const html = emailSkabelon(
    '<p>Kære ' + navn + ',</p>'
    + '<p>Du er hermed tilmeldt:</p>'
    + '<p><strong>' + arrTitel + '</strong><br>'
    + (arrDato ? '&#128197; ' + arrDato : '')
    + (arrSted ? ' &middot; &#128205; ' + arrSted : '') + '</p>'
    + '<p>Vi glæder os til at se dig.</p>'
    + '<hr><p style="font-size:13px;color:#666">Skulle du ikke kunne deltage:<br>'
    + '<a href="' + afmeldUrl + '" class="cta">Afmeld tilmelding</a></p>'
    + '<p style="font-size:12px;color:#999">Afmeldingslinket er personligt og må ikke deles.</p>'
  );

  return sendBrevoMail(email, navn, 'Tilmelding bekræftet: ' + arrTitel, html);
}

function sendAfmeldingsMail(email, navn, arr) {
  const arrTitel = arr ? arr['Titel'] : 'arrangementet';
  const html = emailSkabelon(
    '<p>Kære ' + navn + ',</p>'
    + '<p>Din afmelding til <strong>' + arrTitel + '</strong> er registreret.</p>'
    + '<p>Du er velkommen til at tilmelde dig fremtidige arrangementer.</p>'
  );
  return sendBrevoMail(email, navn, 'Afmelding registreret: ' + arrTitel, html);
}

function sendVentelisteMail(email, navn, arr, pladsNr) {
  const arrTitel = arr ? arr['Titel'] : 'arrangementet';
  const html = emailSkabelon(
    '<p>Kære ' + navn + ',</p>'
    + '<p>Arrangementet er desværre fuldt booket, men du er sat på ventelisten til:</p>'
    + '<p><strong>' + arrTitel + '</strong></p>'
    + '<p>Du er nr. <strong>' + pladsNr + '</strong> på ventelisten.</p>'
    + '<p>Hvis der bliver en ledig plads, sender vi dig besked med det samme.</p>'
  );
  return sendBrevoMail(email, navn, 'Ventelistebekræftelse: ' + arrTitel, html);
}

function sendLedigPladsmail(email, navn, arr, afmeldToken) {
  const appUrl    = cfg('APP_URL') || 'https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/';
  const afmeldUrl = appUrl + '?afmeld=' + afmeldToken;
  const arrTitel  = arr ? arr['Titel'] : 'arrangementet';
  const arrDato   = arr ? arr['Dato']  : '';

  const html = emailSkabelon(
    '<p>Kære ' + navn + ',</p>'
    + '<p>Der er blevet en ledig plads til <strong>' + arrTitel + '</strong>.</p>'
    + '<p>Du er nu tilmeldt' + (arrDato ? ' (dato: ' + arrDato + ')' : '') + '.</p>'
    + '<p>Hvis du alligevel ikke kan deltage:<br>'
    + '<a href="' + afmeldUrl + '" class="cta">Afmeld tilmelding</a></p>'
  );
  return sendBrevoMail(email, navn, 'Ledig plads: ' + arrTitel, html);
}

function sendAflysningsmail(email, navn, arrTitel, besked) {
  const html = emailSkabelon(
    '<p>Kære ' + navn + ',</p>'
    + '<p>Vi skal desværre meddele, at <strong>' + arrTitel + '</strong> er aflyst.</p>'
    + (besked ? '<p>' + besked + '</p>' : '')
    + '<p>Vi beklager ulejligheden og håber at se dig til et kommende arrangement.</p>'
  );
  return sendBrevoMail(email, navn, 'Aflyst: ' + arrTitel, html);
}

function sendPaamindelsesMail(email, navn, arr, dage) {
  const arrTitel = arr ? arr['Titel'] : 'arrangementet';
  const appUrl   = cfg('APP_URL') || 'https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/';
  const tekst    = dage === 1 ? 'allerede i morgen' : ('om ' + dage + ' dage');

  const html = emailSkabelon(
    '<p>Kære ' + navn + ',</p>'
    + '<p>En venlig reminder: <strong>' + arrTitel + '</strong> er ' + tekst + '.</p>'
    + (arr && arr['Dato'] ? '<p>&#128197; ' + arr['Dato'] + (arr['Tid'] ? ' &middot; &#128336; ' + arr['Tid'] : '') + '</p>' : '')
    + (arr && arr['Sted'] ? '<p>&#128205; ' + arr['Sted'] + '</p>' : '')
    + '<p>Vi glæder os til at se dig!</p>'
    + '<p><a href="' + appUrl + '" class="cta">Åbn Erhvervsklubben</a></p>'
  );
  return sendBrevoMail(email, navn, 'Påmindelse: ' + arrTitel + ' ' + tekst, html);
}

/* ================================================================
   PÅMINDELSER (tidsstyret trigger — kl. 08:00)
   ================================================================ */

function sendPaamindelser() {
  const nu   = new Date();
  const iDag = new Date(nu.getFullYear(), nu.getMonth(), nu.getDate());

  const tilmeldte     = alleRaekker('Tilmeldinger').filter(function(r) { return r['Status'] === 'aktiv'; });
  const arrangementer = alleRaekker('Arrangementer').filter(function(r) { return r['Status'] === 'aktiv'; });

  // Lookup: arrId → Set af tilmeldte emails (til smart push)
  const tilmeldteEmails = {};
  tilmeldte.forEach(function(t) {
    if (!tilmeldteEmails[t['ArrID']]) tilmeldteEmails[t['ArrID']] = {};
    if (t['Email']) tilmeldteEmails[t['ArrID']][t['Email'].toLowerCase()] = true;
  });

  arrangementer.forEach(function(arr) {
    const arrId = String(arr['ID']);

    // ── Frist-påmindelser: 14, 7, 3, 1 dage FØR tilmeldfrist ──
    if (arr['Tilmeldfrist']) {
      const frist = parseDato(arr['Tilmeldfrist']);
      if (frist) {
        [14, 7, 3, 1].forEach(function(dage) {
          const target = addDage(frist, -dage);
          if (sammedag(iDag, target)) {
            const dagTekst = dage === 1 ? '⚡ 1 dag tilbage' : ('🗓 ' + dage + ' dage tilbage');
            const titel  = dagTekst + ' – Tilmeld nu';
            const besked = 'Tilmeldingsfristen til ' + arr['Titel'] + ' er ' + datoDK(frist);
            const emails = tilmeldteEmails[arrId] || {};
            sendPushTilAlleUdenTilmeldte(titel, besked, emails);
          }
        });
      }
    }

    // ── Dag-før-arrangement: email til tilmeldte + push til alle ──
    if (arr['Dato']) {
      const arrDato = parseDato(arr['Dato']);
      if (arrDato) {
        const dagenFoer = addDage(arrDato, -1);
        if (sammedag(iDag, dagenFoer)) {
          tilmeldte.filter(function(t) { return String(t['ArrID']) === arrId; }).forEach(function(t) {
            if (t['Email'] && t['Navn']) {
              sendPaamindelsesMail(t['Email'], t['Navn'], arr, 1);
              logEmail(arrId, t['Email'], 'paamindelse_dag_foer');
            }
          });

          const besked = arr['Titel'] + ' er i morgen' + (arr['Tid'] ? ' kl. ' + arr['Tid'] : '');
          sendPushTilAlleUdenTilmeldte('📅 I morgen: ' + arr['Titel'], besked, {});
        }
      }
    }
  });
}

function sendPushTilAlleUdenTilmeldte(titel, besked, udeladEmails) {
  const abonnenter = alleRaekker('PushAbonnenter');
  abonnenter.forEach(function(ab) {
    if (!ab['Endpoint']) return;
    if (ab['Email'] && udeladEmails[ab['Email'].toLowerCase()]) return;
    const sub = { endpoint: ab['Endpoint'], keys: { p256dh: ab['P256dh'], auth: ab['Auth'] } };
    sendPushViaCF(sub, titel, besked);
  });
}

/* ================================================================
   EMAIL / UDSENDELSESHISTORIK
   ================================================================ */

function logEmail(arrId, email, type) {
  tilfoejRaekke('Udsendelseshistorik', {
    Tidspunkt: isoNu(),
    ArrID:     arrId || '',
    Type:      type,
    Modtager:  email,
    Status:    'sendt',
  });
}

function logUdsendelse(arrId, type, emne, status) {
  tilfoejRaekke('Udsendelseshistorik', {
    Tidspunkt: isoNu(),
    ArrID:     arrId || '',
    Type:      type,
    Modtager:  emne,
    Status:    status,
  });
}

function adminHentEmailHistorik(params) {
  const arrId = params.arrId;
  const limit = params.limit;
  let raekker = alleRaekker('Udsendelseshistorik');
  if (arrId) raekker = raekker.filter(function(r) { return String(r['ArrID']) === String(arrId); });
  raekker.sort(function(a, b) { return String(b['Tidspunkt']).localeCompare(String(a['Tidspunkt'])); });
  if (limit) raekker = raekker.slice(0, Number(limit));
  return { ok: true, historik: raekker };
}

/* ================================================================
   EKSPORT — CSV / PRINT DELTAGERLISTE
   ================================================================ */

/**
 * adminEksportDeltagere
 * Returnerer en CSV-fil med deltagerliste for ét arrangement.
 * Kræver params.arrId (og gyldigt adminToken, kontrolleret i routeren).
 * Kan kaldes via doPost (body) eller doGet (query ?handling=adminEksportDeltagereGet&arrId=…&adminToken=…).
 *
 * Kolonner: Nr., Navn, Email, Firma, Telefon, Status, Tilmeldt
 */
function adminEksportDeltagere(params) {
  const arrId = params.arrId;
  if (!arrId) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, fejl: 'Mangler arrId' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const arr  = findRaekke('Arrangementer', 'ID', arrId);
  const titl = arr ? (arr['Titel'] || arrId) : arrId;
  const dato = arr ? (arr['Dato']  || '')    : '';

  // Hent aktive tilmeldte + venteliste
  const aktive = alleRaekker('Tilmeldinger').filter(function(r) {
    return String(r['ArrID']) === String(arrId) && r['Status'] === 'aktiv';
  }).sort(function(a, b) {
    return String(a['Tilmeldt'] || '').localeCompare(String(b['Tilmeldt'] || ''));
  });

  const venteliste = alleRaekker('Venteliste').filter(function(r) {
    return String(r['ArrID']) === String(arrId);
  }).sort(function(a, b) {
    return Number(a['PladsNr'] || 0) - Number(b['PladsNr'] || 0);
  });

  const afmeldte = alleRaekker('Afmeldinger').filter(function(r) {
    return String(r['ArrID']) === String(arrId);
  }).sort(function(a, b) {
    return String(a['Afmeldt'] || '').localeCompare(String(b['Afmeldt'] || ''));
  });

  // BOM (UTF-8 med BOM så Excel åbner korrekt med æøå)
  const BOM = '﻿';

  // CSV-hjælper: escaper komma, linjeskift og anførselstegn
  function csvFelt(v) {
    var s = String(v === null || v === undefined ? '' : v);
    if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 || s.indexOf('\n') !== -1) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function csvRaekke(arr) {
    return arr.map(csvFelt).join(',');
  }

  var linjer = [];

  // Overskrift
  linjer.push(csvRaekke(['Arrangement', titl]));
  linjer.push(csvRaekke(['Dato', dato]));
  linjer.push(csvRaekke(['Eksporteret', datoDK(new Date())]));
  linjer.push('');

  // Aktive deltagere
  linjer.push(csvRaekke(['--- TILMELDTE DELTAGERE (' + aktive.length + ') ---']));
  linjer.push(csvRaekke(['Nr.', 'Navn', 'Email', 'Firma', 'Telefon', 'Tilmeldt']));
  aktive.forEach(function(t, i) {
    linjer.push(csvRaekke([
      i + 1,
      t['Navn']    || '',
      t['Email']   || '',
      t['Firma']   || '',
      t['Telefon'] || '',
      t['Tilmeldt'] ? t['Tilmeldt'].substring(0, 10) : '',
    ]));
  });
  linjer.push('');

  // Venteliste
  if (venteliste.length > 0) {
    linjer.push(csvRaekke(['--- VENTELISTE (' + venteliste.length + ') ---']));
    linjer.push(csvRaekke(['PladsNr', 'Navn', 'Email', 'Firma', 'Telefon', 'Tilføjet']));
    venteliste.forEach(function(v) {
      linjer.push(csvRaekke([
        v['PladsNr']  || '',
        v['Navn']     || '',
        v['Email']    || '',
        v['Firma']    || '',
        v['Telefon']  || '',
        v['Tilfojet'] ? v['Tilfojet'].substring(0, 10) : '',
      ]));
    });
    linjer.push('');
  }

  // Afmeldte (kompakt)
  if (afmeldte.length > 0) {
    linjer.push(csvRaekke(['--- AFMELDTE (' + afmeldte.length + ') ---']));
    linjer.push(csvRaekke(['Navn', 'Email', 'Firma', 'Afmeldt', 'Metode']));
    afmeldte.forEach(function(a) {
      linjer.push(csvRaekke([
        a['Navn']    || '',
        a['Email']   || '',
        a['Firma']   || '',
        a['Afmeldt'] ? a['Afmeldt'].substring(0, 10) : '',
        a['Metode']  || '',
      ]));
    });
  }

  var csvIndhold = BOM + linjer.join('\n');
  var filnavn    = 'deltagere_' + String(arrId).replace(/[^a-zA-Z0-9_-]/g, '_') + '.csv';

  return ContentService
    .createTextOutput(csvIndhold)
    .setMimeType(ContentService.MimeType.CSV);
  // Bemærk: Content-Disposition-header sættes ikke af Apps Script,
  // men browsere/klienter håndterer MIME-type CSV som download.
}

/**
 * adminPrintDeltagere
 * Returnerer en struktureret JSON-payload med HTML-tabel klar til print.
 * Bruges af app.js til at åbne et printvindue i browseren.
 */
function adminPrintDeltagere(params) {
  const arrId = params.arrId;
  if (!arrId) return { ok: false, fejl: 'Mangler arrId' };

  const arr  = findRaekke('Arrangementer', 'ID', arrId);
  const titl = arr ? (arr['Titel'] || arrId) : arrId;
  const dato = arr ? (arr['Dato']  || '')    : '';
  const sted = arr ? (arr['Sted']  || '')    : '';

  const aktive = alleRaekker('Tilmeldinger').filter(function(r) {
    return String(r['ArrID']) === String(arrId) && r['Status'] === 'aktiv';
  }).sort(function(a, b) {
    return String(a['Tilmeldt'] || '').localeCompare(String(b['Tilmeldt'] || ''));
  });

  const venteliste = alleRaekker('Venteliste').filter(function(r) {
    return String(r['ArrID']) === String(arrId);
  }).sort(function(a, b) {
    return Number(a['PladsNr'] || 0) - Number(b['PladsNr'] || 0);
  });

  function escHTML(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  var raekker = aktive.map(function(t, i) {
    return '<tr>'
      + '<td>' + (i + 1) + '</td>'
      + '<td>' + escHTML(t['Navn'])    + '</td>'
      + '<td>' + escHTML(t['Firma'])   + '</td>'
      + '<td>' + escHTML(t['Email'])   + '</td>'
      + '<td>' + escHTML(t['Telefon']) + '</td>'
      + '<td style="font-size:11px">' + escHTML((t['Tilmeldt'] || '').substring(0, 10)) + '</td>'
      + '</tr>';
  }).join('');

  var venteRaekker = venteliste.map(function(v, i) {
    return '<tr>'
      + '<td>' + (i + 1) + '</td>'
      + '<td>' + escHTML(v['Navn'])   + '</td>'
      + '<td>' + escHTML(v['Firma'])  + '</td>'
      + '<td>' + escHTML(v['Email'])  + '</td>'
      + '<td>' + escHTML(v['Telefon'])+ '</td>'
      + '<td></td>'
      + '</tr>';
  }).join('');

  var html = '<!DOCTYPE html><html lang="da"><head>'
    + '<meta charset="UTF-8"><title>Deltagerliste – ' + escHTML(titl) + '</title>'
    + '<style>'
    + 'body{font-family:Georgia,serif;color:#1a1a1a;margin:20px 30px}'
    + 'h1{color:#0d2b1a;font-size:20px;border-bottom:2px solid #b8973a;padding-bottom:6px}'
    + 'h2{color:#0d2b1a;font-size:14px;margin:20px 0 6px}'
    + '.meta{font-size:13px;color:#555;margin-bottom:16px}'
    + 'table{width:100%;border-collapse:collapse;font-size:13px}'
    + 'th{background:#0d2b1a;color:#b8973a;padding:7px 10px;text-align:left}'
    + 'td{padding:6px 10px;border-bottom:1px solid #ede6d4}'
    + 'tr:nth-child(even) td{background:#f9f6ef}'
    + '.venteliste th{background:#555}'
    + '.footer{margin-top:30px;font-size:11px;color:#999;border-top:1px solid #ddd;padding-top:8px}'
    + '@media print{.no-print{display:none}body{margin:10px}}'
    + '</style></head><body>'
    + '<div class="no-print" style="text-align:right;margin-bottom:10px">'
    + '<button onclick="window.print()" style="background:#0d2b1a;color:#b8973a;border:none;padding:8px 20px;cursor:pointer;font-size:14px">🖨 Udskriv</button>'
    + '&nbsp;<button onclick="window.close()" style="background:#ccc;border:none;padding:8px 14px;cursor:pointer;font-size:13px">Luk</button>'
    + '</div>'
    + '<h1>Deltagerliste — ' + escHTML(titl) + '</h1>'
    + '<div class="meta">'
    + (dato ? '📅 ' + escHTML(dato) : '')
    + (sted ? ' &nbsp;·&nbsp; 📍 ' + escHTML(sted) : '')
    + ' &nbsp;·&nbsp; Tilmeldte: <strong>' + aktive.length + '</strong>'
    + (venteliste.length > 0 ? ' &nbsp;·&nbsp; Venteliste: <strong>' + venteliste.length + '</strong>' : '')
    + '</div>'
    + '<h2>Tilmeldte (' + aktive.length + ')</h2>'
    + '<table><thead><tr><th>#</th><th>Navn</th><th>Firma</th><th>Email</th><th>Telefon</th><th>Dato</th></tr></thead>'
    + '<tbody>' + (raekker || '<tr><td colspan="6" style="color:#999;font-style:italic">Ingen tilmeldte endnu</td></tr>') + '</tbody></table>';

  if (venteliste.length > 0) {
    html += '<h2 style="margin-top:24px">Venteliste (' + venteliste.length + ')</h2>'
      + '<table class="venteliste"><thead><tr><th>#</th><th>Navn</th><th>Firma</th><th>Email</th><th>Telefon</th><th></th></tr></thead>'
      + '<tbody>' + venteRaekker + '</tbody></table>';
  }

  html += '<div class="footer">Eksporteret ' + datoDK(new Date()) + ' · LYG Erhvervsklub</div>'
    + '</body></html>';

  return { ok: true, html: html, titel: titl, antal: aktive.length };
}

/* ================================================================
   DATO HJÆLPERE
   ================================================================ */

function parseDato(str) {
  if (!str) return null;
  const s = String(str).trim();
  let m;
  if ((m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/))) {
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  }
  if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  }
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) {
    return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
  }
  return null;
}

function addDage(dato, antal) {
  const d = new Date(dato);
  d.setDate(d.getDate() + antal);
  return d;
}

function sammedag(a, b) {
  return a.getFullYear() === b.getFullYear()
      && a.getMonth()    === b.getMonth()
      && a.getDate()     === b.getDate();
}

function datoDK(dato) {
  if (!dato) return '';
  return dato.getDate() + '.' + (dato.getMonth() + 1) + '.' + dato.getFullYear();
}

function isoNu() {
  return new Date().toISOString();
}

function uuid() {
  return Utilities.getUuid();
}
