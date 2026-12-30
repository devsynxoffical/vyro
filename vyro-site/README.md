# Vyro Marketing Website

Official marketing site for **Vyro** — virtual try-on for fashion & lifestyle brands.

## Pages

| Route | Page |
|-------|------|
| `/` | Home (hero + overview) |
| `/about` | About Vyro |
| `/categories` | Supported categories |
| `/why` | Why Vyro / try-on matters |
| `/demo` | Book a demo |

**Try On** links to: http://vyro.devsynx.com/

## Run locally

```bash
cd vyro-site
npm install
npm run dev
```

## Build

```bash
npm run build
```

Deploy the `dist/` folder (Vercel / Netlify recommended for HTTPS + free SSL).

## Brand assets

- `public/brand/vyro-logo.PNG`
- `public/brand/icon-dark.PNG`
- `public/brand/icon-light.PNG`
- `public/brand/hero.png`

Update email / Instagram in `Footer.tsx` and `DemoPage.tsx` when final.

## Launch setup (security, SEO, analytics, contact)

**Contact links** live in `src/lib/constants.ts`: email, Instagram and WhatsApp (`PHONE`).

**Book a meeting** posts to `/api/meeting`, which emails the request (branded, with
Reply-To set to the visitor) to `MEETING_TO`, or the first `ADMIN_EMAILS` address.
It is rate limited (5 per hour per visitor), rejects cross-site posts and has a
hidden field that catches robots. No password is stored in the code: to send through
the mailbox itself (best delivery), add the repository secret `SMTP_PASSWORD`
(optional `SMTP_HOST`, `SMTP_USER`). Without it the host's built-in mailer is used.

**Google Analytics 4**: add the repository variable `GA_MEASUREMENT_ID` (`G-XXXXXXXXXX`)
and re-run the deploy. Page views are sent on every page change, plus the events
`generate_lead` (meeting request sent), `meeting_form_open`, `try_on_open` and
`contact_click` (whatsapp / instagram / email). The portal, admin and the embedded
widget are not measured.

**SEO**: titles and descriptions are in `src/lib/seo-data.json`. The build
(`scripts/postbuild.mjs`) writes one HTML file per public page with its own title,
description, canonical address and share tags, plus `sitemap.xml` and `robots.txt`.
After launch, add the site in Google Search Console and submit `/sitemap.xml`.

**Security and speed** are set in `public/.htaccess`: HTTPS only, HSTS, a content
security policy, no framing by other sites (except the `/embed` widget), camera-only
permissions, long caching for fingerprinted files and compression. If a new outside
service is added to the site (a script, font or API), add its address to the
`Content-Security-Policy` line there or the browser will block it.
