# Curator — landing page

Static site for Curator, the social media planning tool. No build step: every file here is served as it is.

## Pages

- `index.html` — landing page (opening star, CURA | TOR puzzle, cursor build, editor and app demos)
- `contact.html` — contact form
- `legal.html` — privacy, cookies, terms and PAIA
- `Intro.dc.html` — the opening star screen, loaded by `index.html`
- `support.js` — the small runtime that renders the pages
- `ds/` — Curator design system (buttons)
- `assets/` — images and fonts

## Contact form (Formspark)

The form posts to Formspark. In `contact.html`, replace `YOUR_FORM_ID` with your form's ID from formspark.io
(the code at the end of `https://submit-form.com/…`).

## Deploy on Netlify from GitHub

1. Push this folder to a GitHub repository (these files at the top level of the repo).
2. In Netlify: **Add new project → Import an existing project → GitHub**, pick the repo.
3. Leave **Build command** empty and set **Publish directory** to `/` (the repo root).
4. Deploy. Every push to the main branch redeploys the site.

To preview locally, serve the folder over HTTP (for example `npx serve .`); opening `index.html` straight from disk won't load the pages.
