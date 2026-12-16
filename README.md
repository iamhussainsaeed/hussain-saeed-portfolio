# Hussain Saeed — Portfolio Website

Premium editorial portfolio for **Hussain Saeed — AI UGC Video Ads, Static Ads & Product Images for E-commerce Brands**.
Vanilla HTML/CSS/JS. No framework, no build step, no dependencies to install. Enquiries start on WhatsApp
(`https://wa.me/923494748627`); contracts and payment can stay on Upwork:
<https://www.upwork.com/freelancers/~01780378b1d362cf9e>

This folder (`portfolio/`) is the deployable site. Upload its **contents** (not the folder itself) to any
static host. The pre-restructure source lives in `01 - WEBSITE SOURCE CODE/` (archived) and a backup ZIP at
`~/workspace/backups/hussain-portfolio-source-2026-12-12-pre-integration.zip`.

## Structure

```
portfolio/
├── index.html            The whole one-page site (hero, video ads, campaigns, services,
│                         pricing, cases, process, why, FAQ, contact)
├── 404.html              Branded not-found page
├── sitemap.xml           Update the domain before going live
├── robots.txt            Update the domain before going live
├── site.webmanifest
├── README.md             This file
└── assets/
    ├── css/style.css     Entire design system (tokens at the top)
    ├── js/
    │   ├── config.js     SITE_URL + UPWORK_URL + WhatsApp number in one place
    │   └── main.js       Reveal, filters, lightboxes, parallax, tilt, menu, cursor ring
    ├── fonts/            Fraunces + Manrope woff2, self-hosted (see below)
    ├── images/
    │   ├── campaigns/    product-photography/, static-ads/, lifestyle-photography/,
    │   │                 ecommerce-visuals/, product-mockups/, portfolio-static-ads/
    │   │                 (11 static ads from Hussain's portfolio, labelled on the page)
    │   ├── portfolio/    Hero/about portraits, mockups/, pins/ (16 original French Pins),
    │   │                 tools/ (tool logos)
    │   ├── thumbnails/   ugc-samples/ — video posters for the AI UGC carousel
    │   ├── og-image.jpg, favicon.svg, texture-grain.jpg
    └── videos/
        ├── ai-ugc-fashion/   4 AI UGC sample cuts (720x1280, <25 MB per folder
        ├── ai-ugc-beauty/    for GitHub web upload)
        ├── ai-ugc-wellness/  incl. 2 clean English Pilates samples
        ├── ai-ugc-home/      incl. 2 clean German travel samples
        └── introduction/     hussain-intro.mp4
```

## Why fonts live under `assets/fonts/`

Fonts are not images: they are binary font resources loaded by `@font-face` from CSS, with their own
caching, licensing (SIL OFL 1.1) and format rules, and they are shared by every page rather than belonging
to any image gallery. Keeping them in a top-level `assets/fonts/` folder — the standard convention —
keeps `assets/images/` purely visual media, makes the font licence easy to audit in one place, and means
CSS references stay short (`../fonts/…`). No Google Fonts request is made; the site works offline.

## Run it locally

Any static server works (opening `index.html` directly also works, but a server matches production):

```bash
cd portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

Upload the **contents** of this folder (not the folder itself) to any static host — Netlify, Vercel, Cloudflare Pages, GitHub Pages, or ordinary shared hosting / cPanel `public_html`. No build command; publish directory is this folder. `404.html` is picked up automatically by Netlify, Vercel, Cloudflare Pages and GitHub Pages.

## Going live: domain + SEO config

The GitHub Pages deployment uses `https://iamhussainsaeed.github.io/hussain-saeed-portfolio`. If you connect a custom domain later, update `SITE_URL` in `assets/js/config.js` and replace the old URL in `index.html`, `sitemap.xml` and `robots.txt`, then submit the sitemap in Google Search Console. SEO already included: title/meta description, Open Graph + Twitter cards, semantic landmarks, descriptive alt text, JSON-LD `Person` + `ProfessionalService` + `FAQPage` + campaign `ItemList` (deliberately **no** ratings/reviews — nothing invented), lazy-loaded images with width/height, relative URLs throughout.

To change the Upwork profile later: edit `UPWORK_URL` in `assets/js/config.js` **and** find-and-replace the URL in `index.html`/`404.html` (it is hard-coded too, so links work with JavaScript off). To change the WhatsApp number: edit `PHONE` in `assets/js/config.js` and find-and-replace `wa.me/923494748627` in `index.html` (pricing buttons, contact card, brief form).

## Swapping the photo

- Hero: `assets/images/portfolio/hussain-hero-composite.jpg` (1080×1470, exact arch ratio) is the finished full-bleed arch portrait. To swap it, supply a new 1080×1470 composite with the face in the upper half and clear space at the base for the name plate; the transparent cutout and studio background are kept in `06 - BRAND ASSETS/`. Update `width`/`height` in `index.html` if dimensions change.
- About: replace `assets/images/portfolio/hussain-about.jpg` with a 4:5 editorial portrait (1200×1500 works well); it is cropped with `object-fit: cover`, anchored to the top.
- Keep the alt text: "Hussain Saeed, AI advertising creative specialist". Never use a stock or AI-generated face.

## Adding portfolio pieces

- Campaign concepts: copy any `<article class="ccard …">` block in the `#campaignGrid` in `index.html`, set `data-ccat` to one of `product | static | lifestyle | ecommerce | portfolio`, and keep the **"Concept"** label on anything illustrative or AI-assisted. The filter and lightbox pick new pieces up automatically. Optimise images to ~800px wide JPG first.
- Portfolio static ads: use `data-ccat="portfolio"`, the `portfolio-meta` line with a language tag (`English` / `Français` / `No copy`) and the **"From Hussain's portfolio"** label. Never add endorsement, paid-client or results claims in the copy, and never repeat an ad's own absolute claims (comfort, fit, counts, efficacy) as site copy — describe the layout instead.
- Held back on purpose (see `03 - PORTFOLIO PROJECTS/hs-premiumads-static/manifest.md`): testimonial shoe ad, jeans with "+200 clientes" / "100% coton", Sunsilk shampoo packs, celebrity-like watch portraits, before/after pairs, typo/placeholder pieces. They clear only with the substantiation listed per piece in the manifest.

## Adding testimonials (only real ones)

There are deliberately none yet. When real, permissioned client words exist: add a section between Case Studies and Process reusing `.section`, `.sec-head` and the `.why-list` pattern; quote exactly, attribute name/role/company only with permission, and only then consider `Review` schema. Never invent names, logos, ratings or results.

## French version

English is primary. Key strings already carry `data-i18n` keys (nav, hero) as a light-touch hook. Recommended route for a real French version: duplicate `index.html` as `fr/index.html` with translated copy, `lang="fr"`, reciprocal `hreflang` links in both heads, a French entry in `sitemap.xml`, and a language link in the header. That beats JS string-swapping for SEO and for French buyers. French Pin headlines on the English page are already marked `lang="fr"`.

## Design notes

Deep plum-ink `#14101c`, warm ivory, coral `#ff6b4a`, soft gold; Fraunces editorial serif + Manrope, with system fallbacks if the self-hosted fonts fail. Oversized typography, numbered sections with outlined numerals, tilted marquee, arch portrait with floating real Pin cards, asymmetric 12-column portfolio, alternating service rows. Motion: IntersectionObserver reveals, subtle parallax, hover tilt, cursor ring on fine pointers only — all disabled under `prefers-reduced-motion`. Content is never hidden without JS.

## Truth rules baked into the copy

No Top Rated / Job Success claims (unverified), no testimonials, clients, logos, ROAS, certifications, awards or proficiency percentages. Facts used: ~5 years Canva Pro, ~5 years international Shopify management, AI-assisted creatives, international projects, previous Dutch ad content (explicitly not native/translation), and the real 45-Pin French-market system with its written 9.5/10 internal quality standard. The 11 portfolio static ads are labelled "From Hussain's portfolio" — the owner's confirmation that the work is real is recorded as his confirmation, not independent verification. If any of these change, update the copy — the honesty is the brand.

## Self-hosted fonts

Fraunces + Manrope variable woff2 (latin & latin-ext, SIL OFL 1.1) live in `assets/fonts/` — no Google Fonts request, no third-party dependency, works offline.
