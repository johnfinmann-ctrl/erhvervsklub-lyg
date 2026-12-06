/**
 * LYNGBYGAARD ERHVERVSKLUB — Cloudflare Worker v9.2.0
 * Web Push via VAPID (ES256 / AES-128-GCM)
 *
 * ═══════════════════════════════════════════════════════════
 * OPSÆTNING (én gang):
 *
 * 1. Opret gratis Cloudflare-konto: cloudflare.com
 * 2. Workers & Pages → Create Application → Create Worker
 * 3. Indsæt al kode i denne fil og klik "Save and Deploy"
 * 4. Workers → din worker → Settings → Variables:
 *
 *    VAPID_PRIVATE_KEY   = <generer med kommandoen nedenfor>
 *    VAPID_PUBLIC_KEY    = <tilsvarende public key>
 *    VAPID_SUBJECT       = mailto:info@lyg.dk
 *    PUSH_SECRET         = <vælg en lang tilfældig streng>
 *                          (indsæt samme i Apps Script: PUSH_WORKER_SECRET)
 *
 *    Markér VAPID_PRIVATE_KEY og PUSH_SECRET som "Encrypted"
 *
 * 5. Generer VAPID-nøgler (én af disse metoder):
 *    a) Node.js (kræver web-push pakke):
 *       npx web-push generate-vapid-keys
 *    b) Online (eksempel, brug en sikker generator):
 *       https://vapidkeys.com/
 *
 * 6. Kopiér Worker-URL (f.eks. https://lyg-push.sub.workers.dev)
 *    og indsæt i:
 *    · Apps Script → Script Properties → PUSH_WORKER_URL
 *    · app.js → CONFIG.pushWorkerUrl (valgfrit — kun til bruger-UI)
 *
 * ENDEPUNKTER:
 *   GET  /public-key   → returnerer VAPID public key til frontend
 *   POST /send         → sender push til ét abonnement (fra Apps Script)
 *   POST /send-all     → sender til alle (alternativ, ikke brugt af backend)
 *   OPTIONS *          → CORS preflight
 * ═══════════════════════════════════════════════════════════
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Push-Secret',
};

export default {
  async fetch(request, env) {
    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    // ── GET /public-key ──────────────────────────────────────
    if (request.method === 'GET' && url.pathname === '/public-key') {
      return jsonSvar({ publicKey: env.VAPID_PUBLIC_KEY });
    }

    // ── POST /send ───────────────────────────────────────────
    if (request.method === 'POST' && url.pathname === '/send') {
      // Valider hemmeligt token fra Apps Script
      const secret = request.headers.get('X-Push-Secret');
      if (!env.PUSH_SECRET || secret !== env.PUSH_SECRET) {
        return jsonSvar({ ok: false, fejl: 'Ugyldig adgang' }, 403);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonSvar({ ok: false, fejl: 'Ugyldig JSON' }, 400);
      }

      const { subscription, titel, besked, url: linkUrl } = body;
      if (!subscription?.endpoint) {
        return jsonSvar({ ok: false, fejl: 'Mangler subscription' }, 400);
      }

      try {
        await sendPush(env, subscription, {
          titel:  titel  || 'LYG Erhvervsklub',
          besked: besked || '',
          url:    linkUrl || '',
        });
        return jsonSvar({ ok: true });
      } catch (err) {
        return jsonSvar({ ok: false, fejl: err.message }, 500);
      }
    }

    // ── Ukendt sti ───────────────────────────────────────────
    return jsonSvar({ ok: false, fejl: 'Ikke fundet' }, 404);
  }
};

/* ================================================================
   PUSH PAYLOAD BUILDER & VAPID SIGNER
   ================================================================ */

function jsonSvar(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

/**
 * sendPush — sender ét Web Push-besked med VAPID-signatur
 */
async function sendPush(env, subscription, payload) {
  const { endpoint, keys } = subscription;
  const { p256dh, auth } = keys || {};

  if (!p256dh || !auth) throw new Error('Mangler krypteringsnøgler i subscription');

  // Byg payload JSON
  const payloadJson = JSON.stringify({
    title: payload.titel,
    body:  payload.besked,
    icon:  '/icons/icon-192.png',
    badge: '/icons/icon-96.png',
    data:  { url: payload.url || '/' },
  });

  // Kryptér payload med AES-128-GCM (RFC 8291)
  const krypteretPayload = await krypterPayload(payloadJson, p256dh, auth);

  // Byg VAPID JWT
  const vapidJwt = await bygVapidJwt(endpoint, env.VAPID_SUBJECT, env.VAPID_PRIVATE_KEY, env.VAPID_PUBLIC_KEY);

  // Send til push-tjenesten
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type':    'application/octet-stream',
      'Content-Encoding': 'aes128gcm',
      'Authorization':   `vapid t=${vapidJwt},k=${env.VAPID_PUBLIC_KEY}`,
      'TTL':             '86400',
    },
    body: krypteretPayload,
  });

  if (resp.status === 410 || resp.status === 404) {
    throw new Error('Subscription udløbet (410/404)');
  }
  if (resp.status < 200 || resp.status >= 300) {
    throw new Error('Push-tjenesten svarede: ' + resp.status);
  }
}

/* ================================================================
   VAPID JWT (ES256)
   ================================================================ */

async function bygVapidJwt(endpoint, subject, privateKeyB64, publicKeyB64) {
  const origin = new URL(endpoint).origin;
  const iat = Math.floor(Date.now() / 1000);
  const exp = iat + 12 * 3600;

  const header  = b64url(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
  const payload = b64url(JSON.stringify({ aud: origin, exp, sub: subject || 'mailto:info@lyg.dk' }));
  const toSign  = `${header}.${payload}`;

  const privateKey = await importEcPrivateKey(privateKeyB64);
  const sigBuffer = await crypto.subtle.sign(
    { name: 'ECDSA', hash: { name: 'SHA-256' } },
    privateKey,
    new TextEncoder().encode(toSign)
  );

  return `${toSign}.${arrayToB64url(new Uint8Array(sigBuffer))}`;
}

async function importEcPrivateKey(b64) {
  const raw = b64urlToArray(b64);
  return crypto.subtle.importKey(
    'pkcs8',
    raw,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign']
  );
}

/* ================================================================
   AES-128-GCM KRYPTERING (RFC 8291 / RFC 8188)
   ================================================================ */

async function krypterPayload(plaintext, p256dhB64, authB64) {
  const receiverPublicKey = b64urlToArray(p256dhB64);
  const authSecret        = b64urlToArray(authB64);

  // Generer afsendernøglepar
  const senderKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits']
  );

  const senderPublicKey = new Uint8Array(
    await crypto.subtle.exportKey('raw', senderKeyPair.publicKey)
  );

  // Importér modtagerens public key
  const receiverKey = await crypto.subtle.importKey(
    'raw',
    receiverPublicKey,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    []
  );

  // ECDH shared secret
  const sharedBits = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: 'ECDH', public: receiverKey },
      senderKeyPair.privateKey,
      256
    )
  );

  // Salt
  const salt = crypto.getRandomValues(new Uint8Array(16));

  // HKDF PRK
  const prk = await hkdf(authSecret, sharedBits, buildInfo('auth', new Uint8Array(0), new Uint8Array(0)), 32);

  // CEK og nonce
  const cek   = await hkdf(salt, prk, buildInfo('aesgcm', receiverPublicKey, senderPublicKey), 16);
  const nonce = await hkdf(salt, prk, buildInfo('nonce',  receiverPublicKey, senderPublicKey), 12);

  // Kryptér
  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const plaintextBytes = new TextEncoder().encode(plaintext);
  // Pad til mindst 1 byte
  const padded = new Uint8Array(2 + plaintextBytes.length);
  padded.set([0, 0]); // 2-byte padding-length = 0
  padded.set(plaintextBytes, 2);

  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, padded)
  );

  // Byg aes128gcm record (salt 16B + rs 4B + keyid_len 1B + sender_public 65B + ciphertext)
  const rs = ciphertext.length + 16; // record size
  const header = new Uint8Array(16 + 4 + 1 + senderPublicKey.length);
  header.set(salt, 0);
  new DataView(header.buffer).setUint32(16, rs, false);
  header[20] = senderPublicKey.length;
  header.set(senderPublicKey, 21);

  const result = new Uint8Array(header.length + ciphertext.length);
  result.set(header, 0);
  result.set(ciphertext, header.length);
  return result;
}

function buildInfo(type, receiverKey, senderKey) {
  const enc = new TextEncoder();
  const typeBytes = enc.encode('Content-Encoding: ' + type + '\0');
  const info = new Uint8Array(typeBytes.length + 2 + receiverKey.length + 2 + senderKey.length);
  let off = 0;
  info.set(typeBytes, off); off += typeBytes.length;
  new DataView(info.buffer).setUint16(off, receiverKey.length, false); off += 2;
  info.set(receiverKey, off); off += receiverKey.length;
  new DataView(info.buffer).setUint16(off, senderKey.length, false); off += 2;
  info.set(senderKey, off);
  return info;
}

async function hkdf(salt, ikm, info, length) {
  const saltKey = await crypto.subtle.importKey('raw', salt, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const prk     = new Uint8Array(await crypto.subtle.sign('HMAC', saltKey, ikm));
  const prkKey  = await crypto.subtle.importKey('raw', prk,  { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const infoPlus = new Uint8Array(info.length + 1);
  infoPlus.set(info); infoPlus[info.length] = 0x01;
  const okm = new Uint8Array(await crypto.subtle.sign('HMAC', prkKey, infoPlus));
  return okm.slice(0, length);
}

/* ================================================================
   BASE64URL HJÆLPERE
   ================================================================ */

function b64url(str) {
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function arrayToB64url(arr) {
  let str = '';
  arr.forEach(b => { str += String.fromCharCode(b); });
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function b64urlToArray(b64) {
  const b64std = b64.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64std + '=='.slice(0, (4 - b64std.length % 4) % 4);
  const binary = atob(padded);
  return new Uint8Array([...binary].map(c => c.charCodeAt(0)));
}
