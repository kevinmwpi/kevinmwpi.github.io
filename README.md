# kevinpi.dev

Personal site of Kevin Pi: <https://kevinpi.dev/>

Plain HTML and CSS with no build step. Vercel serves the `public/` folder as
it is. One small script, `public/assets/site.js`, adds the motion, and the
page reads the same without it.

## Files

| Path | What it is |
|---|---|
| `public/index.html` | The whole page. All text lives here. |
| `public/assets/style.css` | All styling, commented section by section. |
| `public/assets/site.js` | Motion only: about 220 commented lines, no dependencies. |
| `public/assets/fonts/` | The two web fonts, with their license and a note on how they were made. |
| `public/assets/portrait-*.webp` | The portrait at the top of the page, at two sizes; the browser picks one. |
| `public/assets/map-*.svg` | One map for each place worked. Drawn by `tools/maps`. |
| `public/assets/capital-one-hq-*.webp` | Capital One's headquarters. A photo Kevin supplied; where it came from and how it is licensed are not recorded here. |
| `public/assets/mso-home-*.webp` | Screenshot of the MarketSignalOS dashboard's home page. |
| `public/assets/flash-golf-title-*.webp`, `flash-golf-*.webp` | Flash Golf screenshots: the title screen, and hole 3 (Colour Keys). |
| `public/assets/festie-home-*.webp` | Screenshot of the Festie website's home page. |
| `public/assets/recall-lab-*.webp`, `hy-arrows-*.webp` | Screenshots of Recall Lab (with a sample deck) and HY Arrows Trainer (with its starter cards). |
| `public/assets/outside-*.webp` | Kevin's own photos for the "Outside work" strip, each at two sizes (600 and 840 pixels tall). |
| `public/assets/og.png` | The image shown when the link is shared (1200 × 630). |
| `public/assets/favicon.svg`, `public/favicon.ico`, `public/assets/apple-touch-icon.png` | Browser and home-screen icons: the initials KP in black on the blue. |
| `public/404.html` | Shown for any address that does not exist. |
| `public/robots.txt`, `public/sitemap.xml` | For search engines. |
| `vercel.json` | Vercel settings: serve `public/`, send security headers, cache the fonts for a year. |
| `tools/maps/` | The script that draws the maps. Not part of the site; see its README. |

## Editing

- **Text:** edit `public/index.html`. Each section is marked with a comment
  (`<!-- Work -->`, `<!-- Projects -->`, and so on).
- **A new job:** copy one `<article class="chapter">` block inside the Work
  section. It has two parts: `chapter-main` (the text) and `chapter-side`
  (the map). For a new place, draw its map with `tools/maps` first.
- **A piece of work inside a job:** a `case` is told at length with its
  number set large; an `item` is a sentence or two. Copy whichever fits.
- **A new project:** copy one `<div class="row is-link">` block at the end
  of the Projects section and change its text and links. A project with a
  screenshot is a `chapter` instead, as MarketSignalOS, Flash Golf and Festie
  are: its side column holds the links. A small project can carry a smaller
  picture and stay a row: add `has-figure` to the row and a `figure` after
  its `body`, as Recall Lab does.
- **A photo in the "Outside work" strip:** copy one `<li>` in the strip at
  the end of the Background section. Save the photo as WebP 600 and 840
  pixels tall; any shape works, because the strip sets every photo to the
  same height and lets the width follow. Give it a short caption and an
  `alt` that says what is in it.
- **A picture:** save it as WebP at two widths and list both in `srcset`,
  as the existing ones do. Every image needs `width`, `height` and `alt`.
  Images, fonts and scripts must be files in this repository: the security
  headers in `vercel.json` block anything loaded from another site.
- **The MarketSignalOS chart** is a plain table in `public/index.html`. The
  counts come from the project's gate attrition report of 2026-09-10. Each
  bar's length is one rule in `public/assets/style.css` (search for
  `data-left`): the count divided by 833.
- **Colors, spacing, type sizes:** the variables at the top of
  `public/assets/style.css`.
- **The tab icon:** `public/assets/favicon.svg` is the drawing;
  `public/favicon.ico` and `public/assets/apple-touch-icon.png` are pictures
  of it at 16, 32, 48 and 180 pixels. After changing any of them, raise the
  `?v=` number on the icon links in `public/index.html` and
  `public/404.html`: browsers keep their own copy of a site's icon.
- **The fonts** are cached for a year. If one ever changes, give it a new
  file name.

## Preview locally

```sh
python3 -m http.server 8000 --directory public
```

Then open <http://localhost:8000>. The security headers in `vercel.json` only
apply on Vercel.

## Publish

- **Push to `main`.** Vercel deploys it to kevinpi.dev in under a minute.
- **Push any other branch, or open a pull request.** Vercel builds a preview
  with its own link, so a change can be checked before it goes live. Preview
  links ask you to sign in to Vercel.

## Hosting

- **Domain:** kevinpi.dev, registered at Cloudflare, with its DNS at
  Cloudflare. Two records point it at Vercel; both are set to "DNS only",
  because Vercel issues the HTTPS certificate itself.
- **www.kevinpi.dev** redirects to kevinpi.dev (set in the Vercel project's
  domain settings).
- **kevinmwpi.github.io**, the old address: GitHub Pages serves the
  `gh-pages` branch of this repository, which only forwards visitors to the
  same page on kevinpi.dev. Leave that branch out of `main`.

## Layout

A 12-column grid runs through the whole page. On a desktop, text starts on
three lines only: columns 1, 4 and 10. The name at the top is drawn as vector
outlines of the bold typeface, so it scales with the page and lines up with
the columns exactly. On a desktop it spans seven of them, and the blue block
beside it takes the other five: section links, the portrait in the middle,
then the role and contact links.

Work and the three largest projects are "chapters". On a wide screen a
chapter's side column (a map, or a project's links) sits in columns 1 to 3
and stays in view while its text scrolls past in columns 4 to 12.

The maps are all drawn at one scale, about 900 km across, with the place at
the exact center. The pin is not part of the map file: the stylesheet draws
it in the middle, so a map can be cropped to any shape and stay correct.

The typeface is a subset of TeX Gyre Heros, a free Helvetica-compatible font.
See `public/assets/fonts/README.md` for its license.

## Color

Black on off-white, plus one color: a baby blue (`--accent` at the top of
`public/assets/style.css`). The blue marks where a visitor can act or reach
Kevin: the block beside the name with its links, the Contact section, the
row or link under the pointer, and the marker on the pinned bar. It is too
light to read as text on the page, so it is only ever a field behind black
text or a shape. The pin on each map is the same blue. Everything else in
color is a photograph or a screenshot.

The icons and the share image carry the same blue as a fixed value. If
`--accent` changes, they need redrawing too.

## Motion

All of it lives in the "Motion" and "Pinned bar" blocks of
`public/assets/style.css` and in `public/assets/site.js`. Delete those and
the page shows the same content in the same place. Nothing is hidden or
delayed for visitors with scripts off or whose device asks for reduced
motion.

- On load, the letters of the name rise into place and the blue block
  wipes in.
- The top of the page holds still while the rest slides up over it, and the
  name turns from black to blue as it is covered.
- Once the name is covered, a bar is pinned to the top with the section
  links, a marker on the section being read and a line showing progress
  through the page.
- Pictures and maps wipe in the first time they are scrolled to, the way the
  blue block does on load, and each map's pin drops into place.
- The strip of photos under Background slides sideways when the reader
  moves it: by touch, trackpad, keyboard, scrollbar or its two arrow
  buttons. It never moves on its own.

Text below the top of the page is simply there: it never fades or slides in,
so a reader scanning for one detail never waits for it.
