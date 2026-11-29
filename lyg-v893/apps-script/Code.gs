/* ================================================================
   LYNGBYGAARD ERHVERVSKLUB — Google Apps Script v8.9
   Backend til PWA på GitHub Pages

   CHANGELOG v8.9:
   · 10 officielle 2027-arrangementer understøttet
   · Påmindelser: 7, 3 og 1 dag FØR tilmeldingsfrist + 1 dag før arr.
   · Web Push via Cloudflare Worker (Bearer-auth, batch-endpoint)
   · adminLogin via Google OAuth credential-validering
   · adminHentPaamindPreview — preview af kommende udsendelser
   · adminHentEmailHistorik — log over sendte beskeder
   · Dobbelttilmeldingsbeskyttelse med LockService
   · HMAC-SHA256 signerede afmeldingslinks
   · Brevo REST API til e-mail
   · Ingen Supabase-afhængigheder
   · Ingen hardkodede koder i frontend

   GOOGLE SHEETS (14 ark):
   Tilmeldinger, Arrangementer, PushAbonnementer, Nyheder,
   Kommunikationshistorik, Venteliste, Afmeldinger, AdminLog,
   Meddelelser, Paaminderlog, MedlemsVirksomheder, Sponsorer,
   SummerStats, Indstillinger

   SCRIPT PROPERTIES (sæt i Apps Script → Project settings):
   BREVO_API_KEY        — Brevo (Sendinblue) API-nøgle
   BREVO_SENDER_EMAIL   — Afsender e-mail (f.eks. ek@lyg.dk)
   BREVO_SENDER_NAME    — Afsender navn (f.eks. LYG Erhvervsklub)
   PUSH_VAPID_PUBLIC    — VAPID public key (base64url)
   PUSH_WORKER_URL      — CF Worker URL (f.eks. https://lyg-push-worker.sub.workers.dev)
   PUSH_WORKER_SECRET   — Delt hemmelighed (Bearer-token til CF Worker)
   REQUEST_TOKEN        — Offentlig API-adgangskode (fra app.js CONFIG)
   ADMIN_EMAILS         — Kommasepareret liste af admin e-mails
   HMAC_SECRET          — Tilfældig streng til HMAC-signering (openssl rand -hex 32)
   TEST_EMAIL           — E-mail til test-udsendelse
   GOOGLE_CLIENT_ID     — Google OAuth Client ID (til admin-login)
   ================================================================ */

'use strict';

/* ── ADGANGSKONTROL ───────────────────────────────────────────── */
function validerToken(token) {
  const korrekt = PropertiesService.getScriptProperties().getProperty('REQUEST_TOKEN');
  if (!korrekt || token !== korrekt) throw new Error('Ugyldig token');
}

function validerAdminToken(adminToken) {
  if (!adminToken) throw new Error('Ikke logget ind');
  const cache = CacheService.getScriptCache();
  const email = cache.get('admin_' + adminToken);
  if (!email) throw new Error('Admin-session udløbet — log ind igen');
  return email;
}

function erAdminEmail(email) {
  const liste = (PropertiesService.getScriptProperties().getProperty('ADMIN_EMAILS') || '').split(',').map(e => e.trim().toLowerCase());
  return liste.includes(email.toLowerCase());
}

/* ── HTTP HANDLERS ────────────────────────────────────────────── */
function doGet(e) {
  const params = e.parameter || {};
  try {
    validerToken(params.token);
    return ContentService
      .createTextOutput(JSON.stringify(routeGet(params)))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return jsonFejl(err.message);
  }
}

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch {
    return jsonFejl('Ugyldig JSON');
  }
  try {
    validerToken(body.token);
    return ContentService
      .createTextOutput(JSON.stringify(routePost(body)))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(err) {
    return jsonFejl(err.message);
  }
}

function jsonFejl(msg) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: false, fejl: msg }))
    .setMimeType(ContentService.MimeType.JSON);
}

/* ── ROUTER GET ───────────────────────────────────────────────── */
function routeGet(p) {
  switch(p.action) {
    case 'getVapidPublicKey':       return getVapidPublicKey();
    case 'getMineArr':              return getMineArr(p.email);
    case 'getArr':                  return getArr();
    default:                        return { ok:false, fejl:'Ukendt GET action: '+p.action };
  }
}

/* ── ROUTER POST ──────────────────────────────────────────────── */
function routePost(b) {
  switch(b.action) {
    /* Brugerfunktioner */
    case 'tilmeld':                      return tilmeld(b);
    case 'afmeld':                       return afmeld(b);
    case 'registrerPushSubscription':    return registrerPushSubscription(b);
    case 'afmeldPushSubscription':       return afmeldPushSubscription(b);
    case 'kontaktHenvendelse':           return kontaktHenvendelse(b);

    /* Admin */
    case 'adminLogin':                   return adminLogin(b);
    case 'adminHentAlt':                 return adminHentAlt(b);
    case 'adminHentArr':                 return adminHentArr(b);
    case 'adminHentPushAbonnenter':      return adminHentPushAbonnenter(b);
    case 'adminHentPaamindPreview':      return adminHentPaamindPreview(b);
    case 'adminHentEmailHistorik':       return adminHentEmailHistorik(b);
    case 'adminSendManuelBesked':        return adminSendManuelBesked(b);
    case 'adminSendTestBesked':          return adminSendTestBesked(b);
    case 'adminOpretNyhed':             return adminOpretNyhed(b);
    case 'adminSletNyhed':              return adminSletNyhed(b);

    default: return { ok:false, fejl:'Ukendt POST action: '+b.action };
  }
}

/* ================================================================
   SHEETS
   ================================================================ */
function getSheet(navn) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(navn);
  if (!sh) {
    sh = ss.insertSheet(navn);
    // Tilføj header-rækker
    const headers = {
      'Tilmeldinger':          ['ID','ArrangementID','Navn','Email','Virksomhed','Telefon','Kommentar','Status','TilmeldtDato','BekræftelsesSendt'],
      'Arrangementer':         ['ID','Dato','Tid','Titel','Sted','Type','Beskrivelse','Maks','Frist','Pris','Aaben','Status','Billede'],
      'PushAbonnementer':      ['Email','Subscription','Dato','Status','Endpoint'],
      'Nyheder':               ['Dato','Titel','Tekst','Link'],
      'Kommunikationshistorik':['Dato','Emne','Maalgruppe','Kanal','Modtagere','EmailSendt','PushSendt','Afsender'],
      'Venteliste':            ['ID','ArrangementID','Navn','Email','Virksomhed','VentelisteDato'],
      'Afmeldinger':           ['TilmeldingID','ArrangementID','Email','AfmeldtDato'],
      'AdminLog':              ['Dato','AdminEmail','Action','Detaljer'],
      'Meddelelser':           ['Dato','Emne','Indhold','Modtager'],
      'Paaminderlog':          ['Dato','ArrangementID','ArrangementTitel','Type','Modtagere'],
      'MedlemsVirksomheder':  ['Virksomhed','Kontakt','Email','Telefon','Dato'],
      'Sponsorer':             ['Niveau','Virksomhed','Kontakt','Email','StartDato','SlutDato','Status'],
      'SummerStats':           ['Noegle','Vaerdi','Dato'],
      'Indstillinger':         ['Noegle','Vaerdi']
    };
    if (headers[navn]) sh.appendRow(headers[navn]);
  }
  return sh;
}

function getArrangementer() {
  const sh = getSheet('Arrangementer');
  const rows = sh.getDataRange().getValues();
  if (rows.length <= 1) return [];
  const header = rows[0];
  return rows.slice(1).map(r => {
    const o = {};
    header.forEach((h,i) => o[h.toLowerCase()] = r[i]);
    return {
      id:     o['id']||'',
      dato:   o['dato'] ? Utilities.formatDate(new Date(o['dato']), 'Europe/Copenhagen', 'yyyy-MM-dd') : '',
      tid:    o['tid']||'',
      titel:  o['titel']||'',
      sted:   o['sted']||'',
      type:   o['type']||'',
      besk:   o['beskrivelse']||'',
      maks:   parseInt(o['maks']||0),
      frist:  o['frist'] ? Utilities.formatDate(new Date(o['frist']), 'Europe/Copenhagen', 'yyyy-MM-dd') : '',
      pris:   o['pris']||'',
      aaben:  o['aaben'] !== false && o['aaben'] !== 'FALSE' && o['aaben'] !== '0',
      status: o['status']||'aktiv',
      billede:o['billede']||''
    };
  }).filter(a => a.id && a.titel);
}

/* ================================================================
   TILMELDING
   ================================================================ */
function tilmeld(b) {
  const { arrId, arrTitel, navn, email, virk, tlf, komm } = b;
  if (!arrId || !navn || !email || !virk) return { ok:false, fejl:'Manglende felter' };

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch {
    return { ok:false, fejl:'Serveren er optaget — prøv igen om et øjeblik' };
  }

  try {
    const sh = getSheet('Tilmeldinger');
    const data = sh.getDataRange().getValues();

    // Dobbelttilmeldingscheck
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === arrId && data[i][3] === email && data[i][7] !== 'afmeldt') {
        return { ok:false, fejl:'Du er allerede tilmeldt dette arrangement.' };
      }
    }

    // Kapacitetscheck
    const arr = getArrangementerById(arrId);
    if (arr && arr.maks > 0) {
      const aktive = data.slice(1).filter(r => r[1]===arrId && r[7]==='aktiv').length;
      if (aktive >= arr.maks) {
        // Sæt på venteliste
        const vlSh = getSheet('Venteliste');
        const vlId = 'VL-' + Utilities.getUuid().slice(0,8).toUpperCase();
        vlSh.appendRow([vlId, arrId, navn, email, virk, new Date()]);
        sendBekraefte_Venteliste(email, navn, arr?.titel||arrTitel, arr?.dato||'');
        return { ok:true, venteliste:true, besked:'Arrangementet er fuldt. Du er sat på venteliste. Bekræftelse sendt til '+email };
      }
    }

    // Registrér tilmelding
    const tilmId = 'T-' + Utilities.getUuid().slice(0,8).toUpperCase();
    sh.appendRow([tilmId, arrId, navn, email, virk, tlf||'', komm||'', 'aktiv', new Date(), false]);

    // Send bekræftelse
    sendBekraefte(email, navn, arr?.titel||arrTitel, arr?.dato||'', arr?.sted||'', tilmId);
    return { ok:true, tilmId, besked:'Tilmelding bekræftet for '+email };
  } finally {
    lock.releaseLock();
  }
}

function getArrangementerById(id) {
  return getArrangementer().find(a => a.id === id) || null;
}

/* ================================================================
   AFMELDING
   ================================================================ */
function afmeld(b) {
  const { arrId, email } = b;
  if (!arrId || !email) return { ok:false, fejl:'Manglende felter' };

  const sh = getSheet('Tilmeldinger');
  const data = sh.getDataRange().getValues();
  let fundet = false;

  for (let i = 1; i < data.length; i++) {
    if (data[i][1] === arrId && data[i][3] === email && data[i][7] === 'aktiv') {
      sh.getRange(i+1, 8).setValue('afmeldt');
      fundet = true;

      // Log
      getSheet('Afmeldinger').appendRow([data[i][0], arrId, email, new Date()]);

      // Send bekræftelse
      const arr = getArrangementerById(arrId);
      sendAfmeldtBekraefte(email, data[i][2], arr?.titel||arrId, arr?.dato||'');

      // Flyt fra venteliste
      aktiverFraVenteliste(arrId);
      break;
    }
  }

  if (!fundet) return { ok:false, fejl:'Tilmelding ikke fundet' };
  return { ok:true, besked:'Afmeldt. Bekræftelse sendt til '+email };
}

function aktiverFraVenteliste(arrId) {
  const vlSh = getSheet('Venteliste');
  const data = vlSh.getDataRange().getValues();
  if (data.length <= 1) return;

  // Find første på venteliste for dette arrangement
  for (let i = 1; i < data.length; i++) {
    if (data[i][1] === arrId) {
      const navn  = data[i][2];
      const email = data[i][3];
      const virk  = data[i][4];
      // Tilmeld fra venteliste
      const tilmSh = getSheet('Tilmeldinger');
      const tilmId = 'T-VL-' + Utilities.getUuid().slice(0,8).toUpperCase();
      tilmSh.appendRow([tilmId, arrId, navn, email, virk, '', 'Fra venteliste', 'aktiv', new Date(), false]);
      vlSh.deleteRow(i+1);

      const arr = getArrangementerById(arrId);
      sendVentelisteAktiveret(email, navn, arr?.titel||arrId, arr?.dato||'');
      break;
    }
  }
}

/* ================================================================
   PUSH-ABONNEMENTER
   ================================================================ */
function getVapidPublicKey() {
  const key = PropertiesService.getScriptProperties().getProperty('PUSH_VAPID_PUBLIC');
  if (!key) return { ok:false, fejl:'VAPID public key ikke konfigureret' };
  return { ok:true, vapidPublicKey: key };
}

function registrerPushSubscription(b) {
  const { email, subscription } = b;
  if (!email || !subscription) return { ok:false, fejl:'Manglende felter' };
  const sh = getSheet('PushAbonnementer');
  const data = sh.getDataRange().getValues();
  const endpoint = subscription.endpoint || '';

  // Opdatér eksisterende eller opret ny
  let fundet = false;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      sh.getRange(i+1, 1, 1, 5).setValues([[email, JSON.stringify(subscription), new Date(), 'aktiv', endpoint]]);
      fundet = true; break;
    }
  }
  if (!fundet) sh.appendRow([email, JSON.stringify(subscription), new Date(), 'aktiv', endpoint]);
  return { ok:true };
}

function afmeldPushSubscription(b) {
  const { email } = b;
  if (!email) return { ok:false, fejl:'Manglende email' };
  const sh = getSheet('PushAbonnementer');
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email) {
      sh.getRange(i+1, 4).setValue('afmeldt');
      return { ok:true };
    }
  }
  return { ok:false, fejl:'Abonnement ikke fundet' };
}

function hentAktivePushAbonnementer() {
  const sh = getSheet('PushAbonnementer');
  const data = sh.getDataRange().getValues();
  if (data.length <= 1) return [];
  return data.slice(1)
    .filter(r => r[3] === 'aktiv' && r[1])
    .map(r => ({ email:r[0], subscription: JSON.parse(r[1]), dato: r[2], endpoint: r[4] }));
}

/* ================================================================
   WEB PUSH — CLOUDFLARE WORKER
   ================================================================ */
function sendPushViaCfWorker(subscription, titel, body, url) {
  const workerUrl    = PropertiesService.getScriptProperties().getProperty('PUSH_WORKER_URL');
  const workerSecret = PropertiesService.getScriptProperties().getProperty('PUSH_WORKER_SECRET');
  if (!workerUrl || !workerSecret) return { ok:false, fejl:'CF Worker ikke konfigureret' };

  try {
    const payload = { subscription, titel, body, url: url||'' };
    const resp = UrlFetchApp.fetch(workerUrl + '/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + workerSecret
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const kode = resp.getResponseCode();
    if (kode === 200 || kode === 201) return { ok:true };
    const r = JSON.parse(resp.getContentText());
    // HTTP 410/404 = udløbet subscription
    if (kode === 410 || kode === 404 || r.expired) {
      return { ok:false, expired:true };
    }
    return { ok:false, fejl:'Worker svarede: '+kode };
  } catch(e) {
    return { ok:false, fejl:e.message };
  }
}

function sendBatchPushViaCfWorker(abonnementer, titel, body, url) {
  const workerUrl    = PropertiesService.getScriptProperties().getProperty('PUSH_WORKER_URL');
  const workerSecret = PropertiesService.getScriptProperties().getProperty('PUSH_WORKER_SECRET');
  if (!workerUrl || !workerSecret) return { ok:false, sendt:0, fejl:'CF Worker ikke konfigureret' };

  try {
    const payload = {
      subscriptions: abonnementer.map(a => a.subscription),
      titel, body, url: url||''
    };
    const resp = UrlFetchApp.fetch(workerUrl + '/send-batch', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + workerSecret
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const kode = resp.getResponseCode();
    if (kode === 200) {
      const r = JSON.parse(resp.getContentText());
      // Ryd op i udløbne subscriptions
      if (r.expired?.length) {
        rensUdloebneSubscriptions(r.expired);
      }
      return { ok:true, sendt: r.sent||0 };
    }
    return { ok:false, sendt:0, fejl:'Worker batch svarede: '+kode };
  } catch(e) {
    return { ok:false, sendt:0, fejl:e.message };
  }
}

function rensUdloebneSubscriptions(expiredEndpoints) {
  if (!expiredEndpoints?.length) return;
  const sh = getSheet('PushAbonnementer');
  const data = sh.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][4] && expiredEndpoints.includes(data[i][4])) {
      sh.getRange(i+1, 4).setValue('udloebet');
    }
  }
}

/* ================================================================
   E-MAIL VIA BREVO REST API
   ================================================================ */
function sendBrevoEmail(til, navn, emne, htmlIndhold) {
  const props      = PropertiesService.getScriptProperties();
  const apiKey     = props.getProperty('BREVO_API_KEY');
  const afsEmail   = props.getProperty('BREVO_SENDER_EMAIL') || 'ek@lyg.dk';
  const afsNavn    = props.getProperty('BREVO_SENDER_NAME')  || 'LYG Erhvervsklub';

  if (!apiKey) {
    console.warn('[Brevo] API-nøgle ikke konfigureret');
    return { ok:false, fejl:'Brevo API-nøgle mangler' };
  }

  const payload = {
    sender:  { name: afsNavn, email: afsEmail },
    to:      [{ email: til, name: navn||til }],
    subject: emne,
    htmlContent: htmlIndhold
  };

  try {
    const resp = UrlFetchApp.fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
    const kode = resp.getResponseCode();
    if (kode === 201) return { ok:true };
    const r = JSON.parse(resp.getContentText());
    return { ok:false, fejl:r.message||('Brevo svarede '+kode) };
  } catch(e) {
    return { ok:false, fejl:e.message };
  }
}

/* ── E-mail skabeloner ───────────────────────────────────────── */
function emailSkabelon(indhold) {
  return `<!DOCTYPE html>
<html lang="da"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',system-ui,sans-serif;background:#f7f4ee;margin:0;padding:20px;}
  .wrap{max-width:580px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 16px rgba(13,43,26,.1);}
  .hd{background:#0d2b1a;padding:28px 32px;text-align:center;}
  .hd h1{color:#b8973a;font-size:1.2rem;font-weight:800;margin:8px 0 4px;letter-spacing:.08em;}
  .hd p{color:rgba(245,240,230,.7);font-size:.8rem;margin:0;}
  .body{padding:28px 32px;}
  h2{color:#0d2b1a;font-size:1.1rem;font-weight:800;margin-bottom:12px;}
  p{color:#3d5245;line-height:1.65;font-size:.92rem;margin-bottom:12px;}
  .info-boks{background:#f5f0e6;border-left:4px solid #b8973a;border-radius:0 8px 8px 0;padding:14px 18px;margin:16px 0;}
  .info-boks strong{display:block;color:#0d2b1a;font-size:.85rem;font-weight:700;margin-bottom:4px;}
  .info-boks span{color:#3d5245;font-size:.85rem;}
  .knap{display:inline-block;background:#b8973a;color:#0d2b1a;font-weight:800;font-size:.9rem;padding:12px 24px;border-radius:6px;text-decoration:none;margin-top:4px;}
  .ft{padding:20px 32px;background:#f7f4ee;text-align:center;font-size:.75rem;color:#647a6b;border-top:1px solid #d8d0c0;}
</style></head><body>
<div class="wrap">
  <div class="hd">
    <h1>LYNGBYGAARD ERHVERVSKLUB</h1>
    <p>Golf · Netværk · Erhverv</p>
  </div>
  <div class="body">${indhold}</div>
  <div class="ft">
    Lyngbygaard Golf · Lyngbygårdsvej 29 · 8220 Brabrand<br>
    <a href="mailto:info@lyg.dk" style="color:#0d2b1a">info@lyg.dk</a> ·
    <a href="https://lyg.dk" style="color:#0d2b1a">lyg.dk</a>
  </div>
</div></body></html>`;
}

function sendBekraefte(email, navn, arrTitel, dato, sted, tilmId) {
  const props   = PropertiesService.getScriptProperties();
  const hmacSec = props.getProperty('HMAC_SECRET') || 'default-secret';
  const appUrl  = 'https://lyngbygaard.github.io/erhvervsklub/';
  const afmeldTok = Utilities.computeHmacSha256Signature(tilmId + email, hmacSec)
                              .map(b => ('0'+(b<0?b+256:b).toString(16)).slice(-2)).join('');

  const afmeldUrl = `${appUrl}?afmeld=${encodeURIComponent(tilmId)}&email=${encodeURIComponent(email)}&sig=${afmeldTok}`;
  const datoStr   = dato ? new Date(dato+'T12:00:00').toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long',year:'numeric'}) : '';

  const html = emailSkabelon(`
    <h2>Tilmelding bekræftet ✓</h2>
    <p>Hej ${escEmail(navn)},</p>
    <p>Din tilmelding til <strong>${escEmail(arrTitel)}</strong> er modtaget og bekræftet.</p>
    ${dato||sted ? `
    <div class="info-boks">
      ${dato  ? `<strong>📅 ${datoStr}</strong>` : ''}
      ${sted  ? `<span>📍 ${escEmail(sted)}</span>` : ''}
    </div>` : ''}
    <p>Du vil modtage en påmindelse dagen inden arrangementet.</p>
    <p>Vil du afmelde din plads, klik her:<br>
    <a href="${afmeldUrl}" class="knap" style="margin-top:12px;display:inline-block">Afmeld min plads</a></p>
    <p style="margin-top:16px;font-size:.82rem;color:#647a6b">Vi glæder os til at se dig!</p>
  `);
  sendBrevoEmail(email, navn, 'Tilmelding bekræftet — ' + arrTitel, html);
}

function sendBekraefte_Venteliste(email, navn, arrTitel, dato) {
  const html = emailSkabelon(`
    <h2>Venteliste — plads ikke garanteret</h2>
    <p>Hej ${escEmail(navn)},</p>
    <p>Du er sat på venteliste til <strong>${escEmail(arrTitel)}</strong>. Arrangementet er i øjeblikket fuldt booket.</p>
    <p>Du vil modtage en bekræftelse, hvis der frigives en plads.</p>
  `);
  sendBrevoEmail(email, navn, 'Venteliste — ' + arrTitel, html);
}

function sendVentelisteAktiveret(email, navn, arrTitel, dato) {
  const html = emailSkabelon(`
    <h2>Du har fået en plads! 🎉</h2>
    <p>Hej ${escEmail(navn)},</p>
    <p>En plads er frigivet til <strong>${escEmail(arrTitel)}</strong>, og du er nu tilmeldt.</p>
    <p>Velkommen med!</p>
  `);
  sendBrevoEmail(email, navn, 'Plads frigivet — ' + arrTitel, html);
}

function sendAfmeldtBekraefte(email, navn, arrTitel, dato) {
  const html = emailSkabelon(`
    <h2>Afmelding bekræftet</h2>
    <p>Hej ${escEmail(navn)},</p>
    <p>Din afmelding fra <strong>${escEmail(arrTitel)}</strong> er registreret.</p>
    <p>Vil du tilmelde dig igen, kan du gøre det via EK-appen.</p>
  `);
  sendBrevoEmail(email, navn, 'Afmelding bekræftet — ' + arrTitel, html);
}

function sendPaamindelseEmail(email, navn, arrTitel, dato, sted, type) {
  const datoStr = dato ? new Date(dato+'T12:00:00').toLocaleDateString('da-DK',{weekday:'long',day:'numeric',month:'long'}) : '';
  const typeTekster = {
    '7_dage': 'Husk: Tilmeldingsfrist om 7 dage',
    '3_dage': 'Husk: Tilmeldingsfrist om 3 dage',
    '1_dag_frist': 'Sidste frist: Tilmeld dig i dag!',
    '1_dag_arr': 'Påmindelse: Arrangement i morgen'
  };
  const emne = (typeTekster[type]||'Påmindelse') + ' — ' + arrTitel;
  const html = emailSkabelon(`
    <h2>${escEmail(typeTekster[type]||'Påmindelse')}</h2>
    <p>Hej ${escEmail(navn)},</p>
    <div class="info-boks">
      <strong>${escEmail(arrTitel)}</strong>
      ${datoStr ? `<span>📅 ${datoStr}</span><br>` : ''}
      ${sted ? `<span>📍 ${escEmail(sted)}</span>` : ''}
    </div>
    <p>Husk at tilmelde dig via EK-appen.</p>
    <a href="https://lyngbygaard.github.io/erhvervsklub/" class="knap">Åbn EK-appen</a>
  `);
  sendBrevoEmail(email, navn, emne, html);
}

function escEmail(s) {
  if (!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

/* ================================================================
   AUTOMATISKE PÅMINDELSER
   Køres via daglig trigger: Triggers → sendDagligePaamindelser → 08:00-09:00
   ================================================================ */
function sendDagligePaamindelser() {
  const idag = new Date();
  idag.setHours(0,0,0,0);
  const arr = getArrangementer().filter(a => a.status === 'aktiv');

  arr.forEach(a => {
    if (!a.dato) return;

    // Dage til frist — KUN hvis der er en REEL frist (ikke null/undefined)
    // Påmindelser sendes aldrig baseret på opfundne frister.
    if (a.frist && typeof a.frist === 'string' && a.frist.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const fristDato = new Date(a.frist+'T23:59:59');
      const dageHidtilFrist = Math.ceil((fristDato - idag) / 86400000);

      if ([7, 3, 1].includes(dageHidtilFrist)) {
        const type = dageHidtilFrist===7?'7_dage':dageHidtilFrist===3?'3_dage':'1_dag_frist';
        sendPaamindelseForArr(a, type, dageHidtilFrist + ' dage til frist');
      }
    }
    // Hvis frist er null/undefined: ingen frist-påmindelser — vi kender ikke fristen

    // 1 dag før arrangement (kun til TILMELDTE)
    if (a.dato.match(/^\d{4}-\d{2}-\d{2}$/)) {
      const arrDato = new Date(a.dato+'T00:00:00');
      const dageTilArr = Math.ceil((arrDato - idag) / 86400000);
      if (dageTilArr === 1) {
        sendPaamindelseTilTilmeldte(a);
      }
    }
  });
}

function sendPaamindelseForArr(arr, type, logTekst) {
  // Check om allerede sendt i dag
  const logSh = getSheet('Paaminderlog');
  const logData = logSh.getDataRange().getValues();
  const datoStr = Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'yyyy-MM-dd');
  const alleredeSendt = logData.slice(1).some(r =>
    r[1]===arr.id && r[3]===type &&
    Utilities.formatDate(new Date(r[0]), 'Europe/Copenhagen', 'yyyy-MM-dd') === datoStr
  );
  if (alleredeSendt) return;

  // Hent emails på allerede TILMELDTE til dette arrangement
  const tilmSh = getSheet('Tilmeldinger');
  const tilmData = tilmSh.getDataRange().getValues();
  const alleredeTilmeldte = new Set(
    tilmData.slice(1)
      .filter(r => r[1] === arr.id && r[7] === 'aktiv')
      .map(r => (r[3]||'').toLowerCase().trim())
  );

  // Hent push-abonnenter — kun dem der IKKE allerede er tilmeldt
  const alleAbonnementer = hentAktivePushAbonnementer();
  const abonnementer = alleAbonnementer.filter(a =>
    !alleredeTilmeldte.has((a.email||'').toLowerCase().trim())
  );

  // Send push kun til ikke-tilmeldte
  let pushSendt = 0;
  if (abonnementer.length > 0) {
    const r = sendBatchPushViaCfWorker(
      abonnementer,
      type==='1_dag_frist'?'Tilmeld dig i dag!':'Påmindelse — ' + arr.titel,
      type==='7_dage'?`Tilmeldingsfrist om 7 dage: ${arr.titel}`
      :type==='3_dage'?`Tilmeldingsfrist om 3 dage: ${arr.titel}`
      :`Sidste frist i dag: ${arr.titel}`,
      'https://lyngbygaard.github.io/erhvervsklub/'
    );
    pushSendt = r.sendt||0;
  }

  // Log: inkl. antal sprunget over (allerede tilmeldte)
  const sprungetOver = alleAbonnementer.length - abonnementer.length;
  logSh.appendRow([new Date(), arr.id, arr.titel, type, pushSendt,
    sprungetOver > 0 ? sprungetOver + ' allerede tilmeldte sprunget over' : '']);
}

function sendPaamindelseTilTilmeldte(arr) {
  const tilmSh = getSheet('Tilmeldinger');
  const tilmData = tilmSh.getDataRange().getValues();
  const tilmeldte = tilmData.slice(1).filter(r => r[1]===arr.id && r[7]==='aktiv');

  const logSh = getSheet('Paaminderlog');
  const datoStr = Utilities.formatDate(new Date(), 'Europe/Copenhagen', 'yyyy-MM-dd');
  const logData = logSh.getDataRange().getValues();
  const alleredeSendt = logData.slice(1).some(r =>
    r[1]===arr.id && r[3]==='1_dag_arr' &&
    Utilities.formatDate(new Date(r[0]), 'Europe/Copenhagen', 'yyyy-MM-dd') === datoStr
  );
  if (alleredeSendt) return;

  let emailSendt = 0;
  let pushSendt  = 0;
  const abonnenter = hentAktivePushAbonnementer();
  const abonnentEmails = abonnenter.map(a => a.email);

  tilmeldte.forEach(r => {
    const email = r[3];
    const navn  = r[2];
    // E-mail
    sendPaamindelseEmail(email, navn, arr.titel, arr.dato, arr.sted, '1_dag_arr');
    emailSendt++;
    // Push
    const sub = abonnenter.find(a => a.email === email);
    if (sub) {
      sendPushViaCfWorker(sub.subscription, 'Arrangement i morgen!', arr.titel + ' · ' + (arr.sted||''), 'https://lyngbygaard.github.io/erhvervsklub/');
      pushSendt++;
    }
  });

  logSh.appendRow([new Date(), arr.id, arr.titel, '1_dag_arr', emailSendt, pushSendt]);
}

/* ================================================================
   ADMIN-FUNKTIONER
   ================================================================ */

/* Admin login via Google credential */
function adminLogin(b) {
  const { googleCredential } = b;
  if (!googleCredential) return { ok:false, fejl:'Mangler Google credential' };

  try {
    // Verifikér Google JWT via tokeninfo-endpoint
    const resp = UrlFetchApp.fetch(
      'https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(googleCredential),
      { muteHttpExceptions:true }
    );
    if (resp.getResponseCode() !== 200) return { ok:false, fejl:'Google login mislykkedes' };
    const info = JSON.parse(resp.getContentText());

    const email = info.email;
    if (!email) return { ok:false, fejl:'Ingen email i Google-token' };
    if (!erAdminEmail(email)) return { ok:false, fejl:'Adgang nægtet for ' + email + '. Kontakt Lyngbygaard Golf.' };

    // Generér admin-session-token
    const token = Utilities.getUuid().replace(/-/g,'');
    const cache = CacheService.getScriptCache();
    cache.put('admin_' + token, email, 3600 * 8); // 8 timer

    // Log
    getSheet('AdminLog').appendRow([new Date(), email, 'login', 'Google OAuth']);

    return { ok:true, adminToken:token, email, navn:info.name||email };
  } catch(e) {
    return { ok:false, fejl:e.message };
  }
}

function adminHentAlt(b) {
  const adminEmail = validerAdminToken(b.adminToken);
  const arr     = getArrangementer();
  const nyheder = hentNyheder();
  return { ok:true, arr, nyheder };
}

function adminHentArr(b) {
  validerAdminToken(b.adminToken);
  return { ok:true, arr: getArrangementer() };
}

function adminHentPushAbonnenter(b) {
  validerAdminToken(b.adminToken);
  const abb = hentAktivePushAbonnementer().map(a => ({
    email: a.email,
    dato: a.dato ? Utilities.formatDate(new Date(a.dato), 'Europe/Copenhagen', 'dd.MM.yyyy') : '',
    status: 'aktiv'
  }));
  return { ok:true, abonnenter: abb };
}

function adminHentPaamindPreview(b) {
  validerAdminToken(b.adminToken);
  const idag = new Date();
  idag.setHours(0,0,0,0);
  const slut = new Date(idag.getTime() + 30 * 86400000);
  const arr  = getArrangementer().filter(a => a.status==='aktiv');
  const preview = [];

  arr.forEach(a => {
    if (a.frist) {
      const frist = new Date(a.frist+'T23:59:59');
      [7,3,1].forEach(dage => {
        const udsDato = new Date(frist.getTime() - dage*86400000);
        if (udsDato >= idag && udsDato <= slut) {
          preview.push({
            udsendelsesDato: Utilities.formatDate(udsDato,'Europe/Copenhagen','dd.MM.yyyy'),
            arrTitel: a.titel,
            type: dage===7?'7 dage før frist':dage===3?'3 dage før frist':'1 dag før frist'
          });
        }
      });
    }
    if (a.dato) {
      const arrDatoMinus1 = new Date(a.dato+'T00:00:00');
      arrDatoMinus1.setDate(arrDatoMinus1.getDate()-1);
      if (arrDatoMinus1 >= idag && arrDatoMinus1 <= slut) {
        preview.push({
          udsendelsesDato: Utilities.formatDate(arrDatoMinus1,'Europe/Copenhagen','dd.MM.yyyy'),
          arrTitel: a.titel,
          type: 'Påmindelse til tilmeldte (1 dag før)'
        });
      }
    }
  });
  preview.sort((a,b) => a.udsendelsesDato.localeCompare(b.udsendelsesDato));
  return { ok:true, preview };
}

function adminHentEmailHistorik(b) {
  validerAdminToken(b.adminToken);
  const sh = getSheet('Kommunikationshistorik');
  const data = sh.getDataRange().getValues();
  if (data.length <= 1) return { ok:true, historik:[] };
  const historik = data.slice(1).reverse().slice(0,50).map(r => ({
    dato:       r[0] ? Utilities.formatDate(new Date(r[0]),'Europe/Copenhagen','dd.MM.yyyy HH:mm') : '',
    emne:       r[1]||'',
    maalgruppe: r[2]||'',
    kanal:      r[4]||'email',
    modtagere:  r[3]||0
  }));
  return { ok:true, historik };
}

function adminSendManuelBesked(b) {
  const adminEmail = validerAdminToken(b.adminToken);
  const { maalgruppe, emne, indhold, kanal } = b;
  if (!emne || !indhold) return { ok:false, fejl:'Manglende emne eller indhold' };

  // Dobbeltsend-beskyttelse: check om sendt inden for 5 minutter
  const cache = CacheService.getScriptCache();
  const lockKey = 'send_' + Utilities.computeHmacSha256Signature(emne+indhold, 'lock')
                               .map(b2 => ('0'+(b2<0?b2+256:b2).toString(16)).slice(-2)).join('').slice(0,16);
  if (cache.get(lockKey)) return { ok:false, fejl:'Identisk besked allerede sendt for nylig (5 min. ventetid)' };
  cache.put(lockKey, '1', 300);

  let emailSendt = 0, pushSendt = 0;
  const abonnementer = hentAktivePushAbonnementer();

  // Push
  if ((kanal==='push'||kanal==='begge') && abonnementer.length > 0) {
    const r = sendBatchPushViaCfWorker(abonnementer, emne, indhold.substring(0,120), 'https://lyngbygaard.github.io/erhvervsklub/');
    pushSendt = r.sendt||0;
  }

  // E-mail til push-abonnenter (repræsenterer kendte brugere)
  if (kanal==='email'||kanal==='begge') {
    abonnementer.forEach(a => {
      const html = emailSkabelon(`<h2>${escEmail(emne)}</h2><p>${escEmail(indhold).replace(/\n/g,'<br>')}</p>`);
      const r = sendBrevoEmail(a.email, '', emne, html);
      if (r.ok) emailSendt++;
    });
  }

  // Log
  getSheet('Kommunikationshistorik').appendRow([new Date(), emne, maalgruppe||'alle_medl', abonnementer.length, kanal, emailSendt, pushSendt, adminEmail]);
  getSheet('AdminLog').appendRow([new Date(), adminEmail, 'send_manuel', emne]);

  return { ok:true, modtagere:abonnementer.length, emailSendt, pushSendt };
}

function adminSendTestBesked(b) {
  const adminEmail = validerAdminToken(b.adminToken);
  const { emne, indhold, kanal } = b;
  const testEmail = PropertiesService.getScriptProperties().getProperty('TEST_EMAIL');
  if (!testEmail) return { ok:false, fejl:'TEST_EMAIL ikke sat i Script Properties' };

  // E-mail test
  if (kanal==='email'||kanal==='begge') {
    const html = emailSkabelon(`
      <h2>TESTBESKED ⚠️</h2>
      <h3>${escEmail(emne||'Testbesked')}</h3>
      <p>${escEmail(indhold||'Test v8.9').replace(/\n/g,'<br>')}</p>
      <p style="margin-top:16px;font-size:.8rem;color:#647a6b">Dette er en testbesked. Sendt til: ${escEmail(testEmail)}</p>
    `);
    sendBrevoEmail(testEmail, 'Test Admin', '[TEST] ' + (emne||'Testbesked'), html);
  }

  // Push test (til første abonnent eller alle)
  let pushSendt = 0;
  if (kanal==='push'||kanal==='begge') {
    const abb = hentAktivePushAbonnementer();
    if (abb.length > 0) {
      const r = sendPushViaCfWorker(abb[0].subscription, '[TEST] ' + (emne||'Push test'), indhold||'Test push v8.9', '');
      if (r.ok) pushSendt = 1;
    }
  }

  return { ok:true, testEmail, pushSendt };
}

function adminOpretNyhed(b) {
  validerAdminToken(b.adminToken);
  const { titel, tekst, link } = b;
  if (!titel || !tekst) return { ok:false, fejl:'Manglende titel eller tekst' };
  getSheet('Nyheder').insertRowBefore(2);
  getSheet('Nyheder').getRange(2,1,1,4).setValues([[new Date(), titel, tekst, link||'']]);
  return { ok:true };
}

function adminSletNyhed(b) {
  validerAdminToken(b.adminToken);
  const { idx } = b;
  const sh   = getSheet('Nyheder');
  const data = sh.getDataRange().getValues();
  const row  = parseInt(idx) + 2; // +1 for header, +1 for 0-index
  if (row >= 2 && row <= data.length) sh.deleteRow(row);
  return { ok:true };
}

/* ================================================================
   NYHEDER
   ================================================================ */
function hentNyheder() {
  const sh = getSheet('Nyheder');
  const data = sh.getDataRange().getValues();
  if (data.length <= 1) return [];
  return data.slice(1).map(r => ({
    dato:  r[0] ? Utilities.formatDate(new Date(r[0]),'Europe/Copenhagen','yyyy-MM-dd') : '',
    titel: r[1]||'',
    tekst: r[2]||'',
    link:  r[3]||''
  })).filter(n => n.titel);
}

/* ================================================================
   DIVERSE API-KALD
   ================================================================ */
function getMineArr(email) {
  if (!email) return { ok:false, fejl:'Manglende email' };
  const sh = getSheet('Tilmeldinger');
  const data = sh.getDataRange().getValues();
  const mine = data.slice(1)
    .filter(r => r[3]===email && r[7]==='aktiv')
    .map(r => ({
      arrId:  r[1],
      titel:  '',
      status: r[7],
      dato:   r[8] ? Utilities.formatDate(new Date(r[8]),'Europe/Copenhagen','yyyy-MM-dd') : ''
    }));
  return { ok:true, arr:mine };
}

function getArr() {
  return { ok:true, arr: getArrangementer() };
}

function kontaktHenvendelse(b) {
  const { navn, email, virk, besked } = b;
  if (!navn || !email || !besked) return { ok:false, fejl:'Manglende felter' };
  const html = emailSkabelon(`
    <h2>Ny kontakthenvendelse</h2>
    <div class="info-boks">
      <strong>${escEmail(navn)}</strong>
      <span>${escEmail(email)}</span>
      ${virk ? `<span>${escEmail(virk)}</span>` : ''}
    </div>
    <p>${escEmail(besked).replace(/\n/g,'<br>')}</p>
  `);
  const r = sendBrevoEmail(
    PropertiesService.getScriptProperties().getProperty('BREVO_SENDER_EMAIL') || 'ek@lyg.dk',
    'LYG Erhvervsklub',
    'Kontakthenvendelse fra ' + navn,
    html
  );
  return r;
}

/* ================================================================
   SHEET-OPSÆTNING (kør én gang efter installation)
   ================================================================ */
function setupSheets_v89() {
  const arkNavn = [
    'Tilmeldinger','Arrangementer','PushAbonnementer','Nyheder',
    'Kommunikationshistorik','Venteliste','Afmeldinger','AdminLog',
    'Meddelelser','Paaminderlog','MedlemsVirksomheder','Sponsorer',
    'SummerStats','Indstillinger'
  ];
  arkNavn.forEach(navn => getSheet(navn));
  Logger.log('v8.9: ' + arkNavn.length + ' ark klar');

  // Opret trigger til daglige påmindelser
  try {
    ScriptApp.getProjectTriggers().forEach(t => {
      if (t.getHandlerFunction() === 'sendDagligePaamindelser') ScriptApp.deleteTrigger(t);
    });
    ScriptApp.newTrigger('sendDagligePaamindelser')
      .timeBased().everyDays(1).atHour(8).create();
    Logger.log('Daglig trigger oprettet: 08:00');
  } catch(e) {
    Logger.log('Trigger fejl: ' + e.message);
  }
}
