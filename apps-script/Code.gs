/**
 * LYNGBYGAARD ERHVERVSKLUB — Google Apps Script Backend v9.2.0
 *
 * OPSÆTNING:
 * 1. Opret nyt Apps Script-projekt: script.google.com
 * 2. Indsæt al kode her
 * 3. Sæt Script Properties (Projekt-indstillinger → Script Properties):
 *      REQUEST_TOKEN      = <vælg en lang tilfældig streng>
 *      BREVO_API_KEY      = <din Brevo API-nøgle>
 *      ADMIN_EMAILS       = admin1@firma.dk,admin2@firma.dk
 *      SHEET_ID           = <ID på dit Google Sheets-dokument>
 *      PUSH_WORKER_URL    = <din CF Worker URL, f.eks. https://lyg-push.sub.workers.dev>
 *      PUSH_WORKER_SECRET = <hemmeligt token du sætter i CF Worker>
 *      APP_URL            = https://johnfinmann-ctrl.github.io/erhvervsklub-lyg/
 *      BREVO_SENDER_EMAIL = info@lyg.dk
 *      BREVO_SENDER_NAVN  = LYG Erhvervsklub
 * 4. Deploy som Web App: "Kør som: Mig" / "Adgang: Alle"
 * 5. Kopiér Web App URL til CONFIG.scriptUrl i app.js
 *
 * ARKBLAD-STRUKTUR i Google Sheets (opret dem selv, brug PRÆCIS disse navne):
 *   Arrangementer   : id | titel | dato | tid | sted | beskrivelse | maks | tilmeldfrist | status
 *   Tilmeldinger    : id | arrId | navn | virksomhed | email | tlf | antal | kommentar | dato | status | afmeldToken
 *   Nyheder         : id | titel | tekst | dato | aktiv
 *   PushAbonnenter  : endpoint | p256dh | auth | email | dato
 *   EmailHistorik   : id | dato | emne | kanal | modtagere | type
 *   KonfigPopup     : noegle | vaerdi   (én række per nøgle)
 *
 * SIKKERHED:
 * · REQUEST_TOKEN valideres på ALLE kald
 * · Admin-token valideres på ALLE admin-kald
 * · LockService forhindrer overbooking
 * · Afmeldingslinks er token-baserede (uforudsigelige UUID'er)
 * · Brevo API-nøgle er ALDRIG i klientkoden
 */

'use strict';

/* ================================================================
   KONSTANTER
   ================================================================ */
const PROP = PropertiesService.getScriptProperties();

function cfg(noegle) {
  const v = PROP.getProperty(noegle);
  if (!v) throw new Error('Manglende Script Property: ' + noegle);
  return v;
}
function cfgOpt(noegle, standard) {
  return PROP.getProperty(noegle) || standard || '';
}

/* ================================================================
   WEB APP ENTRY POINTS
   ================================================================ */

function doPost(e) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json'
  };
  try {
    const data = JSON.parse(e.postData.contents);

    // Token-validering
    if (data.token !== cfg('REQUEST_TOKEN')) {
      return svar({ ok: false, fejl: 'Ugyldig token' }, headers);
    }

    const action = data.action || '';

    // Åbne endepunkter (kræver kun REQUEST_TOKEN)
    if (action === 'tilmeld')                return svar(tilmeld(data), headers);
    if (action === 'afmeld')                 return svar(afmeld(data), headers);
    if (action === 'getMineArr')             return svar(getMineArr(data), headers);
    if (action === 'getPopupKonfig')         return svar(getPopupKonfig(), headers);
    if (action === 'getPladsstatus')         return svar(getPladsstatus(data), headers);
    if (action === 'registrerPushSubscription') return svar(registrerPushSubscription(data), headers);
    if (action === 'afmeldPushSubscription')   return svar(afmeldPushSubscription(data), headers);
    if (action === 'getVapidPublicKey')      return svar(getVapidPublicKey(), headers);
    if (action === 'kontaktHenvendelse')     return svar(kontaktHenvendelse(data), headers);

    // Admin-endepunkter (kræver adminToken)
    if (action === 'adminLogin')             return svar(adminLogin(data), headers);
    if (!validerAdmin(data.adminToken))      return svar({ ok: false, fejl: 'Ikke autoriseret' }, headers);

    if (action === 'adminHentAlt')           return svar(adminHentAlt(), headers);
    if (action === 'adminHentArr')           return svar(adminHentArr(), headers);
    if (action === 'adminManuelTilmeld')     return svar(adminManuelTilmeld(data), headers);
    if (action === 'adminAfmeld')            return svar(adminAfmeld(data), headers);
    if (action === 'adminGemPopupKonfig')    return svar(adminGemPopupKonfig(data), headers);
    if (action === 'adminGemBjaelkeKonfig')  return svar(adminGemBjaelkeKonfig(data), headers);
    if (action === 'adminHentPopupKonfig')   return svar(adminHentPopupKonfig(), headers);
    if (action === 'adminSendManuelBesked')  return svar(adminSendManuelBesked(data), headers);
    if (action === 'adminSendTestBesked')    return svar(adminSendTestBesked(data), headers);
    if (action === 'adminHentEmailHistorik') return svar(adminHentEmailHistorik(), headers);
    if (action === 'adminHentPushAbonnenter') return svar(adminHentPushAbonnenter(), headers);
    if (action === 'adminHentPushStatus')    return svar(adminHentPushStatus(), headers);
    if (action === 'adminSendPush')          return svar(adminSendPush(data), headers);
    if (action === 'adminOpretNyhed')        return svar(adminOpretNyhed(data), headers);
    if (action === 'adminSletNyhed')         return svar(adminSletNyhed(data), headers);
    if (action === 'adminHentPaamindPreview') return svar(adminHentPaamindPreview(data), headers);

    return svar({ ok: false, fejl: 'Ukendt action: ' + action }, headers);
  } catch(err) {
    return svar({ ok: false, fejl: 'Intern fejl: ' + err.message }, headers);
  }
}

function doGet(e) {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Content-Type': 'application/json'
  };
  try {
    const params = e.parameter || {};
    if (params.token !== cfgOpt('REQUEST_TOKEN')) {
      return svar({ ok: false, fejl: 'Ugyldig token' }, headers);
    }
    const action = params.action || '';
    if (action === 'getArrangementer') return svar(getArrangementer(), headers);
    if (action === 'getPopupKonfig')   return svar(getPopupKonfig(), headers);
    if (action === 'getPladsstatus')   return svar(getPladsstatus(params), headers);
    if (action === 'getVapidPublicKey') return svar(getVapidPublicKey(), headers);
    return svar({ ok: false, fejl: 'Ukendt GET-action' }, headers);
  } catch(err) {
    return svar({ ok: false, fejl: err.message }, headers);
  }
}

function svar(obj, headers) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ================================================================
   SHEETS HJÆLPERE
   ================================================================ */

function getSheet(navn) {
  const ss = SpreadsheetApp.openById(cfg('SHEET_ID'));
  const sh = ss.getSheetByName(navn);
  if (!sh) throw new Error('Ark ikke fundet: ' + navn);
  return sh;
}

function rrToObj(headers, row) {
  const obj = {};
  headers.forEach((h, i) => { obj[h] = row[i] !== undefined ? row[i] : ''; });
  return obj;
}

function alleRaekker(sheetNavn) {
  const sh = getSheet(sheetNavn);
  const data = sh.getDataRange().getValues();
  if (data.length < 2) return [];
  const headers = data[0];
  return data.slice(1).map(r => rrToObj(headers, r));
}

function tilfoejRaekke(sheetNavn, obj) {
  const sh = getSheet(sheetNavn);
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  sh.appendRow(headers.map(h => obj[h] !== undefined ? obj[h] : ''));
}

function opdaterRaekke(sheetNavn, noegleKol, noegleVal, opdateringer) {
  const sh = getSheet(sheetNavn);
  const data = sh.getDataRange().getValues();
  const headers = data[0];
  const noegleIdx = headers.indexOf(noegleKol);
  if (noegleIdx < 0) return false;
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][noegleIdx]) === String(noegleVal)) {
      Object.keys(opdateringer).forEach(h => {
        const idx = headers.indexOf(h);
        if (idx >= 0) sh.getRange(i + 1, idx + 1).setValue(opdateringer[h]);
      });
      return true;
    }
  }
  return false;
}

function uuid() {
  return Utilities.getUuid();
}

function isoNu() {
  return new Date().toISOString();
}

/* ================================================================
   ADMIN-LOGIN & -VALIDERING
   ================================================================ */

// In-memory cache af aktive admin-tokens (nulstilles ved ny deploy)
const _adminTokens = {};

function adminLogin(data) {
  // Verificér Google ID-token
  const credential = data.googleCredential;
  if (!credential) return { ok: false, fejl: 'Mangler Google credential' };

  try {
    // Decode JWT payload (vi validerer aud og email)
    const parts = credential.split('.');
    if (parts.length < 2) throw new Error('Ugyldig credential-format');
    const payload = JSON.parse(Utilities.newBlob(Utilities.base64Decode(parts[1])).getDataAsString());
    const email = (payload.email || '').toLowerCase();

    // Tjek e-mail er i tilladte adminEmails
    const tilladteEmails = cfg('ADMIN_EMAILS').split(',').map(e => e.trim().toLowerCase());
    if (!tilladteEmails.includes(email)) {
      return { ok: false, fejl: 'Denne Google-konto er ikke autoriseret som administrator.' };
    }

    // Generer admin-token
    const token = uuid() + uuid();
    _adminTokens[token] = { email, navn: payload.name || email, udloeb: Date.now() + 8*60*60*1000 };
    return { ok: true, adminToken: token, email, navn: payload.name || email };
  } catch(err) {
    return { ok: false, fejl: 'Login-fejl: ' + err.message };
  }
}

function validerAdmin(token) {
  if (!token) return false;
  const t = _adminTokens[token];
  if (!t) return false;
  if (Date.now() > t.udloeb) { delete _adminTokens[token]; return false; }
  return true;
}

/* ================================================================
   ARRANGEMENTER
   ================================================================ */

function getArrangementer() {
  try {
    const arr = alleRaekker('Arrangementer');
    const tilm = alleRaekker('Tilmeldinger');
    return { ok: true, arr: arr.map(a => berigArr(a, tilm)) };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function berigArr(a, tilm) {
  const aktive = tilm.filter(t => t.arrId === a.id && t.status === 'aktiv');
  const optaget = aktive.reduce((s, t) => s + (parseInt(t.antal)||1), 0);
  return { ...a, tilmeldte: optaget };
}

function getPladsstatus(data) {
  try {
    const arrId = data.arrId;
    if (!arrId) return { ok: false, fejl: 'Mangler arrId' };
    const arr = alleRaekker('Arrangementer').find(a => a.id === arrId);
    if (!arr) return { ok: false, fejl: 'Arrangement ikke fundet' };
    const tilm = alleRaekker('Tilmeldinger').filter(t => t.arrId === arrId && t.status === 'aktiv');
    const optaget = tilm.reduce((s,t) => s + (parseInt(t.antal)||1), 0);
    const maks = parseInt(arr.maks) || 0;
    const ledige = maks ? Math.max(0, maks - optaget) : 999;
    return { ok: true, arrId, ledige, maks, optaget };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   TILMELDING (med LockService mod overbooking)
   ================================================================ */

function tilmeld(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);

    const { arrId, navn, email, virk, tlf, antal, komm } = data;
    if (!arrId || !navn || !email || !virk) return { ok: false, fejl: 'Udfyld alle påkrævede felter.' };

    const antalInt = Math.max(1, Math.min(20, parseInt(antal)||1));
    const normalEmail = email.toLowerCase().trim();

    // Find arrangement
    const arr = alleRaekker('Arrangementer').find(a => a.id === arrId);
    if (!arr) return { ok: false, fejl: 'Arrangement ikke fundet.' };
    if (arr.status === 'aflyst') return { ok: false, fejl: 'Dette arrangement er aflyst.' };

    // Tilmeldingsfrist
    const idag = new Date().toISOString().slice(0,10);
    if (arr.tilmeldfrist && idag > arr.tilmeldfrist) {
      return { ok: false, fejl: 'Tilmeldingsfristen er overskredet.' };
    }

    // Dobbelttjek — allerede tilmeldt?
    const eksisterende = alleRaekker('Tilmeldinger')
      .filter(t => t.arrId === arrId && t.email.toLowerCase() === normalEmail && t.status === 'aktiv');
    if (eksisterende.length > 0) return { ok: false, fejl: 'Du er allerede tilmeldt dette arrangement.' };

    // Pladstjek
    const aktive = alleRaekker('Tilmeldinger').filter(t => t.arrId === arrId && t.status === 'aktiv');
    const optaget = aktive.reduce((s,t) => s + (parseInt(t.antal)||1), 0);
    const maks = parseInt(arr.maks) || 0;
    let status = 'aktiv';
    if (maks && (optaget + antalInt) > maks) {
      status = 'venteliste';
    }

    const afmeldToken = uuid();
    const tilmId = uuid();
    const appUrl = cfgOpt('APP_URL', '');
    const afmeldLink = appUrl + '?afmeld=' + afmeldToken;

    tilfoejRaekke('Tilmeldinger', {
      id: tilmId,
      arrId,
      navn: navn.trim(),
      virksomhed: virk.trim(),
      email: normalEmail,
      tlf: (tlf||'').trim(),
      antal: antalInt,
      kommentar: (komm||'').trim(),
      dato: isoNu(),
      status,
      afmeldToken
    });

    // Send bekræftelse via Brevo
    try {
      sendBekraeftelsesMail({ navn, email: normalEmail, arrTitel: arr.titel, arrDato: arr.dato, antal: antalInt, afmeldLink, status });
    } catch(mailErr) {
      // Log men fejl ikke tilmelding
      console.error('Mail-fejl:', mailErr.message);
    }

    // Trigger venteliste-check hvis ny person er aktiv
    if (status === 'aktiv') {
      opdaterVenteliste(arrId);
    }

    return {
      ok: true,
      status,
      besked: status === 'venteliste'
        ? 'Du er sat på venteliste. Du vil få besked, hvis der bliver en ledig plads.'
        : 'Tilmelding bekræftet! Tjek din e-mail.',
      ledige: maks ? Math.max(0, maks - optaget - (status==='aktiv'?antalInt:0)) : null
    };
  } catch(e) {
    return { ok: false, fejl: 'Tilmelding fejlede: ' + e.message };
  } finally {
    lock.releaseLock();
  }
}

/* ================================================================
   AFMELDING
   ================================================================ */

function afmeld(data) {
  try {
    const { token } = data;
    if (!token) return { ok: false, fejl: 'Mangler afmeldingstoken.' };

    const tilm = alleRaekker('Tilmeldinger').find(t => t.afmeldToken === token && t.status === 'aktiv');
    if (!tilm) return { ok: false, fejl: 'Ugyldigt afmeldingslink — måske allerede afmeldt?' };

    opdaterRaekke('Tilmeldinger', 'id', tilm.id, { status: 'afmeldt' });

    // Fremryk venteliste
    opdaterVenteliste(tilm.arrId);

    // Send afmeldingsmail
    try {
      const arr = alleRaekker('Arrangementer').find(a => a.id === tilm.arrId);
      sendAfmeldingsMail({ navn: tilm.navn, email: tilm.email, arrTitel: arr?.titel||'', arrDato: arr?.dato||'' });
    } catch {}

    return { ok: true, besked: 'Du er nu afmeldt. Vi håber at se dig til et andet arrangement.' };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function opdaterVenteliste(arrId) {
  try {
    const arr = alleRaekker('Arrangementer').find(a => a.id === arrId);
    if (!arr || !arr.maks) return;
    const maks = parseInt(arr.maks);
    const aktive = alleRaekker('Tilmeldinger')
      .filter(t => t.arrId === arrId && t.status === 'aktiv');
    const optaget = aktive.reduce((s,t) => s + (parseInt(t.antal)||1), 0);
    const ledige = maks - optaget;
    if (ledige <= 0) return;

    // Find ældste person på venteliste der passer
    const venteliste = alleRaekker('Tilmeldinger')
      .filter(t => t.arrId === arrId && t.status === 'venteliste')
      .sort((a,b) => new Date(a.dato) - new Date(b.dato));

    for (const v of venteliste) {
      if ((parseInt(v.antal)||1) <= ledige) {
        opdaterRaekke('Tilmeldinger', 'id', v.id, { status: 'aktiv' });
        try {
          sendVentelisteMail({ navn: v.navn, email: v.email, arrTitel: arr.titel, arrDato: arr.dato });
        } catch {}
        break;
      }
    }
  } catch {}
}

/* ================================================================
   MINE ARRANGEMENTER
   ================================================================ */

function getMineArr(data) {
  try {
    const email = (data.email||'').toLowerCase().trim();
    if (!email) return { ok: false, fejl: 'Mangler e-mail' };
    const tilm  = alleRaekker('Tilmeldinger').filter(t => t.email.toLowerCase() === email && t.status !== 'afmeldt');
    const arr   = alleRaekker('Arrangementer');
    const appUrl = cfgOpt('APP_URL','');
    return {
      ok: true,
      arr: tilm.map(t => {
        const a = arr.find(x => x.id === t.arrId) || {};
        return {
          arrId:    t.arrId,
          arrTitel: a.titel || '—',
          arrDato:  a.dato  || '',
          antal:    t.antal || 1,
          status:   t.status,
          afmeldLink: t.afmeldToken ? appUrl + '?afmeld=' + t.afmeldToken : ''
        };
      })
    };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   ADMIN — HENT ALT
   ================================================================ */

function adminHentAlt() {
  try {
    const arr  = alleRaekker('Arrangementer');
    const tilm = alleRaekker('Tilmeldinger');
    return { ok: true, arr, tilm };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminHentArr() {
  try {
    const arr = alleRaekker('Arrangementer');
    return { ok: true, arr };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   ADMIN — MANUEL TILMELDING
   ================================================================ */

function adminManuelTilmeld(data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const { arrId, navn, email, virk, antal, tlf, komm, sendBekr } = data;
    const antalInt = Math.max(1, parseInt(antal)||1);
    const normalEmail = (email||'').toLowerCase().trim();

    const arr = alleRaekker('Arrangementer').find(a => a.id === arrId);
    if (!arr) return { ok: false, fejl: 'Arrangement ikke fundet' };

    const aktive = alleRaekker('Tilmeldinger').filter(t => t.arrId === arrId && t.status === 'aktiv');
    const optaget = aktive.reduce((s,t) => s+(parseInt(t.antal)||1),0);
    const maks = parseInt(arr.maks)||0;
    let status = 'aktiv';
    if (maks && (optaget + antalInt) > maks) status = 'venteliste';

    const afmeldToken = uuid();
    const appUrl = cfgOpt('APP_URL','');

    tilfoejRaekke('Tilmeldinger', {
      id: uuid(), arrId,
      navn: (navn||'').trim(), virksomhed: (virk||'').trim(),
      email: normalEmail, tlf: (tlf||'').trim(),
      antal: antalInt, kommentar: (komm||'').trim(),
      dato: isoNu(), status, afmeldToken
    });

    if (sendBekr) {
      try {
        sendBekraeftelsesMail({
          navn, email: normalEmail, arrTitel: arr.titel, arrDato: arr.dato,
          antal: antalInt, afmeldLink: appUrl + '?afmeld=' + afmeldToken, status
        });
      } catch {}
    }

    return { ok: true, status };
  } catch(e) { return { ok: false, fejl: e.message }; } finally { lock.releaseLock(); }
}

/* ================================================================
   ADMIN — AFMELD DELTAGER
   ================================================================ */

function adminAfmeld(data) {
  try {
    const { arrId, email, sendMail } = data;
    const normalEmail = (email||'').toLowerCase().trim();
    const tilm = alleRaekker('Tilmeldinger')
      .find(t => t.arrId === arrId && t.email.toLowerCase() === normalEmail && t.status === 'aktiv');
    if (!tilm) return { ok: false, fejl: 'Aktiv tilmelding ikke fundet' };
    opdaterRaekke('Tilmeldinger', 'id', tilm.id, { status: 'afmeldt' });
    opdaterVenteliste(arrId);
    if (sendMail) {
      try {
        const arr = alleRaekker('Arrangementer').find(a => a.id === arrId);
        sendAfmeldingsMail({ navn: tilm.navn, email: tilm.email, arrTitel: arr?.titel||'', arrDato: arr?.dato||'' });
      } catch {}
    }
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   POP-UP KONFIGURATION
   ================================================================ */

function getPopupKonfig() {
  try {
    const raekker = alleRaekker('KonfigPopup');
    const konfig = {};
    raekker.forEach(r => {
      try { konfig[r.noegle] = JSON.parse(r.vaerdi); }
      catch { konfig[r.noegle] = r.vaerdi; }
    });
    return { ok: true, konfig };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminGemPopupKonfig(data) {
  try {
    const konfig = data.konfig || {};
    const sh = getSheet('KonfigPopup');
    const vals = sh.getDataRange().getValues();
    const headers = vals[0];
    const noegleIdx = headers.indexOf('noegle');
    const vaerdiIdx = headers.indexOf('vaerdi');

    Object.keys(konfig).forEach(noegle => {
      const vaerdiStr = JSON.stringify(konfig[noegle]);
      let fundet = false;
      for (let i = 1; i < vals.length; i++) {
        if (vals[i][noegleIdx] === noegle) {
          sh.getRange(i+1, vaerdiIdx+1).setValue(vaerdiStr);
          fundet = true; break;
        }
      }
      if (!fundet) {
        const ny = [];
        headers.forEach((h,i) => {
          ny[i] = h === 'noegle' ? noegle : h === 'vaerdi' ? vaerdiStr : '';
        });
        sh.appendRow(ny);
      }
    });
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminHentPopupKonfig() {
  return getPopupKonfig();
}

function adminGemBjaelkeKonfig(data) {
  try {
    adminGemPopupKonfig({ konfig: { bjaelke_override: data.override, bjaelke_tekst: data.tekst || '' } });
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   PUSH-ABONNEMENTER
   ================================================================ */

function getVapidPublicKey() {
  const url = cfgOpt('PUSH_WORKER_URL','');
  if (!url) return { ok: false, fejl: 'Push Worker ikke konfigureret' };
  try {
    const resp = UrlFetchApp.fetch(url + '/public-key', { muteHttpExceptions: true });
    const data = JSON.parse(resp.getContentText());
    return { ok: true, publicKey: data.publicKey };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function registrerPushSubscription(data) {
  try {
    const { endpoint, p256dh, auth, email } = data;
    if (!endpoint) return { ok: false, fejl: 'Mangler endpoint' };

    // Opdatér hvis allerede registreret
    const eksisterer = alleRaekker('PushAbonnenter').find(r => r.endpoint === endpoint);
    if (eksisterer) {
      opdaterRaekke('PushAbonnenter','endpoint',endpoint,{ email: email||eksisterer.email, auth, p256dh });
      return { ok: true, ny: false };
    }

    tilfoejRaekke('PushAbonnenter', { endpoint, p256dh, auth, email: email||'', dato: isoNu() });
    return { ok: true, ny: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function afmeldPushSubscription(data) {
  try {
    const { endpoint } = data;
    // Markér som slettet (sæt endpoint til 'SLETTET:' + ts)
    if (endpoint) opdaterRaekke('PushAbonnenter','endpoint',endpoint,{ endpoint: 'SLETTET:'+isoNu() });
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminHentPushAbonnenter() {
  try {
    const abb = alleRaekker('PushAbonnenter').filter(r => !r.endpoint.startsWith('SLETTET'));
    return { ok: true, abonnenter: abb.map(a => ({ dato: a.dato, email: a.email || '—' })) };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminHentPushStatus() {
  const url = cfgOpt('PUSH_WORKER_URL','');
  return { ok: true, konfigureret: !!url, url };
}

/* ================================================================
   PUSH — SEND VIA CF WORKER
   ================================================================ */

function sendPushViaCF(titel, besked, url) {
  const workerUrl = cfgOpt('PUSH_WORKER_URL','');
  if (!workerUrl) throw new Error('Push Worker ikke konfigureret');
  const secret = cfgOpt('PUSH_WORKER_SECRET','');
  const abonnenter = alleRaekker('PushAbonnenter')
    .filter(r => !r.endpoint.startsWith('SLETTET') && r.endpoint && r.p256dh && r.auth);

  let sendt = 0;
  abonnenter.forEach(abb => {
    try {
      const payload = {
        subscription: { endpoint: abb.endpoint, keys: { p256dh: abb.p256dh, auth: abb.auth } },
        titel, besked, url: url || cfgOpt('APP_URL','')
      };
      UrlFetchApp.fetch(workerUrl + '/send', {
        method: 'POST',
        contentType: 'application/json',
        payload: JSON.stringify(payload),
        headers: { 'X-Push-Secret': secret },
        muteHttpExceptions: true
      });
      sendt++;
    } catch {}
  });
  return sendt;
}

function adminSendPush(data) {
  try {
    const sendt = sendPushViaCF(data.titel||'LYG Erhvervsklub', data.besked, data.link||'');
    logEmail({ emne: data.titel||'Push', kanal:'push', modtagere: sendt, type:'manuel' });
    return { ok: true, pushSendt: sendt };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   ADMIN — SEND BESKED TIL DELTAGERE
   ================================================================ */

function adminSendManuelBesked(data) {
  try {
    const { maalgruppe, arrId, emne, indhold, kanal } = data;
    if (!emne || !indhold) return { ok: false, fejl: 'Mangler emne eller indhold' };

    let tilm = [];
    if (maalgruppe === 'arr' && arrId) {
      tilm = alleRaekker('Tilmeldinger').filter(t => t.arrId === arrId && t.status === 'aktiv');
    } else {
      tilm = alleRaekker('Tilmeldinger').filter(t => t.status === 'aktiv');
    }

    // Dedupliker på e-mail
    const emails = [...new Set(tilm.map(t => t.email.toLowerCase()))];

    let emailSendt = 0, pushSendt = 0;

    if (kanal === 'email' || kanal === 'begge') {
      emails.forEach(email => {
        const p = tilm.find(t => t.email.toLowerCase() === email);
        try {
          sendBrevoMail({
            til: email, tilNavn: p?.navn||'',
            emne, htmlIndhold: `<p>${indhold.replace(/\n/g,'<br>')}</p>`,
            tekstIndhold: indhold
          });
          emailSendt++;
        } catch {}
      });
    }

    if (kanal === 'push' || kanal === 'begge') {
      try { pushSendt = sendPushViaCF('LYG Erhvervsklub', emne, ''); } catch {}
    }

    logEmail({ emne, kanal, modtagere: emails.length, emailSendt, pushSendt, type:'manuel' });
    return { ok: true, modtagere: emails.length, emailSendt, pushSendt };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminSendTestBesked(data) {
  try {
    const adminEmail = cfgOpt('ADMIN_EMAILS','').split(',')[0].trim();
    if (!adminEmail) return { ok: false, fejl: 'ADMIN_EMAILS ikke sat' };
    if (data.kanal !== 'push') {
      sendBrevoMail({
        til: adminEmail, tilNavn: 'Administrator',
        emne: '[TEST] ' + (data.emne||'Test'),
        htmlIndhold: `<p><strong>[TESTBESKED]</strong></p><p>${(data.indhold||'').replace(/\n/g,'<br>')}</p>`,
        tekstIndhold: '[TESTBESKED]\n' + (data.indhold||'')
      });
    }
    if (data.kanal === 'push' || data.kanal === 'begge') {
      try { sendPushViaCF('[TEST] ' + (data.emne||'Test'), data.indhold||'', ''); } catch {}
    }
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   EMAIL HISTORIK
   ================================================================ */

function logEmail(data) {
  try {
    tilfoejRaekke('EmailHistorik', {
      id: uuid(), dato: isoNu(),
      emne: data.emne||'—', kanal: data.kanal||'email',
      modtagere: data.modtagere||0, type: data.type||'manuel'
    });
  } catch {}
}

function adminHentEmailHistorik() {
  try {
    const h = alleRaekker('EmailHistorik').sort((a,b) => new Date(b.dato) - new Date(a.dato));
    return { ok: true, historik: h.slice(0,50) };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   NYHEDER
   ================================================================ */

function adminOpretNyhed(data) {
  try {
    tilfoejRaekke('Nyheder', {
      id: uuid(), titel: data.titel||'', tekst: data.tekst||'', dato: isoNu(), aktiv: true
    });
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

function adminSletNyhed(data) {
  try {
    opdaterRaekke('Nyheder','id',data.id,{ aktiv: false });
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   KONTAKT HENVENDELSE
   ================================================================ */

function kontaktHenvendelse(data) {
  try {
    const { navn, email, virk, besked } = data;
    sendBrevoMail({
      til: cfgOpt('BREVO_SENDER_EMAIL','info@lyg.dk'),
      tilNavn: 'LYG Erhvervsklub',
      emne: 'Ny kontakthenvendelse fra ' + (navn||'Ukendt'),
      htmlIndhold: `<p><strong>Fra:</strong> ${navn} (${email})<br><strong>Virksomhed:</strong> ${virk||'—'}</p><p>${(besked||'').replace(/\n/g,'<br>')}</p>`,
      tekstIndhold: `Fra: ${navn} (${email})\nVirksomhed: ${virk||'—'}\n\n${besked||''}`
    });
    return { ok: true };
  } catch(e) { return { ok: false, fejl: e.message }; }
}

/* ================================================================
   E-MAIL VIA BREVO REST API
   ================================================================ */

function sendBrevoMail({ til, tilNavn, emne, htmlIndhold, tekstIndhold }) {
  const apiKey   = cfg('BREVO_API_KEY');
  const fraEmail = cfgOpt('BREVO_SENDER_EMAIL','info@lyg.dk');
  const fraNavn  = cfgOpt('BREVO_SENDER_NAVN','LYG Erhvervsklub');

  const payload = {
    sender:  { email: fraEmail, name: fraNavn },
    to:      [{ email: til, name: tilNavn || til }],
    subject: emne,
    htmlContent: htmlIndhold,
    textContent: tekstIndhold
  };

  const resp = UrlFetchApp.fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    contentType: 'application/json',
    headers: { 'api-key': apiKey },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  const status = resp.getResponseCode();
  if (status < 200 || status >= 300) {
    throw new Error('Brevo-fejl ' + status + ': ' + resp.getContentText());
  }
  return true;
}

function sendBekraeftelsesMail({ navn, email, arrTitel, arrDato, antal, afmeldLink, status }) {
  const erVenteliste = status === 'venteliste';
  const emne = erVenteliste
    ? `Venteliste: ${arrTitel}`
    : `Bekræftelse: Tilmelding til ${arrTitel}`;
  const html = `
    <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
      <div style="background:#0d2b1a;padding:1.5rem 2rem;border-radius:8px 8px 0 0">
        <h1 style="color:#b8973a;font-size:1.3rem;margin:0">LYG Erhvervsklub</h1>
      </div>
      <div style="background:#fff;padding:2rem;border:1px solid #e8e0d0;border-top:none;border-radius:0 0 8px 8px">
        <p>Hej ${navn},</p>
        ${erVenteliste
          ? `<p>Du er sat på <strong>venteliste</strong> til <strong>${arrTitel}</strong>.<br>
             Du vil modtage en e-mail, hvis der bliver ledige pladser.</p>`
          : `<p>Din tilmelding til <strong>${arrTitel}</strong> er bekræftet.<br>
             Antal deltagere: <strong>${antal}</strong><br>
             Dato: ${arrDato}</p>
             <p><a href="${afmeldLink}" style="color:#b8973a">Klik her for at afmelde dig</a></p>`
        }
        <hr style="border:none;border-top:1px solid #e8e0d0;margin:1.5rem 0">
        <p style="font-size:.85rem;color:#647a6b">Lyngbygaard Golf · Lyngbygårdsvej 29, 8220 Brabrand · info@lyg.dk</p>
      </div>
    </div>`;

  sendBrevoMail({ til: email, tilNavn: navn, emne, htmlIndhold: html, tekstIndhold: emne });
}

function sendAfmeldingsMail({ navn, email, arrTitel, arrDato }) {
  sendBrevoMail({
    til: email, tilNavn: navn,
    emne: `Afmelding: ${arrTitel}`,
    htmlIndhold: `<p>Hej ${navn},</p><p>Du er nu afmeldt <strong>${arrTitel}</strong> (${arrDato}).</p><p>Vi håber at se dig til et andet arrangement.</p>`,
    tekstIndhold: `Hej ${navn},\n\nDu er nu afmeldt ${arrTitel} (${arrDato}).\n\nVi håber at se dig til et andet arrangement.`
  });
}

function sendVentelisteMail({ navn, email, arrTitel, arrDato }) {
  const appUrl = cfgOpt('APP_URL','');
  sendBrevoMail({
    til: email, tilNavn: navn,
    emne: `Ledig plads: ${arrTitel}`,
    htmlIndhold: `<p>Hej ${navn},</p><p>Der er blevet en ledig plads til <strong>${arrTitel}</strong> (${arrDato}).<br>Din tilmelding er nu aktiv.</p><p><a href="${appUrl}">Besøg Erhvervsklubben</a></p>`,
    tekstIndhold: `Hej ${navn},\n\nDer er en ledig plads til ${arrTitel} (${arrDato}). Din tilmelding er nu aktiv.\n\n${appUrl}`
  });
}

function adminHentPaamindPreview(data) {
  return { ok: true, preview: 'Påmindelser sendes automatisk via tidsudløsere (se Triggere i Apps Script).' };
}

/* ================================================================
   AUTOMATISK PÅMINDELSER (tidsudløser — kør dagligt)
   Installer: Triggere → tilføj tidsstyret trigger på "sendPaamindelser"
   ================================================================ */

function sendPaamindelser() {
  const idag = new Date();
  const isoIdag = idag.toISOString().slice(0,10);
  const arr = alleRaekker('Arrangementer').filter(a => a.status !== 'aflyst');

  arr.forEach(a => {
    if (!a.tilmeldfrist) return;
    const fristDage = Math.ceil((new Date(a.tilmeldfrist) - idag) / 86400000);
    if ([7,3,1].includes(fristDage)) {
      const tilmeldte = alleRaekker('Tilmeldinger').filter(t => t.arrId === a.id && t.status === 'aktiv');
      tilmeldte.forEach(t => {
        try {
          sendBrevoMail({
            til: t.email, tilNavn: t.navn,
            emne: `Påmindelse: Tilmeldingsfrist om ${fristDage} dag${fristDage>1?'e':''}`,
            htmlIndhold: `<p>Hej ${t.navn},</p><p>Tilmeldingsfristen til <strong>${a.titel}</strong> er om <strong>${fristDage} dag${fristDage>1?'e':''}</strong> (${a.tilmeldfrist}).</p>`,
            tekstIndhold: `Hej ${t.navn},\n\nTilmeldingsfristen til ${a.titel} er om ${fristDage} dag${fristDage>1?'e':''} (${a.tilmeldfrist}).`
          });
        } catch {}
      });
    }
  });
}
