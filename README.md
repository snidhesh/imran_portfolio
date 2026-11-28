# Imran A. Sheikh — personal site

A static, single-page portfolio with no build step, set up for Vercel.

```
public/            everything that gets deployed
  index.html       all page content
  404.html         "page not found" screen
  css/styles.css
  js/main.js       rings, globe, counters, form
  assets/          portrait and favicon
vercel.json        Vercel settings (serve public/, security headers, caching)
```

Design references: dayancandamil.com and immomathieu.com (sister sites), plus the Luxury Presence agent templates.

## Preview locally

```sh
python3 -m http.server 4173 -d public
```

Then open http://localhost:4173.

## Deploy to Vercel

**From GitHub (recommended).** Commit and push, then in Vercel choose *Add New → Project* and import the repository. Leave every build setting at its default: `vercel.json` already tells Vercel there is no build step and that the site lives in `public/`. Each later push to `main` redeploys automatically.

**From this machine.**

```sh
vercel          # first run links the project and creates a preview deployment
vercel --prod   # publish to the production address
```

After the first deploy, once the final address is known, set `og:image` in `public/index.html` to the full URL (for example `https://<domain>/assets/imran_sheikh.jpg`) so link previews on LinkedIn and WhatsApp show the portrait.

## Photographs

All photos are shown in black and white, so colour originals are fine.

| File | Where it appears | Notes |
| --- | --- | --- |
| `public/assets/imran_sheikh.avif` (+ `.jpg` fallback) | Opening screen and contact section | Currently 1280 × 800; a 2400px-wide original would be sharper on large screens. If you replace the photo, replace both files. |
| Second photo for "About" (optional) | Under his name in the About section | Add the file to `public/assets/` and put its path in `data-src` on `#about-photo` in `index.html`, e.g. `data-src="/assets/about.jpg"`. |
| Different photo for the contact section (optional) | Left side of "Let's connect" | Put its path in `data-photo` on `#contact-panel` in `index.html`. |

If the main photo is missing, the opening screen shows the oak-ring artwork on its own.

## Editing content

All copy lives in `public/index.html`. Career entries are the `<li class="role">` items; `data-from` and `data-to` are the years that light up in the ring diagram.

The headline figures ("By the numbers") are the `<span class="count">` elements: change `data-to`, `data-prefix` and `data-suffix` together with the visible text. The globe's cities and arcs are the `CITIES` and `ARCS` lists in `public/js/main.js`; the price chart's values are the `--v` numbers on each `.bar` in `index.html`.

The opening sequence plays once per browser tab. To see it again, open the site in a new tab.

## Contact form

The site has no server, so "Send message" opens the visitor's email app with the message filled in, addressed to the value of `data-to` on the form in `index.html`.
