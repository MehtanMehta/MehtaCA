# Mehta Kinjal and Associates — website

A static site in plain HTML, CSS and JavaScript, with no framework and no build step. Upload the whole folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, cPanel hosting) with HTTPS turned on.

## Structure

```
index.html                     Home
about/  services/  industries/  insights/  contact/  careers/
services/<slug>/index.html     8 service pages
disclaimer/  privacy-policy/  terms/   Legal pages
404.html
css/style.css                  All styles (brand colours at the top)
js/main.js                     Disclaimer gate, menu, forms, insights listing, map, consent
js/insights-data.js            List of Insights posts
templates/insight-post.html    Template for a new article
img/favicon.svg
```

Links are relative (`../about/`), so the site works at a domain root or in a sub-folder such as `mehtainsol.com/MehtaCA/`. The one exception is `404.html`, which has `<base href="/MehtaCA/">`: change it if the site moves. Folder links need a web server, so preview through a local one rather than by double-clicking a file:

```
python -m http.server 8000      # then open http://localhost:8000
```

The disclaimer gate is remembered in the `mka_disclaimer` cookie. To see it again, clear cookies for the site.

## Before launch

Placeholders are shown on the pages with a yellow highlight. Search the project for `[` to find them all.

- [ ] **About page**: year of establishment, Kinjal's ICAI membership number
- [ ] **Contact page**: office hours; reply time in the success message (`[2] working days`)
- [ ] **Privacy policy**: contact name and email, retention period, analytics cookie row, last-updated date
- [ ] **Brand colours and logo**: the palette and fonts follow mehta-mehta.com (navy `#1B365D`, gold `#FFB81C`, cream `#F9F6EF`; Playfair Display and Inter), set at the top of `css/style.css`. Replace the text logo in the header if an image logo is supplied.
- [ ] **Open Graph image**: add `img/og-image.png` (1200×630, logo on navy)
- [ ] **Form endpoints**: set `contactEndpoint`, `careersEndpoint` and `newsletterEndpoint` in `CONFIG` at the top of `js/main.js`. Any form service that accepts a POST works (Formspree, Getform, Basin, or your own script). Point the contact form at the firm email. The careers form sends a file upload, so pick a service that accepts attachments. Until these are set, the forms show their error message.
- [ ] **Analytics (optional)**: set `analyticsId` in `CONFIG`. The cookie banner appears only when this is set, and analytics loads only after the visitor accepts.
- [ ] **Domain**: once known, add `<link rel="canonical">` tags and a `sitemap.xml`
- [ ] **Social profile links**: add them to the footer when supplied
- [ ] **ICAI check**: Kinjal to review the site against ICAI's current website guidelines, and finalise the legal pages

## Publishing an Insights post

1. Copy `templates/insight-post.html` to `insights/<slug>/index.html`, for example `insights/gst-itc-reconciliation/index.html`.
2. Replace the CAPITALISED placeholders, write the article, and delete the `<meta name="robots" content="noindex">` line.
3. Add an entry to `js/insights-data.js` (the file has an example). The post then appears on the Insights page, under its Research menu section, and in "From our desk" on the Home page.

Rules for posts: explain the law or the change. Make no claims about the firm, use no client examples and no promotional language. Keep the closing disclaimer line that the template includes.

## Editing shared parts

The header, navigation and footer are repeated in every HTML file. To change them, for example to add a menu item, use your editor's find-and-replace across all files.
