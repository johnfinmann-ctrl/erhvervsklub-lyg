/**
 * VAPID-nøglegenerator — kør med Node.js 18+:
 *   node generer-vapid-noegler.js
 *
 * Output bruges til opsætning af Cloudflare Worker Secrets og Google Apps Script PropertiesService.
 */

const { webcrypto } = require('crypto');
const crypto = webcrypto;

function b64urlEncode(buf) {
  const bytes = new Uint8Array(buf);
  let str = '';
  for (const b of bytes) str += String.fromCharCode(b);
  return Buffer.from(str, 'binary').toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function main() {
  // Generer P-256 ECDSA nøglepar
  const keyPair = await crypto.subtle.generateKey(
    { name: 'ECDSA', namedCurve: 'P-256' },
    true,
    ['sign', 'verify']
  );

  // Eksporter public key som raw bytes (65 bytes: 0x04 || x || y)
  const publicKeyRaw = await crypto.subtle.exportKey('raw', keyPair.publicKey);
  const publicKeyB64 = b64urlEncode(publicKeyRaw);

  // Eksporter private key som JWK
  const privateKeyJwk = await crypto.subtle.exportKey('jwk', keyPair.privateKey);
  const privateKeyJwkStr = JSON.stringify(privateKeyJwk);

  console.log('\n========================================');
  console.log('  LYG Erhvervsklub — VAPID-nøgler v8.6');
  console.log('========================================\n');

  console.log('1. Cloudflare Worker Secret: VAPID_PUBLIC_KEY');
  console.log('   (sæt med: wrangler secret put VAPID_PUBLIC_KEY)');
  console.log('   Værdi:\n');
  console.log('   ' + publicKeyB64);
  console.log('');

  console.log('2. Cloudflare Worker Secret: VAPID_PRIVATE_KEY_JWK');
  console.log('   (sæt med: wrangler secret put VAPID_PRIVATE_KEY_JWK)');
  console.log('   Værdi:\n');
  console.log('   ' + privateKeyJwkStr);
  console.log('');

  console.log('3. Google Apps Script PropertiesService:');
  console.log('   PUSH_VAPID_PUBLIC =', publicKeyB64);
  console.log('   PUSH_WORKER_URL   = https://lyg-push-worker.<din-subdomain>.workers.dev');
  console.log('   PUSH_WORKER_SECRET= <generer med: openssl rand -hex 32>');
  console.log('');

  console.log('4. App.js / Service Worker bruger AUTOMATISK public key fra /public-key endpoint.');
  console.log('   Ingen hardkodede nøgler i frontend-kode.\n');

  console.log('========================================');
  console.log('  GEM OVENSTÅENDE SIKKERT — DEL ALDRIG');
  console.log('  PRIVATE KEY MED ANDRE');
  console.log('========================================\n');
}

main().catch(console.error);
