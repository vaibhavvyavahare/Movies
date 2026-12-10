# Movies

A personal film notebook: quick recommendations across **Bollywood, South Indian,
Marathi and world cinema**, plus longer written reviews.

No frameworks, no build step — just HTML, CSS and JavaScript. Open `index.html`
and it runs.

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | The whole site (hero, category shelves, reviews, about, dialog) |
| `css/style.css` | All styling — dark cinematic theme, responsive |
| `js/data.js` | **Your content**: the four categories, films and reviews |
| `js/app.js` | Renders the page and runs the "suggest a film" dialog |

## Run it locally

Simplest — double-click `index.html`.

Or serve it, which is closer to how it behaves online:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Add or edit content

Everything is in `js/data.js`. Nothing else needs to change.

**Add a film** — append an object to `FILMS`:

```js
{
  title: "Dangal",
  year: 2016,
  category: "bollywood",      // bollywood | south | marathi | world
  language: "Hindi",
  rating: 4.5,                // out of 5, optional
  image: "",                  // poster URL, or "" for a gradient tile
  blurb: "One or two sentences on why it is worth your evening.",
},
```

**Add a review** — append an object to `REVIEWS`:

```js
{
  title: "My heading",
  category: "marathi",
  date: "December 2026",
  image: "",                  // banner URL, or "" for a gradient banner
  review: [
    "First paragraph.",
    "Second paragraph.",
  ],
},
```

The category shelves show live film counts, so the page updates itself.

### Posters and images

Leave `image: ""` and the site draws a coloured gradient tile from the title —
no broken images, no external requests, works offline. To use a real poster,
set `image` to a URL; if it fails to load, the gradient falls back silently.

Keep image URLs to ones you have the right to use. For personal, non-public
use, poster art is generally tolerated; for anything public, link to the
distributor/press-kit version or ask first.

## Deploy on GitHub Pages (free)

1. Push this repo to GitHub.
2. Repo → **Settings → Pages**.
3. Under **Build and deployment**, source: **Deploy from a branch**.
4. Branch: **`main`**, folder: **`/ (root)`** → **Save**.
5. Wait a minute; the site appears at
   `https://<your-username>.github.io/Movies/`.

`.nojekyll` is included so GitHub serves the files as-is.

## Roadmap ideas

- Real poster images for each film
- A filter for language or decade on the review list
- Individual pages per review with shareable links
- A "watched" / "to watch" toggle stored in the browser
