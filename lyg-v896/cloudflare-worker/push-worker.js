/**
 * LYG Erhvervsklub – Web Push Worker v8.9
 * =========================================
 * Cloudflare Worker til Web Push-notifikationer med VAPID/ES256 signering
 * og RFC 8291 AES-128-GCM payload-kryptering.
 *
 * Ren WebCrypto — ingen npm-afhængigheder.
 * Deployeres som Cloudflare Worker (gratis plan: 100.000 req/dag).
 *
 * ENVIRONMENT VARIABLES (sættes som Worker Secrets i CF Dashboard):
 *   VAPID_PRIVATE_KEY_JWK  – Den private VAPID-nøgle som JSON Web Key (JWK JSON-streng)
 *   VAPID_PUBLIC_KEY       – Den offentlige VAPID-nøgle i base64url-format (til browser)
 *   VAPID_SUBJECT          – mailto: eller https: URL, f.eks. "mailto:it@lyngbygaard.dk"
 *   GAS_SHARED_SECRET      – Delt hemmelighed mellem Google Apps Script og denne Worker
 *
 * ENDPOINTS:
 *   POST /send         – Send push til ét abonnement (fra Google Apps Script)
 *   POST /send-batch   – Send til flere abonnementer på én gang
 *   GET  /public-key   – Returner VAPID public key (bruges af app.js)
 *   OPTIONS /*         – CORS preflight
 *
 * SIKKERHED:
 *   – Alle POST-kald kræver Authorization: Bearer <GAS_SHARED_SECRET>
 *   – /public-key er åben (kun public key)
 *   – Private VAPID-nøgle forlader aldrig Worker
 */

/* ================================================================
   CORS-hjælper
   ================================================================ */
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function corsResponse(body, status = 200, extra = {}) {
  return new Response(body, {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS_HEADERS, ...extra },
  });
}

/* ================================================================
   Autentifikation
   ================================================================ */
function authenticate(request, env) {
  const auth = request.headers.get('Authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  return token === env.GAS_SHARED_SECRET && token.length > 0;
}

/* ================================================================
   Base64url hjælpere
   ================================================================ */
function b64urlEncode(buf) {
  const bytes = new Uint8Array(buf instanceof ArrayBuffer ? buf : buf.buffer);
  let str = '';
  for (const b of bytes) str += String.fromCharCode(b);
  return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(str) {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - padded.length % 4) % 4;
  const b64 = padded + '='.repeat(padLen);
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function concat(...arrays) {
  const total = arrays.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const arr of arrays) { out.set(arr, offset); offset += arr.length; }
  return out;
}

/* ================================================================
   VAPID JWT-signering med ES256 (crypto.subtle)
   ================================================================ */
async function signVapidJwt(endpoint, env) {
  const enc = new TextEncoder();
  const audience = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600; // 12 timers gyldighed

  const header = b64urlEncode(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const payload = b64urlEncode(enc.encode(JSON.stringify({
    aud: audience,
    exp,
    sub: env.VAPID_SUBJECT,
  })));
  const sigInput = `${header}.${payload}`;

  // Importer private VAPID-nøgle fra JWK
  const jwk = JSON.parse(env.VAPID_PRIVATE_KEY_JWK);
  const privateKey = await crypto.subtle.importKey(
    'jwk', jwk,
    { name: 'ECDSA', namedCurve: 'P-256' },
    false, ['sign']
  );

  // Signaturen returneres som IEEE P1363-format (rå r||s, 64 bytes)
  const sigBuf = await crypto.subtle.sign(
    { name: 'ECDSA', hash: 'SHA-256' },
    privateKey,
    enc.encode(sigInput)
  );

  const jwt = `${sigInput}.${b64urlEncode(sigBuf)}`;
  return `vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}`;
}

/* ================================================================
   RFC 8291: Web Push Payload-kryptering (aes128gcm)
   ================================================================ */
async function encryptPayload(plaintext, subscription) {
  const enc = new TextEncoder();

  // 1. Importér subscription-nøgler
  const uaPublicKeyBytes = b64urlDecode(subscription.keys.p256dh);
  const authSecretBytes  = b64urlDecode(subscription.keys.auth);

  const uaPublicKey = await crypto.subtle.importKey(
    'raw', uaPublicKeyBytes,
    { name: 'ECDH', namedCurve: 'P-256' },
    true, []
  );

  // 2. Generer ephemeral ECDH-nøglepar
  const ephemeralKeyPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true, ['deriveBits']
  );
  const ephemeralPublicKeyBytes = new Uint8Array(
    await crypto.subtle.exportKey('raw', ephemeralKeyPair.publicKey)
  );

  // 3. ECDH delt hemmelighed
  const ecdhSecretBits = await crypto.subtle.deriveBits(
    { name: 'ECDH', public: uaPublicKey },
    ephemeralKeyPair.privateKey,
    256
  );
  const ecdhSecret = new Uint8Array(ecdhSecretBits);

  // 4. HKDF-hjælper
  async function hkdf(salt, ikm, info, len) {
    const ikmKey = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt, info },
      ikmKey, len * 8
    ));
  }

  // 5. Nøgleudledning (RFC 8291 §3.3)
  const keyInfoStr = concat(
    enc.encode('WebPush: info\x00'),
    uaPublicKeyBytes,
    ephemeralPublicKeyBytes
  );
  const ikm = await hkdf(authSecretBytes, ecdhSecret, keyInfoStr, 32);

  // 6. Salt (16 tilfældige bytes)
  const salt = crypto.getRandomValues(new Uint8Array(16));

  // 7. Content encryption key + nonce
  const cek   = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\x00'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\x00'), 12);

  // 8. Krypter med AES-128-GCM
  const aesKey = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const plaintextBytes = enc.encode(typeof plaintext === 'string' ? plaintext : JSON.stringify(plaintext));
  const paddedContent = concat(plaintextBytes, new Uint8Array([0x02])); // delimiter
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, aesKey, paddedContent)
  );

  // 9. Byg RFC 8291 header
  // Header: salt (16) + rs (4, big-endian uint32) + keylen (1) + ephemeral public key (65)
  const rs = ciphertext.length + 16 + 1; // record size
  const headerBuf = new ArrayBuffer(21 + ephemeralPublicKeyBytes.length);
  const headerView = new DataView(headerBuf);
  const headerBytes = new Uint8Array(headerBuf);
  headerBytes.set(salt, 0);                   // salt (16 bytes)
  headerView.setUint32(16, rs, false);        // rs (4 bytes, big-endian)
  headerBytes[20] = ephemeralPublicKeyBytes.length; // keylen
  headerBytes.set(ephemeralPublicKeyBytes, 21);

  return concat(new Uint8Array(headerBuf), ciphertext);
}

/* ================================================================
   Send ét push (intern)
   ================================================================ */
async function sendOnePush(subscription, message, env) {
  // message: { title, body, url, icon, badge }
  const payload = JSON.stringify({
    title: message.title || 'LYG Erhvervsklub',
    body:  message.body  || '',
    url:   message.url   || 'https://lyngbygaard.github.io/erhvervsklub/',
    icon:  message.icon  || 'https://lyngbygaard.github.io/erhvervsklub/icons/icon-192.png',
    badge: message.badge || 'https://lyngbygaard.github.io/erhvervsklub/icons/icon-96.png',
  });

  const authHeader  = await signVapidJwt(subscription.endpoint, env);
  const encrypted   = await encryptPayload(payload, subscription);

  const response = await fetch(subscription.endpoint, {
    method: 'POST',
    headers: {
      'Authorization':     authHeader,
      'Content-Type':      'application/octet-stream',
      'Content-Encoding':  'aes128gcm',
      'TTL':               String(message.ttl || 86400),
      'Urgency':           message.urgency || 'normal',
    },
    body: encrypted,
  });

  const status = response.status;

  // 410 Gone / 404 Not Found = abonnement udløbet — skal slettes
  if (status === 410 || status === 404) {
    return { ok: false, expired: true, status, endpoint: subscription.endpoint };
  }
  if (status >= 200 && status < 300) {
    return { ok: true, status };
  }
  // 429 Too Many Requests — klienten skal prøve igen
  if (status === 429) {
    return { ok: false, rateLimited: true, status };
  }
  return { ok: false, status, body: await response.text().catch(() => '') };
}

/* ================================================================
   HANDLER: POST /send
   Body: { subscription: {...}, message: {...} }
   ================================================================ */
async function handleSend(request, env) {
  if (!authenticate(request, env)) {
    return corsResponse(JSON.stringify({ ok: false, error: 'Unauthorized' }), 401);
  }
  let body;
  try { body = await request.json(); } catch {
    return corsResponse(JSON.stringify({ ok: false, error: 'Ugyldig JSON' }), 400);
  }
  if (!body.subscription?.endpoint || !body.subscription?.keys) {
    return corsResponse(JSON.stringify({ ok: false, error: 'Mangler subscription' }), 400);
  }
  const result = await sendOnePush(body.subscription, body.message || {}, env);
  return corsResponse(JSON.stringify(result), result.ok ? 200 : 207);
}

/* ================================================================
   HANDLER: POST /send-batch
   Body: { subscriptions: [...], message: {...} }
   Returnerer per-subscription status.
   Maks 500 subscriptions pr. kald for at holde sig inden for CPU-limit.
   ================================================================ */
async function handleSendBatch(request, env) {
  if (!authenticate(request, env)) {
    return corsResponse(JSON.stringify({ ok: false, error: 'Unauthorized' }), 401);
  }
  let body;
  try { body = await request.json(); } catch {
    return corsResponse(JSON.stringify({ ok: false, error: 'Ugyldig JSON' }), 400);
  }
  const subs = body.subscriptions;
  if (!Array.isArray(subs) || subs.length === 0) {
    return corsResponse(JSON.stringify({ ok: false, error: 'Mangler subscriptions' }), 400);
  }
  if (subs.length > 500) {
    return corsResponse(JSON.stringify({ ok: false, error: 'Maks 500 subscriptions pr. kald' }), 400);
  }

  const results = await Promise.allSettled(
    subs.map(sub => sendOnePush(sub, body.message || {}, env))
  );

  const summary = results.map((r, i) => ({
    endpoint: subs[i]?.endpoint?.slice(0, 60) + '…',
    ...(r.status === 'fulfilled' ? r.value : { ok: false, error: String(r.reason) }),
  }));

  const sent    = summary.filter(r => r.ok).length;
  const expired = summary.filter(r => r.expired).length;
  const failed  = summary.length - sent - expired;

  return corsResponse(JSON.stringify({ ok: true, sent, expired, failed, results: summary }));
}

/* ================================================================
   HANDLER: GET /public-key
   Returnerer VAPID public key til app.js (åben endpoint)
   ================================================================ */
function handlePublicKey(env) {
  return corsResponse(JSON.stringify({
    ok: true,
    publicKey: env.VAPID_PUBLIC_KEY,
  }));
}

/* ================================================================
   HANDLER: GET /health
   ================================================================ */
function handleHealth() {
  return corsResponse(JSON.stringify({ ok: true, service: 'LYG Push Worker v8.9.1', ts: Date.now() }));
}

/* ================================================================
   MAIN EXPORT
   ================================================================ */
export default {
  async fetch(request, env, _ctx) {
    const url    = new URL(request.url);
    const method = request.method.toUpperCase();

    // CORS preflight
    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const path = url.pathname.replace(/\/$/, '') || '/';

    if (method === 'POST' && path === '/send')       return handleSend(request, env);
    if (method === 'POST' && path === '/send-batch') return handleSendBatch(request, env);
    if (method === 'GET'  && path === '/public-key') return handlePublicKey(env);
    if (method === 'GET'  && path === '/health')     return handleHealth();

    return corsResponse(JSON.stringify({ ok: false, error: 'Ikke fundet' }), 404);
  },
};
