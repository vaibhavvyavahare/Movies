# Movies

A personal film notebook: browse films by **language → mood**, read the reviews,
and manage everything from a built-in dashboard.

Plain HTML, CSS and JavaScript. No frameworks, no build step.

## How browsing works

1. **Browse a film** (or tap a language shelf).
2. Pick a **language**: Hindi (Bollywood), South Indian, Marathi, English.
3. Pick a **mood**: Romance, Blow my mind, Feel-good, Overthinker, Edge of your
   seat, Coming of age, Laugh out loud — or "Any mood".
4. You get a **shortlist** of matching film blogs (photo, title, subheading).
5. Tap any card to read the full review, photo and all.

The **Film blogs** section on the homepage lists every film you've written about.

### The profile card

The right-hand third of the homepage shows your profile: logo, name, role,
bio, and a count of films watched &amp; reviewed. The count is automatic — it is
the number of film blogs.

Edit it in the dashboard's **Profile** tab (logo upload or URL, name, role,
bio). To change the *published default*, edit the block at the top of
`js/data.js`:

```js
window.MOVIES_PROFILE = {
  name: "Your Name",
  role: "A short line about you",
  bio: "One or two sentences.",
  logo: "", // square image URL; initials are shown when empty
};
```

The dashboard's **Data → Download data.js** writes your current profile into
that block, so exporting films will not wipe it. JSON backups include the
profile too.

## Dashboard

The dashboard is deliberately **not linked from the public site**. Open it
directly at `dashboard.html` (locally: `http://localhost:8000/dashboard.html`).
Three tabs:

| Tab | What it does |
| --- | --- |
| **Films** | Add, edit and delete films: title, subheading, year, rating, language, moods, photo and review |
| **Profile** | Logo, name, role and bio for the homepage profile card |
| **Filters** | Add or remove **languages** (main filter) and **moods** (sub-filter) |
| **Data** | Export, import, reset, and see how much browser storage is used |

Details worth knowing:

- A film **must** have a language. Deleting a language that still has films is
  blocked — move or delete its films first.
- Deleting a mood **un-tags it from every film** automatically (with a confirm).
- **Photo upload** accepts any image; it is resized to 1000px wide and stored as
  a JPEG. You can also paste an image URL instead. No photo? The card gets a
  coloured gradient with the film's initials.
- Review text splits into paragraphs on **blank lines**.
- Each film's detail view has an **Edit in dashboard** link.

## Files

| Path | Purpose |
| --- | --- |
| `index.html` | Public site: hero, language shelves, film blogs, dialog |
| `dashboard.html` | The admin dashboard |
| `serve.js` | Local dev server (serves the site and lets the dashboard save `js/data.js`) |
| `css/style.css` | All styling (site + dashboard) |
| `js/data.js` | **Seed content** — the site's starting data |
| `js/store.js` | Shared data layer (load/save/normalise, localStorage) |
| `js/app.js` | Browse flow, catalog, film detail |
| `js/dashboard.js` | Dashboard logic |

## Important: where your edits live

The dashboard saves to **your browser's localStorage** — there is no server.

- Edits appear instantly **on this device/browser only**.
- Visitors to the deployed site still see whatever is in `js/data.js`.
- To publish: Dashboard → **Data** → **Save to js/data.js** (when running
  `node serve.js`), or **Download data.js** and replace the file by hand. Then
  commit and push.

An exported `data.js` usually looks like this:

```js
window.MOVIES_DB = { languages: [...], moods: [...], films: [...] };
window.MOVIES_DB_VERSION = "2026-12-10";
```

If the site's data changes but your browser still shows older content, the
browser copy is winning — use **Reset to site content** in the Data tab.

### If dashboard edits don't appear on the public page

Browser storage is tied to an **origin** (scheme + host + port). Check these in order:

1. **Open both pages the same way.** If the dashboard is at
   `http://localhost:8000/dashboard.html`, the site must be at
   `http://localhost:8000/` — not `file:///…/index.html`, and not the deployed
   domain. The dashboard shows the current origin in the amber notice at the top.
2. **The index page now updates itself** when you switch tabs or come back with
   the Back button, and instantly if it is open in another tab at the same origin.
   If you still see stale content, a hard reload (`Ctrl+Shift+R`) rules out cache.
3. **A deployed site can never read your local edits.** `https://…` and
   `http://localhost` are different origins, and visitors have their own storage.
   Publish with **Data → Save to js/data.js** (running `node serve.js`) or
   **Download data.js**, replace `js/data.js`, then commit and push.

If the Pages URL returns 404, check **Settings → Pages** (Source must be
**GitHub Actions**) and the **Actions** tab for a failed workflow run. Note that
GitHub redirects `<user>.github.io` to an account-level custom domain when one is
configured.

## Run it locally

Recommended — a tiny zero-dependency server that also enables
**Save to js/data.js** in the dashboard:

```bash
node serve.js
# open http://127.0.0.1:8000
```

`PORT=9000 node serve.js` changes the port. It binds to `127.0.0.1` only.

Or use any static server (no save-to-disk):

```bash
python3 -m http.server 8000
```

Opening `index.html` directly also works, but the dev server is closer to how
the deployed site behaves.

## Edit → commit → push

1. Start the server: `node serve.js`.
2. Edit in `dashboard.html` (films, filters, profile).
3. **Data → Save to js/data.js** — writes the repo file directly.
4. Commit and push:

```bash
git add js/data.js
git commit -m "Add new films and reviews"
git push
```

No server running? Use **Download data.js** instead and replace the file by hand.

## Deploy on GitHub Pages (free)

Deployment is automated by `.github/workflows/pages.yml`: every push to `main`
builds and deploys the site.

One-time setup:

1. Push this repo to GitHub (the workflow file must be on `main`).
2. Repo → **Settings → Pages**.
3. Source: **GitHub Actions**.
4. Push again (or run **Actions → Deploy to GitHub Pages → Run workflow**).
5. Open the URL shown in the deployment, usually
   `https://<your-username>.github.io/Movies/`.

If the account's user site has a custom domain (this account does), GitHub
serves project sites under that domain too, so the live URL can look like
`https://www.example.com/Movies/` — the `github.io` URL redirects there.

`.nojekyll` is included so GitHub serves files as-is.

## Honest limitations

- **No accounts or sync.** Different browsers/devices have different local
  content. Export + commit is the publishing step.
- **The dashboard is a public URL.** Anyone can open it and change *their own*
  browser copy; they cannot change yours or the deployed content. Don't treat
  it as private.
- **Photos count toward ~5 MB of browser storage.** Prefer URLs if the meter
  in the Data tab gets high.
- Uploaded photos end up inside exported `data.js` as data URLs, so a big
  library makes that file large.

If you later want real logins and cross-device sync, the clean next step is a
small backend (e.g. Supabase) instead of localStorage.

## Roadmap ideas

- Real backend for content and photo storage
- Search across titles and reviews
- Per-film shareable pages (e.g. `film.html?id=sairat`)
- "Watched" / "to watch" list kept in the browser
