/* ------------------------------------------------------------------
   Movies — browse flow, film-blog cards and the detail view.
   Content comes from MovieStore (localStorage, seeded by js/data.js).
------------------------------------------------------------------ */

(function () {
  "use strict";

  var S = window.MovieStore;
  var db = S.load();

  var dialog = document.getElementById("suggester");
  var titleEl = document.getElementById("suggesterTitle");
  var body = document.getElementById("suggesterBody");
  var languageGrid = document.getElementById("languageGrid");
  var blogGrid = document.getElementById("blogGrid");

  if (!dialog || !languageGrid || !blogGrid) return;

  var state = { step: "language", language: null, mood: null, filmId: null, origin: "dialog" };

  /* ---------------------------- rendering ---------------------------- */

  function initials(title) {
    return String(title)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (word) { return word.charAt(0); })
      .join("")
      .toUpperCase();
  }

  function media(film, className) {
    var hue = S.hueFor(film.title);
    var img = film.image
      ? '<img src="' + S.escapeHtml(film.image) + '" alt="" loading="lazy" onerror="this.remove()" />'
      : "";
    var mark = film.image ? "" : '<span class="media-initials" aria-hidden="true">' + S.escapeHtml(initials(film.title)) + "</span>";
    return '<div class="' + className + '" style="--hue:' + hue + '">' + img + mark + "</div>";
  }

  function stars(rating) {
    if (typeof rating !== "number") return "";
    var full = Math.floor(rating);
    var half = rating - full >= 0.5 ? 1 : 0;
    var empty = 5 - full - half;
    var marks = "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
    return (
      '<p class="rating" aria-label="My rating: ' + rating + ' out of 5">' +
      S.escapeHtml(marks) +
      "<span>" + rating.toFixed(1) + " / 5</span></p>"
    );
  }

  function filmCard(film, origin) {
    var lang = S.languageLabel(db, film.language);
    var moods = S.moodLabels(db, film.moods);
    return (
      '<button class="film-card" type="button" data-action="film" data-film="' +
      S.escapeHtml(film.id) + '" data-origin="' + origin + '">' +
      media(film, "film-card-media") +
      '<span class="film-card-body">' +
      '<span class="film-meta">' + S.escapeHtml(lang) + (film.year ? " · " + film.year : "") + "</span>" +
      '<span class="film-title">' + S.escapeHtml(film.title) + "</span>" +
      (film.subheading ? '<span class="film-sub">' + S.escapeHtml(film.subheading) + "</span>" : "") +
      (moods.length ? '<span class="film-moods">' + S.escapeHtml(moods.join(" · ")) + "</span>" : "") +
      "</span>" +
      "</button>"
    );
  }

  function emptyState(message, linkLabel, linkHref) {
    return (
      '<div class="empty">' +
      "<p>" + S.escapeHtml(message) + "</p>" +
      (linkLabel ? '<a class="btn btn-ghost btn-sm" href="' + linkHref + '">' + S.escapeHtml(linkLabel) + "</a>" : "") +
      "</div>"
    );
  }

  /* --------------------------- dialog steps -------------------------- */

  function showDialog() {
    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    dialog.scrollTop = 0;
  }

  function closeDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  function focusFirst() {
    var first = body.querySelector("button");
    if (first) first.focus();
  }

  function renderLanguageStep() {
    state.step = "language";
    titleEl.textContent = "Where should the film come from?";
    body.innerHTML =
      '<p class="dialog-hint">Pick a language. Next you choose the mood.</p>' +
      '<div class="lane-list">' +
      db.languages.map(function (lang) {
        var count = S.countIn(db, lang.id, null);
        return (
          '<button class="lane-option" type="button" data-action="language" data-language="' + S.escapeHtml(lang.id) + '">' +
          "<span><strong>" + S.escapeHtml(lang.label) + "</strong><br>" +
          '<span>' + count + (count === 1 ? " film" : " films") + "</span></span>" +
          '<span class="arrow" aria-hidden="true">→</span>' +
          "</button>"
        );
      }).join("") +
      "</div>" +
      (db.films.length ? "" : emptyState("No films here yet. Check back soon."));
    focusFirst();
  }

  function renderMoodStep() {
    var lang = S.languageById(db, state.language);
    if (!lang) {
      renderLanguageStep();
      return;
    }

    state.step = "mood";
    state.mood = null;
    titleEl.textContent = lang.label + " — what do you want from it?";

    var options = db.moods
      .map(function (mood) {
        return { mood: mood, count: S.countIn(db, lang.id, mood.id) };
      })
      .filter(function (item) { return item.count > 0; });

    var total = S.countIn(db, lang.id, null);

    body.innerHTML =
      '<p class="dialog-hint">A mood narrows the list. Skip it to see everything in ' + S.escapeHtml(lang.label) + ".</p>" +
      '<div class="lane-list">' +
      '<button class="lane-option" type="button" data-action="any-mood">' +
      "<span><strong>Any mood</strong><br><span>" + total + (total === 1 ? " film" : " films") + "</span></span>" +
      '<span class="arrow" aria-hidden="true">→</span>' +
      "</button>" +
      options.map(function (item) {
        return (
          '<button class="lane-option" type="button" data-action="mood" data-mood="' + S.escapeHtml(item.mood.id) + '">' +
          "<span><strong>" + S.escapeHtml(item.mood.label) + "</strong><br>" +
          "<span>" + item.count + (item.count === 1 ? " film" : " films") + "</span></span>" +
          '<span class="arrow" aria-hidden="true">→</span>' +
          "</button>"
        );
      }).join("") +
      "</div>" +
      '<div class="dialog-nav"><button class="btn btn-ghost btn-sm" type="button" data-action="back-languages">← Change language</button></div>';

    focusFirst();
  }

  function renderCatalog() {
    var lang = S.languageById(db, state.language);
    if (!lang) {
      renderLanguageStep();
      return;
    }

    var mood = state.mood ? S.moodById(db, state.mood) : null;
    var films = S.filmsIn(db, lang.id, mood ? mood.id : null);

    state.step = "catalog";

    titleEl.textContent = lang.label + (mood ? " · " + mood.label : " · all moods");

    body.innerHTML =
      '<p class="dialog-hint">' +
      films.length +
      (films.length === 1 ? " film blog" : " film blogs") +
      (mood ? " tagged " + S.escapeHtml(mood.label) : " in " + S.escapeHtml(lang.label)) +
      ". Tap one to read the review." +
      "</p>" +
      (films.length
        ? '<div class="film-grid film-grid-dialog">' + films.map(function (film) { return filmCard(film, "dialog"); }).join("") + "</div>"
        : emptyState("Nothing here yet for that combination. Try another mood.")) +
      '<div class="dialog-nav">' +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="back-moods">← Change mood</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="back-languages">← Change language</button>' +
      "</div>";

    focusFirst();
  }

  function renderFilm(id, origin) {
    var film = S.filmById(db, id);
    if (!film) {
      renderLanguageStep();
      return;
    }

    state.step = "film";
    state.filmId = id;
    state.origin = origin || "dialog";

    var lang = S.languageLabel(db, film.language);
    var moods = S.moodLabels(db, film.moods);
    var canGoBack = state.origin === "dialog";

    titleEl.textContent = "Film blog";

    body.innerHTML =
      '<article class="film-detail">' +
      media(film, "detail-media") +
      '<p class="chip-row">' +
      '<span class="chip">' + S.escapeHtml(lang) + "</span>" +
      moods.map(function (label) {
        return '<span class="chip chip-quiet">' + S.escapeHtml(label) + "</span>";
      }).join("") +
      (film.year ? '<span class="chip chip-quiet">' + film.year + "</span>" : "") +
      "</p>" +
      "<h3>" + S.escapeHtml(film.title) + "</h3>" +
      (film.subheading ? '<p class="detail-sub">' + S.escapeHtml(film.subheading) + "</p>" : "") +
      stars(film.rating) +
      '<div class="review-text">' +
      (film.review.length
        ? film.review.map(function (para) { return "<p>" + S.escapeHtml(para) + "</p>"; }).join("")
        : "<p>No review written yet.</p>") +
      "</div>" +
      '<div class="pick-actions">' +
      (canGoBack
        ? '<button class="btn btn-primary btn-sm" type="button" data-action="back-catalog">← Back to shortlist</button>'
        : '<button class="btn btn-primary btn-sm" type="button" data-action="close">Close</button>') +
      "</div>" +
      "</article>";

    dialog.scrollTop = 0;
    focusFirst();
  }

  /* ----------------------------- homepage ---------------------------- */

  function renderLanguageShelf() {
    languageGrid.innerHTML = db.languages.map(function (lang) {
      var count = S.countIn(db, lang.id, null);
      return (
        '<button class="lane" type="button" data-action="open-language" data-language="' + S.escapeHtml(lang.id) + '"' +
        ' style="--hue:' + S.hueFor(lang.label) + '">' +
        '<span class="lane-label">' + S.escapeHtml(lang.label) + "</span>" +
        (lang.blurb ? '<span class="lane-blurb">' + S.escapeHtml(lang.blurb) + "</span>" : "") +
        '<span class="lane-count">' + count + (count === 1 ? " film" : " films") + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function renderBlogs() {
    if (!db.films.length) {
      blogGrid.innerHTML = emptyState("No film blogs yet. Check back soon.");
      return;
    }
    blogGrid.innerHTML = db.films.map(function (film) { return filmCard(film, "home"); }).join("");
  }

  /* ------------------------------ profile ---------------------------- */

  function renderProfile() {
    var profile = S.loadProfile();    var logo = document.getElementById("profileLogo");
    var name = document.getElementById("profileName");
    var role = document.getElementById("profileRole");
    var bio = document.getElementById("profileBio");
    var count = document.getElementById("profileCount");

    if (!logo || !name) return;

    var displayName = profile.name || "Your name";
    name.textContent = displayName;

    if (role) {
      role.textContent = profile.role || "";
      role.hidden = !profile.role;
    }
    if (bio) {
      bio.textContent = profile.bio || "";
      bio.hidden = !profile.bio;
    }

    if (profile.logo) {
      logo.innerHTML = '<img src="' + S.escapeHtml(profile.logo) + '" alt="" />';
    } else {
      logo.textContent = initials(displayName);
    }

    if (count) count.textContent = db.films.length;
  }

  /* --------------------------- live refresh -------------------------- */

  function rerenderDialog() {
    if (state.step === "film") {
      if (S.filmById(db, state.filmId)) renderFilm(state.filmId, state.origin);
      else {
        closeDialog();
        renderLanguageStep();
      }
    } else if (state.step === "catalog") {
      renderCatalog();
    } else if (state.step === "mood") {
      renderMoodStep();
    } else {
      renderLanguageStep();
    }
  }

  function refreshFromStorage() {
    db = S.load();
    renderLanguageShelf();
    renderBlogs();
    renderProfile();
    if (dialog.open) rerenderDialog();
  }

  /* Another tab saved something: update as soon as it happens. */
  window.addEventListener("storage", function (event) {
    if (!event.key || event.key === S.storageKey || event.key === S.profileStorageKey) {
      refreshFromStorage();
    }
  });

  /* Back/forward cache can restore a stale page: rebuild it. */
  window.addEventListener("pageshow", function (event) {
    if (event.persisted) refreshFromStorage();
  });

  /* Coming back to this tab after editing elsewhere. */
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) refreshFromStorage();
  });

  /* ------------------------------ wiring ----------------------------- */

  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-action]");
    if (!el) return;

    switch (el.getAttribute("data-action")) {
      case "browse":
        state = { step: "language", language: null, mood: null, filmId: null, origin: "dialog" };
        showDialog();
        renderLanguageStep();
        break;

      case "open-language":
        state.language = el.getAttribute("data-language");
        state.mood = null;
        showDialog();
        renderMoodStep();
        break;

      case "language":
        state.language = el.getAttribute("data-language");
        state.mood = null;
        renderMoodStep();
        break;

      case "mood":
        state.mood = el.getAttribute("data-mood");
        renderCatalog();
        break;

      case "any-mood":
        state.mood = null;
        renderCatalog();
        break;

      case "back-languages":
        renderLanguageStep();
        break;

      case "back-moods":
        renderMoodStep();
        break;

      case "back-catalog":
        renderCatalog();
        break;

      case "film":
        showDialog();
        renderFilm(el.getAttribute("data-film"), el.getAttribute("data-origin") || "dialog");
        break;

      case "close":
        closeDialog();
        break;
    }
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeDialog();
  });

  renderLanguageShelf();
  renderBlogs();
  renderProfile();
})();
