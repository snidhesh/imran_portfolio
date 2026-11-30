# Imran A. Sheikh — personal site

A static, single-page portfolio with no build step, set up for Vercel.

```
public/            everything that gets deployed
  index.html       all page content
  404.html         "page not found" screen
  css/styles.css   colours and type are set once at the top of this file
  js/main.js       header, menu, fade-in, counters, form
  assets/          portrait and favicon
  assets/img/      photographs (placeholders for now, see below)
vercel.json        Vercel settings (serve public/, security headers, caching)
```

Design references, chosen by the client: dukeandduchess-int.com (navy and gold, full-screen opening photograph, numbered rows beside a photograph) and rh-45.com (centred wordmark, uneven two-column photo collage, news cards). The site borrows their layout ideas and uses one open font, DM Sans, throughout (the client asked for the same typeface as the top bar everywhere); it does not reuse their images, wording or marks.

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

The portrait is the client's own, and four images come from Imran's own LinkedIn posts (marked below). **Every other file in `public/assets/img/` is a placeholder** and should be replaced with the client's photography before launch. To swap one, save the new photo under the same file name; nothing else needs to change. Aim for at least 1600px wide (2400px for `hero.jpg` and `statement.jpg`), and update the `alt` text in `index.html` where the photo shows a named place.

| File | Where it appears | Placeholder shows |
| --- | --- | --- |
| `assets/imran_sheikh.avif` (+ `.jpg`) | Opening screen, right-hand side | Client portrait. 1280 × 800; a larger original would be sharper. Replace both files together. |
| `img/hero.jpg` | Opening screen, behind the portrait | Dubai Marina at dusk |
| `img/ips-speaking.jpg` | About | **From LinkedIn.** Imran on stage at International Property Show Dubai 2026. 800px wide; ask for the original. |
| `img/investor.jpg` | Expertise 01 | Glass towers from below |
| `img/adviser.jpg` | Expertise 02 | Notes and coffee at a table |
| `img/board.jpg` | Expertise 03 | Boardroom |
| `img/reit.jpg` | Expertise 04 | Office facade |
| `img/dubai.jpg`, `london.jpg`, `rak.jpg`, `abudhabi.jpg`, `riyadh.jpg` | Footprint collage | One per city |
| `img/statement.jpg` | Behind the quotation | Dubai skyline at night |
| `img/offices.jpg` | Insights, lead article | Sheikh Zayed Road from above |
| `img/briefing.jpg`, `ips-panel.jpg`, `spears.jpg` | Insights cards | **From LinkedIn.** BlackOak's Prime Capital Index chart, the IPS Dubai panel, and the Spear's index graphic |
| `img/coast.jpg` | Insights card (Ras Al Khaimah article) | The Dubai coast |

On the opening screen the portrait's left edge fades out and the city photograph behind it darkens to the grey of the portrait's studio backdrop, so the two look like one picture. That grey is `--backdrop` on `.hero` in the stylesheet. If the portrait is replaced with one shot against a different background, change `--backdrop` to match its background colour (three numbers: red, green, blue), otherwise a faint edge will show.

The opening screen can show a short looping video instead of a still, as on the first reference site. Replace the `<img>` inside `.hero__media` with `<video autoplay muted loop playsinline poster="/assets/img/hero.jpg">` and add `.hero__media video` beside `.hero__media img` in the stylesheet.

### Placeholder sources

All placeholders were found through Openverse and are published under CC0 1.0 (public domain dedication), so they need no credit or fee. The sources are kept here in case anyone wants to check.

| File | Source | Author |
| --- | --- | --- |
| `hero.jpg` | [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?curid=157421301) | Maaroo24 |
| `statement.jpg` | [Wikimedia Commons](https://commons.wikimedia.org/w/index.php?curid=82583102) | Robert Bock |
| `investor.jpg` | [WordPress Photo Directory](https://wordpress.org/photos/photo/1516849a67/) | Rakesh Lawaju |
| `dubai.jpg` | [WordPress Photo Directory](https://wordpress.org/photos/photo/109645e1f0/) | iffikhan30 |
| `rak.jpg` | [WordPress Photo Directory](https://wordpress.org/photos/photo/913671eedc/) | sunil |
| `adviser.jpg` | [StockSnap](https://stocksnap.io/photo/work-bag-96E1A8F1CB) | Alejandro Escamilla |
| `board.jpg` | [StockSnap](https://stocksnap.io/photo/office-work-FSU5SG0X4U) | Benjamin Child |
| `reit.jpg` | [rawpixel](https://www.rawpixel.com/image/6027664/photo-image-public-domain-glass-sky) | not stated |
| `london.jpg` | [rawpixel](https://www.rawpixel.com/image/3296046/free-photo-image-london-neighborhood-cathedral) | not stated |
| `abudhabi.jpg` | [rawpixel](https://www.rawpixel.com/image/6041575/photo-image-public-domain-water-free) | not stated |
| `riyadh.jpg` | [rawpixel](https://www.rawpixel.com/image/3290654/free-photo-image-aerial-view-building-cc0) | not stated |
| `offices.jpg` | [rawpixel](https://www.rawpixel.com/image/5909946/image-public-domain-office-free) | not stated |
| `coast.jpg` | [rawpixel](https://www.rawpixel.com/image/3337888/free-photo-image-adventure-afternoon-architecture) | not stated |

### Images taken from LinkedIn

`ips-speaking.jpg`, `ips-panel.jpg`, `spears.jpg` and `briefing.jpg` were saved from Imran's public LinkedIn posts. The chart is BlackOak's own. The two stage photographs were presumably taken by the event's photographer and the index graphic was made by Spear's, so **check with the client that he is free to use them on his own site** before launch. LinkedIn only serves them at 800px wide; the originals would be sharper.

## News & Insights

The section is built from Imran's public LinkedIn activity as of 30 November 2026: his five most recent posts, his Ras Al Khaimah article, and three BlackOak Real Estate announcements he reshared. Each item is a short summary written for the site with a link to the original post, not a copy of the post.

LinkedIn shows only this recent set to visitors who are not signed in, so older posts are not included. Nothing updates automatically: to add a post, copy one of the `<a class="card">` blocks in `index.html` (or an `<li>` in the "From BlackOak" list), then change the link, date, heading and summary.

## Editing content

All copy lives in `public/index.html`.

- **Colours and fonts** are the variables at the top of `public/css/styles.css`. Changing `--navy` and `--gold` there recolours the whole site.
- **Expertise** entries are the `<article class="practice">` blocks: a number, a heading, a paragraph, tags and a photo.
- **Headline figures** ("By the numbers") are the `<span class="count">` elements: change `data-to`, `data-prefix` and `data-suffix` together with the visible text.
- **Footprint** is two columns of `<figure class="shot">`. Add `shot--medium` or `shot--small` to make a photo narrower; the mix of sizes is what gives the collage its uneven edge.
- **Career** entries are the `<li class="role">` items.
- **The price chart**: each bar's value is the `--v` number on its `.bar`. Bars are scaled against the largest value (1856), which is written into `.bar__fill` in the stylesheet, so update it there if the largest value changes.

## Contact form

The site has no server, so "Send message" opens the visitor's email app with the message filled in, addressed to the value of `data-to` on the form in `index.html`.
