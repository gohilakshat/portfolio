# Akshat Gohil - 3D Portfolio

Vite + React + Tailwind + React Three Fiber. Contact form runs on a Vercel Serverless Function (`api/contact.js`) that sends mail through Resend.

## Run locally
```bash
npm install
cp .env.example .env     # then fill in the 3 values (never commit .env)
npm run dev              # http://127.0.0.1:5173  (the dev server also serves /api/contact)
npm run test:api         # 15 backend tests, Resend is mocked
npm run build
```

## 1. Add your contact details
Edit `src/config/contact.js` (email, phone, LinkedIn, GitHub, portfolio URL). Empty values show "Not added yet" with disabled links.

## 2. Configure email (Resend)
1. Create an account at https://resend.com and an API key (https://resend.com/api-keys).
2. Add and verify your domain (Resend > Domains, add the DNS records). Without a verified domain Resend only allows its test sender and your own account email.
3. Set in `.env` locally:
   - `RESEND_API_KEY` - the key
   - `CONTACT_EMAIL` - inbox that receives messages
   - `FROM_EMAIL` - address on the verified domain, e.g. `portfolio@yourdomain.com`

## 3. Deploy to Vercel
1. Push to GitHub (`.env` is git-ignored), import the repo in Vercel (framework: Vite is auto-detected).
2. Project > Settings > Environment Variables: add `RESEND_API_KEY`, `CONTACT_EMAIL`, `FROM_EMAIL` (Production, plus Preview if wanted).
3. Redeploy (env changes apply only to new deployments).
4. Send a real test message from the live site and confirm it reaches your inbox.

Note: the rate limiter is in-memory per serverless instance (best effort). For strict limits add Vercel Firewall rate limiting or Upstash.
