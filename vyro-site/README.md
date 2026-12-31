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

## The website and the app

- **`site/`** is the public website (one static page: `index.html`, `js/`, `img/`). It is
  copied to the web root as it is. Edit texts, colours and animations there.
- **`app.html` + `src/`** is the app: the camera try-on demo (`/try-on`), the widget
  shown inside client stores (`/embed`), the client portal and the admin console.
- `npm run build` builds the app and then `scripts/postbuild.mjs` adds the website,
  `sitemap.xml` and `robots.txt`. The result in `dist/` is what goes on the server.

## Launch setup (security, SEO, analytics, contact)

**Contact** (in `site/index.html` and `site/js/meet.js`): WhatsApp `+968 7967 7732`
(search for `wa.me/96879677732` to change it), `info@vyroes.tech`, Instagram. A LinkedIn
link is ready in the footer: put the page address in its `href` and remove `hidden`.

**Book a Meeting**: the visitor still finishes on WhatsApp (or their mail app), and the
site also emails every request to `MEETING_TO` (or the first `ADMIN_EMAILS` address)
through `/api/meeting`, so it arrives even if they never press send. The email is
branded, with a reply button (email or WhatsApp). It is rate limited (5 per hour per
visitor), rejects cross-site posts and ignores robots. Meeting hours and days off are
at the top of `site/js/meet.js`. No password is stored in the code: to send through the
mailbox itself (best delivery), add the repository secret `SMTP_PASSWORD` (optional
`SMTP_HOST`, `SMTP_USER`). Without it the host's built-in mailer is used.

**Google Analytics 4**: add the repository variable `GA_MEASUREMENT_ID` (`G-XXXXXXXXXX`)
and re-run the deploy. It records page views and the events `generate_lead` (meeting
request), `meeting_form_open`, `contact_click` (whatsapp / instagram / email),
`experience_open` and `section_view`. The portal, admin and embedded widget are not measured.

**SEO**: the title, description, share picture and company data are in the `<head>` of
`site/index.html`. After launch, add the site in Google Search Console and submit
`/sitemap.xml`.

**Security and speed** are set in `public/.htaccess`: HTTPS only, HSTS, a content
security policy, no framing by other sites (except the `/embed` widget), camera-only
permissions, caching and compression. The 3D library (three.js) is served from this
site, not from an outside network. If a new outside service is added (a script, font
or API), add its address to the `Content-Security-Policy` line or the browser blocks it.
