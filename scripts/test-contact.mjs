// Runs the real handler in api/contact.js with a mocked Resend (fetch). No emails are sent.
import assert from 'node:assert/strict';
import handler, { resetRateLimit } from '../api/contact.js';

const realFetch = globalThis.fetch;
let calls = [];
function mockFetch(impl) { calls = []; globalThis.fetch = async (url, opts) => { calls.push({ url, opts }); return impl(url, opts); }; }
const resendOk = () => new Response(JSON.stringify({ id: 'email_123' }), { status: 200 });

async function call({ method = 'POST', body, headers = {}, ip = '1.1.1.1', raw } = {}) {
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, status(c) { this.code = c; return this; }, json(o) { this.body = o; return this; } };
  const payload = raw ?? JSON.stringify(body);
  const req = { method, headers: { 'content-type': 'application/json', 'content-length': String(payload?.length ?? 0), 'x-real-ip': ip, ...headers }, body: raw !== undefined ? raw : body };
  await handler(req, res);
  return res;
}
const valid = { name: 'Jane Doe', email: 'jane@example.com', subject: 'Hello there', message: 'This is a valid test message.' };
const ENV = { RESEND_API_KEY: 're_test', CONTACT_EMAIL: 'me@example.com', FROM_EMAIL: 'portfolio@example.com' };
let passed = 0;
async function t(name, fn) {
  resetRateLimit(); Object.assign(process.env, ENV);
  try { await fn(); passed++; console.log('PASS', name); } catch (e) { console.log('FAIL', name, '\n  ', e.message); process.exitCode = 1; }
}

await t('rejects non-POST (405)', async () => { const r = await call({ method: 'GET' }); assert.equal(r.code, 405); assert.equal(r.headers.Allow, 'POST'); });
await t('empty form rejected (400) with field errors', async () => { mockFetch(resendOk); const r = await call({ body: { name: '', email: '', subject: '', message: '' } }); assert.equal(r.code, 400); assert.ok(r.body.fields.name && r.body.fields.email && r.body.fields.message); assert.equal(calls.length, 0); });
await t('invalid email rejected (400)', async () => { mockFetch(resendOk); const r = await call({ body: { ...valid, email: 'not-an-email' } }); assert.equal(r.code, 400); assert.ok(r.body.fields.email); assert.equal(calls.length, 0); });
await t('over-long message rejected (400)', async () => { const r = await call({ body: { ...valid, message: 'x'.repeat(5001) } }); assert.equal(r.code, 400); });
await t('newline in subject (header injection) rejected', async () => { const r = await call({ body: { ...valid, subject: 'Hi\r\nBcc: evil@x.com' } }); assert.equal(r.code, 400); });
await t('valid submission -> Resend called correctly, 200', async () => {
  mockFetch(resendOk);
  const r = await call({ body: { ...valid, name: '  Jane Doe  ' } });
  assert.equal(r.code, 200); assert.equal(r.body.ok, true); assert.equal(calls.length, 1);
  const { url, opts } = calls[0]; const sent = JSON.parse(opts.body);
  assert.equal(url, 'https://api.resend.com/emails'); assert.equal(opts.headers.Authorization, 'Bearer re_test');
  assert.deepEqual(sent.to, ['me@example.com']); assert.equal(sent.reply_to, 'jane@example.com'); assert.match(sent.from, /portfolio@example\.com/);
  assert.ok(sent.text.includes('Name:      Jane Doe') && sent.text.includes('jane@example.com') && sent.text.includes('Hello there') && sent.text.includes('valid test message') && /Received:\s+\d{4}-/.test(sent.text));
  assert.equal(sent.html, undefined); // plain text only, so no HTML injection
});
await t('provider rejects (HTTP 4xx/5xx) -> 502, no false success', async () => { mockFetch(() => new Response(JSON.stringify({ message: 'domain not verified' }), { status: 403 })); const r = await call({ body: valid }); assert.equal(r.code, 502); assert.equal(r.body.ok, false); });
await t('provider 200 without id -> 502', async () => { mockFetch(() => new Response('{}', { status: 200 })); const r = await call({ body: valid }); assert.equal(r.code, 502); });
await t('provider unreachable (network error) -> 502', async () => { mockFetch(() => { throw new TypeError('fetch failed'); }); const r = await call({ body: valid }); assert.equal(r.code, 502); });
await t('missing API key -> 500, no provider call, no secret leaked', async () => { mockFetch(resendOk); delete process.env.RESEND_API_KEY; const r = await call({ body: valid }); assert.equal(r.code, 500); assert.equal(calls.length, 0); assert.ok(!JSON.stringify(r.body).includes('RESEND')); });
await t('honeypot filled -> 200 but nothing sent', async () => { mockFetch(resendOk); const r = await call({ body: { ...valid, website: 'http://spam.example' } }); assert.equal(r.code, 200); assert.equal(calls.length, 0); });
await t('rate limit: 5 successful sends allowed, 6th -> 429, other IPs unaffected', async () => { mockFetch(resendOk); for (let i = 0; i < 5; i++) assert.equal((await call({ body: valid, ip: '9.9.9.9' })).code, 200); const last = await call({ body: valid, ip: '9.9.9.9' }); assert.equal(last.code, 429); assert.ok(last.headers['Retry-After']); assert.equal(calls.length, 5); assert.equal((await call({ body: valid, ip: '8.8.8.8' })).code, 200); });
await t('regression: invalid submissions do NOT consume quota', async () => { mockFetch(resendOk); for (let i = 0; i < 12; i++) assert.equal((await call({ body: { ...valid, email: 'bad' }, ip: '7.7.7.7' })).code, 400); assert.equal((await call({ body: valid, ip: '7.7.7.7' })).code, 200); });
await t('regression: missing config (500) does NOT consume quota', async () => { mockFetch(resendOk); delete process.env.RESEND_API_KEY; for (let i = 0; i < 10; i++) assert.equal((await call({ body: valid, ip: '6.6.6.6' })).code, 500); process.env.RESEND_API_KEY = 're_test'; assert.equal((await call({ body: valid, ip: '6.6.6.6' })).code, 200); });
await t('regression: failed deliveries (502) do NOT consume quota', async () => { mockFetch(() => new Response('{}', { status: 500 })); for (let i = 0; i < 10; i++) assert.equal((await call({ body: valid, ip: '5.5.5.5' })).code, 502); mockFetch(resendOk); assert.equal((await call({ body: valid, ip: '5.5.5.5' })).code, 200); });
await t('regression: blocked requests do not extend the block', async () => { mockFetch(resendOk); for (let i = 0; i < 5; i++) await call({ body: valid, ip: '4.4.4.4' }); const realNow = Date.now; try { for (let i = 0; i < 20; i++) assert.equal((await call({ body: valid, ip: '4.4.4.4' })).code, 429); Date.now = () => realNow() + 10 * 60 * 1000 + 1000; assert.equal((await call({ body: valid, ip: '4.4.4.4' })).code, 200); } finally { Date.now = realNow; } });
await t('spoofed X-Forwarded-For cannot bypass the limit when platform IP header is present', async () => { mockFetch(resendOk); for (let i = 0; i < 5; i++) await call({ body: valid, ip: '3.3.3.3', headers: { 'x-forwarded-for': `10.0.0.${i}` } }); assert.equal((await call({ body: valid, ip: '3.3.3.3', headers: { 'x-forwarded-for': '10.9.9.9' } })).code, 429); });
await t('oversize body -> 413', async () => { const r = await call({ body: valid, headers: { 'content-length': '50000' } }); assert.equal(r.code, 413); });
await t('wrong content-type -> 415', async () => { const r = await call({ body: valid, headers: { 'content-type': 'text/plain' } }); assert.equal(r.code, 415); });
await t('malformed JSON string -> 400', async () => { const r = await call({ raw: '{bad json' }); assert.equal(r.code, 400); });

globalThis.fetch = realFetch;
console.log(`\n${passed} passed`);
