/**
 * Vercel Serverless Function: POST /api/contact
 * Validates the submission and sends a plain-text notification email through Resend.
 * Required env vars (server-side only, never VITE_-prefixed): RESEND_API_KEY, CONTACT_EMAIL, FROM_EMAIL
 */
import { z } from 'zod';

const MAX_BODY_BYTES = 10 * 1024;
const RATE_LIMIT = { max: 5, windowMs: 10 * 60 * 1000 };
const RESEND_URL = 'https://api.resend.com/emails';

const noLineBreaks = (s) => !/[\r\n]/.test(s);
const schema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(100).refine(noLineBreaks, 'Invalid characters'),
  email: z.string().trim().max(254).email('Invalid email address'),
  subject: z.string().trim().min(3, 'Subject is too short').max(150).refine(noLineBreaks, 'Invalid characters'),
  message: z.string().trim().min(10, 'Message is too short').max(5000),
  website: z.string().max(500).optional(), // honeypot: real users never fill this
});

// Best-effort in-memory limiter. On serverless each instance has its own memory, so this slows
// bursts but is not a hard guarantee; use Upstash/Vercel KV or Vercel Firewall for strict limits.
// Only submissions that are valid AND actually attempted count toward the quota: validation
// errors, server misconfiguration and provider failures are refunded, and blocked requests
// never extend the block.
const hits = new Map();
export function resetRateLimit() { hits.clear(); }
const recentHits = (ip, now = Date.now()) => (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
function isLimited(ip) { return recentHits(ip).length >= RATE_LIMIT.max; }
function record(ip) {
  const now = Date.now();
  hits.set(ip, [...recentHits(ip, now), now]);
  if (hits.size > 5000) for (const k of hits.keys()) if (!recentHits(k, now).length) hits.delete(k);
}
function refund(ip) {
  const r = recentHits(ip);
  r.pop();
  r.length ? hits.set(ip, r) : hits.delete(ip);
}

// Prefer headers set by the platform; the left-most X-Forwarded-For value can be forged by the client.
function clientIp(req) {
  const h = (n) => { const v = req.headers[n]; return (Array.isArray(v) ? v[0] : v || '').split(',')[0].trim(); };
  return h('x-vercel-forwarded-for') || h('x-real-ip') || req.socket?.remoteAddress || 'unknown';
}

function send(res, status, body, headers = {}) {
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.setHeader('Cache-Control', 'no-store');
  res.status(status).json(body);
}

function buildText({ name, email, subject, message }) {
  const when = new Date();
  return [
    'New message from your portfolio contact form',
    '',
    `Name:      ${name}`,
    `Email:     ${email}`,
    `Subject:   ${subject}`,
    `Received:  ${when.toISOString()} (UTC)`,
    '',
    'Message:',
    message,
  ].join('\n');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Method not allowed.' }, { Allow: 'POST' });

  const type = String(req.headers['content-type'] || '');
  if (!type.includes('application/json')) return send(res, 415, { ok: false, error: 'Unsupported content type.' });

  if (Number(req.headers['content-length'] || 0) > MAX_BODY_BYTES) return send(res, 413, { ok: false, error: 'Request too large.' });

  let body = req.body;
  try {
    if (typeof body === 'string') body = JSON.parse(body);
  } catch {
    return send(res, 400, { ok: false, error: 'Invalid request body.' });
  }
  if (!body || typeof body !== 'object' || JSON.stringify(body).length > MAX_BODY_BYTES) {
    return send(res, 400, { ok: false, error: 'Invalid request body.' });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields = {};
    for (const i of parsed.error.issues) fields[i.path[0]] ??= i.message;
    return send(res, 400, { ok: false, error: 'Please check the form fields.', fields });
  }

  const ip = clientIp(req);
  // Honeypot: pretend success to the bot, send nothing. Bots still count toward the limit.
  if (parsed.data.website) {
    if (isLimited(ip)) return send(res, 429, { ok: false, error: 'Too many requests. Please try again later.' }, { 'Retry-After': '600' });
    record(ip);
    return send(res, 200, { ok: true });
  }
  if (isLimited(ip)) return send(res, 429, { ok: false, error: 'Too many messages sent. Please wait a few minutes and try again.' }, { 'Retry-After': '600' });

  const { RESEND_API_KEY, CONTACT_EMAIL, FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_EMAIL || !FROM_EMAIL) {
    console.error('[contact] Missing RESEND_API_KEY, CONTACT_EMAIL or FROM_EMAIL');
    return send(res, 500, { ok: false, error: 'The contact service is not configured yet. Please email me directly instead.' });
  }

  const { email, subject } = parsed.data;
  record(ip);
  try {
    const r = await fetch(RESEND_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: `Portfolio Contact <${FROM_EMAIL}>`,
        to: [CONTACT_EMAIL],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: buildText(parsed.data),
      }),
      signal: AbortSignal.timeout(10000),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.id) {
      console.error('[contact] Resend rejected the email:', r.status, data?.message || data?.name || '');
      refund(ip);
      return send(res, 502, { ok: false, error: 'The email could not be delivered right now. Please try again later.' });
    }
    return send(res, 200, { ok: true });
  } catch (err) {
    console.error('[contact] Email provider unreachable:', err?.name || err);
    refund(ip);
    return send(res, 502, { ok: false, error: 'The email service is unavailable right now. Please try again later.' });
  }
}
