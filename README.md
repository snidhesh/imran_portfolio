# Imran A. Sheikh — personal site

A static, single-page portfolio with no build step, set up for Vercel.

```
public/            everything that gets deployed
  index.html       all page content
  404.html         "page not found" screen
  css/styles.css   colours and type are set once at the top of this file
  js/main.js       header, menu, intro film, fade-in, counters, form
  assets/          portrait and favicon
  assets/img/      photographs (placeholders for now, see below)
vercel.json        Vercel settings (serve public/, security headers, caching)
preview.py         local preview server (not deployed)
```

Design references, chosen by the client: dukeandduchess-int.com (navy and gold, full-screen opening photograph, numbered rows beside a photograph) and rh-45.com (centred wordmark, uneven two-column photo collage, news cards). The site borrows their layout ideas and uses one open font, DM Sans, throughout (the client asked for the same typeface as the top bar everywhere); it does not reuse their images, wording or marks.

## Preview locally

```sh
python3 preview.py
```

Then open http://localhost:4173. Use this rather than `python3 -m http.server`: that one cannot send part of a file on request, which Safari needs before it will play the intro film, and it lets browsers hold on to an old stylesheet after an edit, which makes the page look broken (for example, the film in the wrong place).

The stylesheet and script links in `index.html` and `404.html` end in `?v=5`. Raise that number whenever you change `styles.css` or `main.js`; it makes every browser fetch the new file instead of reusing one it saved earlier.

## Deploy to Vercel

**From GitHub (recommended).** Commit and push, then in Vercel choose *Add New → Project* and import the repository. Leave every build setting at its default: `vercel.json` already tells Vercel there is no build step and that the site lives in `public/`. Each later push to `main` redeploys automatically.

**From this machine.**

```sh
vercel          # first run links the project and creates a preview deployment
vercel --prod   # publish to the production address
```

After the first deploy, once the final address is known, set `og:image` in `public/index.html` to the full URL (for example `https://<domain>/assets/imran_sheikh.jpg`) so link previews on LinkedIn and WhatsApp show the portrait.

## Photographs

Four images come from Imran's own LinkedIn posts (marked below). **Every other file in `public/assets/img/` is a placeholder** and should be replaced with the client's photography before launch. To swap one, save the new photo under the same file name; nothing else needs to change. Aim for at least 1600px wide (2400px for `statement.jpg`), and update the `alt` text in `index.html` where the photo shows a named place.

| File | Where it appears | Placeholder shows |
| --- | --- | --- |
| `assets/imran_sheikh.avif` (+ `.jpg`) | Not shown on the page; used only as the link-preview image (`og:image`) | Client portrait, 1280 × 800. |
| `Iman_Intro_video.mp4` (+ `img/intro-poster.jpg`) | Opening screen: the whole banner | Client's intro film: Imran speaking on a panel. See "Intro film" below. |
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

### Intro film

`public/assets/Iman_Intro_video.mp4` (portrait, 478 × 850, 28 seconds, 5.7 MB) is the opening banner. Because it is portrait-format it cannot fill a wide screen without losing most of the picture, so it plays on the right at the full height of the banner, and a blurred live copy of it fills the rest behind the name. The film's left and top edges fade out so the sharp picture melts into the blurred one. On phones the name comes first and the film follows at full width.

It plays silently on a loop with no buttons (the client asked for the sound and pause buttons to be removed), so its sound is never heard on the site. It stops by itself once the banner scrolls out of view. Visitors who have asked their device to reduce motion see a still frame instead.

To replace the film, save the new one under the same file name. If its shape is not 478 × 850, change the `0.5624` in `--film-w` on `.hero` in the stylesheet to the new width divided by height. The still shown while the film loads is `img/intro-poster.jpg`; to remake it from a new film:

```sh
ffmpeg -ss 6 -i public/assets/Iman_Intro_video.mp4 -frames:v 1 -q:v 3 public/assets/img/intro-poster.jpg
```

### Placeholder sources

All placeholders were found through Openverse and are published under CC0 1.0 (public domain dedication), so they need no credit or fee. The sources are kept here in case anyone wants to check.

| File | Source | Author |
| --- | --- | --- |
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
