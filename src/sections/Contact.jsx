import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowUpRight, Check, CheckCircle2, Copy, Github, Linkedin, Loader2, Mail, Phone, Send } from 'lucide-react';
import { contactConfig as contact } from '../config/contact';
import { Reveal } from '../components/ui';

const LIMITS = { name: 100, email: 254, message: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const INFO = [
  { key: 'email', label: 'Email', icon: Mail, href: (v) => `mailto:${v}`, hint: 'Send an email to' },
  { key: 'phone', label: 'Phone', icon: Phone, href: (v) => `tel:${v.replace(/[^\d+]/g, '')}`, hint: 'Call' },
  { key: 'linkedin', label: 'LinkedIn', icon: Linkedin, href: (v) => v, external: true, hint: 'Open LinkedIn profile' },
  { key: 'github', label: 'GitHub', icon: Github, href: (v) => v, external: true, hint: 'Open GitHub profile' },
];
const pretty = (v) => v.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function validate(v) {
  const e = {};
  const t = (s) => s.trim();
  if (!t(v.name)) e.name = 'Name is required.';
  else if (t(v.name).length < 2) e.name = 'Name must be at least 2 characters.';
  if (!t(v.email)) e.email = 'Email is required.';
  else if (!EMAIL_RE.test(t(v.email))) e.email = 'Please enter a valid email address.';
  if (!t(v.message)) e.message = 'Message is required.';
  else if (t(v.message).length < 10) e.message = 'Message must be at least 10 characters.';
  return e;
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for insecure contexts / older browsers.
    try {
      const ta = Object.assign(document.createElement('textarea'), { value: text });
      ta.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

/* ---------- Left column: contact rows ---------- */

function ContactRow({ item, copied, onCopy }) {
  const { key, label, icon: I, href, external, hint } = item;
  const value = contact[key];
  const shown = value ? (external ? pretty(value) : value) : 'Not added yet';

  const content = (
    <>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full transition duration-300 group-hover/row:scale-110"
        style={{ background: 'linear-gradient(135deg, rgba(59,130,246,.18), rgba(168,85,247,.18))', color: 'var(--cyan)' }}>
        <I size={18} aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{label}</span>
        <span className="block truncate text-base font-medium sm:text-lg md:text-[15px] lg:text-lg">{shown}</span>
      </span>
    </>
  );

  if (!value) {
    return <li className="flex items-center gap-4 py-4 opacity-50">{content}</li>;
  }

  return (
    <li className="group/row flex items-center gap-2 border-b py-1" style={{ borderColor: 'var(--border)' }}>
      <a
        href={href(value)}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        aria-label={`${hint} ${value}${external ? ' (opens in a new tab)' : ''}`}
        className="flex min-w-0 flex-1 items-center gap-4 rounded-2xl py-3 transition duration-300 group-hover/row:translate-x-1"
      >
        {content}
        <ArrowUpRight size={18} aria-hidden="true" className="shrink-0 opacity-0 transition duration-300 group-hover/row:opacity-70 group-focus-within/row:opacity-70" />
      </a>
      <button
        type="button"
        onClick={() => onCopy(key, value)}
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full transition duration-200 hover:scale-110 hover:bg-[var(--glass-strong)]"
        style={{ color: copied ? '#34d399' : 'var(--muted)' }}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
      </button>
    </li>
  );
}

/* ---------- Right column: form ---------- */

const EMPTY = { name: '', email: '', message: '', website: '' };

const inputCls = 'block w-full rounded-xl border bg-[rgba(255,255,255,0.04)] px-5 py-3.5 text-base outline-none transition duration-200 placeholder:text-[var(--muted)]/60 focus:border-[var(--purple)] focus:shadow-[0_0_0_3px_rgba(139,92,246,0.22)] disabled:opacity-60';

function Field({ name, label, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block font-mono text-sm font-medium">{label}</label>
      {children}
      <p id={`${name}-err`} className="mt-1.5 min-h-[1rem] text-xs text-red-400">{error}</p>
    </div>
  );
}

function ContactForm() {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: 'idle', text: '' });
  const lock = useRef(false); // synchronous guard: state updates are async, a double-click could slip through
  const submitting = status.type === 'loading';

  const change = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors((x) => ({ ...x, [name]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (lock.current) return;
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus({ type: 'error', text: 'Please fix the highlighted fields.' });
      document.getElementById(Object.keys(errs)[0])?.focus();
      return;
    }

    lock.current = true;
    setStatus({ type: 'loading', text: 'Sending your message...' });
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(), email: values.email.trim(),
          subject: `Portfolio message from ${values.name.trim()}`, // backend requires a subject; the form has no subject field
          message: values.message.trim(), website: values.website,
        }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setStatus({ type: 'success', text: 'Thank you! Your message was delivered. I will get back to you soon.' });
        setValues(EMPTY);
      } else {
        if (data.fields) setErrors(data.fields);
        const text = res.status === 429
          ? 'Too many messages sent. Please wait a few minutes and try again.'
          : data.error || 'Your message could not be sent. Please try again later.';
        setStatus({ type: 'error', text });
      }
    } catch {
      setStatus({ type: 'error', text: 'Could not reach the server. Check your connection and try again; your message was not sent.' });
    } finally {
      clearTimeout(timeout);
      lock.current = false;
    }
  };

  const style = (name) => ({ borderColor: errors[name] ? '#f87171' : 'var(--border)', color: 'var(--text)' });
  const aria = (name) => ({ 'aria-invalid': !!errors[name], 'aria-describedby': errors[name] ? `${name}-err` : undefined });

  return (
    <form onSubmit={submit} noValidate aria-label="Contact form" className="relative rounded-2xl border border-[var(--card-border)] bg-[var(--card)] p-6 sm:p-8">
      <fieldset disabled={submitting} className="border-0 p-0">
        {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
        <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
          <label htmlFor="website">Leave this field empty</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" value={values.website} onChange={change} />
        </div>

        <div className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          <Field name="name" label="Name" error={errors.name}>
            <input id="name" name="name" type="text" autoComplete="name" required aria-required="true" maxLength={LIMITS.name}
              value={values.name} onChange={change} className={inputCls} style={style('name')} {...aria('name')} />
          </Field>
          <Field name="email" label="Email" error={errors.email}>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" required aria-required="true" maxLength={LIMITS.email}
              value={values.email} onChange={change} className={inputCls} style={style('email')} {...aria('email')} />
          </Field>
        </div>

        <div className="mt-2">
          <Field name="message" label="Message" error={errors.message}>
            <textarea id="message" name="message" rows={6} required aria-required="true" maxLength={LIMITS.message}
              value={values.message} onChange={change} className={`${inputCls} resize-none`} style={style('message')} {...aria('message')} />
          </Field>
        </div>

        <button
          type="submit" disabled={submitting} aria-busy={submitting}
          className="btn btn-glass mt-4 w-full justify-center px-8 py-3.5 text-base disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
        >
          {submitting ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
      </fieldset>

      <div role="status" aria-live="polite" className="mt-4 text-sm empty:mt-0">
        {status.type === 'success' && (
          <p className="flex items-start gap-2.5 rounded-xl p-3.5 text-emerald-400" style={{ background: 'rgba(16,185,129,.1)' }}><CheckCircle2 size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{status.text}</p>
        )}
        {status.type === 'error' && (
          <p role="alert" className="flex items-start gap-2.5 rounded-xl p-3.5 text-red-400" style={{ background: 'rgba(239,68,68,.1)' }}><AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />{status.text}</p>
        )}
      </div>
    </form>
  );
}

/* ---------- Section ---------- */

export default function Contact() {
  const [copiedKey, setCopiedKey] = useState('');
  const [announce, setAnnounce] = useState('');
  const timer = useRef();

  const onCopy = useCallback(async (key, value) => {
    const ok = await copyText(value);
    const label = INFO.find((i) => i.key === key)?.label ?? 'Value';
    setCopiedKey(ok ? key : '');
    setAnnounce(ok ? `${label} copied to clipboard` : 'Copy failed. Please copy it manually.');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setCopiedKey(''); setAnnounce(''); }, 2200);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden px-5 py-24 sm:px-8 lg:py-32">
      {/* subtle ambient glow */}
      <div aria-hidden="true" className="pointer-events-none absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full opacity-30 blur-3xl" style={{ background: 'radial-gradient(circle, var(--blue), transparent 70%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full opacity-25 blur-3xl" style={{ background: 'radial-gradient(circle, var(--purple), transparent 70%)' }} />

      <div className="relative mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] gap-14 md:grid-cols-2 md:gap-12 lg:gap-24">
        <Reveal>
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.3em]" style={{ color: 'var(--cyan)' }}>06 / Contact</p>
          <h2 id="contact-title" className="font-display text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-6xl">
            Let's Build Something <span className="gradient-text">Together.</span>
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-muted sm:text-lg">
            Hiring a Flutter developer or have a mobile app idea? Whether you're a recruiter or a client, I'd love to hear from you. Send a message and I'll get back to you soon.
          </p>
          <ul className="mt-10 border-t" style={{ borderColor: 'var(--border)' }}>
            {INFO.map((item) => <ContactRow key={item.key} item={item} copied={copiedKey === item.key} onCopy={onCopy} />)}
          </ul>
          <p role="status" aria-live="polite" className="mt-3 min-h-[1.25rem] text-sm text-emerald-400">{announce}</p>
        </Reveal>

        <Reveal delay={0.12}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
