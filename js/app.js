/* ------------------------------------------------------------------
   Movies — interaction layer.
   Renders the four "lanes", the suggestion dialog and the review list.
   Content comes from js/data.js (CATEGORIES, FILMS, REVIEWS).
------------------------------------------------------------------ */

(function () {
  "use strict";

  var dialog = document.getElementById("suggester");
  var dialogTitle = document.getElementById("suggesterTitle");
  var dialogBody = document.getElementById("suggesterBody");
  var laneGrid = document.getElementById("laneGrid");
  var reviewGrid = document.getElementById("reviewGrid");

  if (!dialog || !laneGrid || !reviewGrid) return;

  var lastPick = {};

  /* ----------------------------- helpers ----------------------------- */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function hueFor(text) {
    var h = 0;
    for (var i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
    return h;
  }

  function slug(text) {
    return String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function categoryById(id) {
    return CATEGORIES.find(function (c) {
      return c.id === id;
    });
  }

  function stars(rating) {
    if (typeof rating !== "number") return "";
    var full = Math.floor(rating);
    var half = rating - full >= 0.5 ? 1 : 0;
    var empty = 5 - full - half;
    var marks = "★".repeat(full) + (half ? "½" : "") + "☆".repeat(empty);
    return (
      '<p class="rating" aria-label="My rating: ' + rating + ' out of 5">' +
      esc(marks) +
      "<span>" + rating.toFixed(1) + " / 5</span></p>"
    );
  }

  function mediaBlock(movie, variant) {
    var hue = hueFor(movie.title);
    var img = movie.image
      ? '<img src="' + esc(movie.image) + '" alt="" loading="lazy" onerror="this.remove()" />'
      : "";
    return (
      '<div class="' + variant + '" style="--hue:' + hue + '">' +
      img +
      '<span class="' + (variant === "poster" ? "poster-title" : "chip") + '">' +
      esc(movie.title) +
      "</span></div>"
    );
  }

  function countFor(categoryId) {
    return FILMS.filter(function (f) {
      return f.category === categoryId;
    }).length;
  }

  function pickRandom(categoryId) {
    var pool = FILMS.filter(function (f) {
      return f.category === categoryId;
    });
    if (!pool.length) return null;

    var candidates = pool.filter(function (f) {
      return f !== lastPick[categoryId];
    });
    if (!candidates.length) candidates = pool;

    var chosen = candidates[Math.floor(Math.random() * candidates.length)];
    lastPick[categoryId] = chosen;
    return chosen;
  }

  /* ------------------------------ lanes ------------------------------ */

  function renderLanes() {
    laneGrid.innerHTML = CATEGORIES.map(function (cat) {
      return (
        '<button class="lane" type="button" data-category="' + esc(cat.id) + '"' +
        ' style="--hue:' + hueFor(cat.label) + '">' +
        '<span class="lane-label">' + esc(cat.label) + "</span>" +
        '<span class="lane-blurb">' + esc(cat.blurb) + "</span>" +
        '<span class="lane-count">' + countFor(cat.id) + " films</span>" +
        "</button>"
      );
    }).join("");
  }

  /* ----------------------------- dialog ------------------------------ */

  function showLaneStep() {
    dialogTitle.textContent = "What are you in the mood for?";
    dialogBody.innerHTML =
      '<p class="dialog-hint">Four shelves. Pick one and I will choose a film for you.</p>' +
      '<div class="lane-list">' +
      CATEGORIES.map(function (cat) {
        return (
          '<button class="lane-option" type="button" data-category="' + esc(cat.id) + '">' +
          "<span><strong>" + esc(cat.label) + "</strong><br>" +
          '<span>' + countFor(cat.id) + " films</span></span>" +
          '<span class="arrow" aria-hidden="true">→</span>' +
          "</button>"
        );
      }).join("") +
      "</div>";

    var first = dialogBody.querySelector("button");
    if (first) first.focus();
  }

  function showPick(categoryId) {
    var cat = categoryById(categoryId);
    var film = pickRandom(categoryId);

    if (!cat || !film) {
      showLaneStep();
      return;
    }

    var chips = ['<span class="chip">' + esc(cat.label) + "</span>"];
    if (film.language && film.language.toLowerCase() !== cat.label.toLowerCase()) {
      chips.push('<span class="chip chip-quiet">' + esc(film.language) + "</span>");
    }
    chips.push('<span class="chip chip-quiet">' + film.year + "</span>");

    dialogTitle.textContent = cat.label + " pick";

    dialogBody.innerHTML =
      '<article class="pick">' +
      mediaBlock(film, "poster") +
      '<div class="pick-body">' +
      '<p class="chip-row">' + chips.join("") + "</p>" +
      "<h3>" + esc(film.title) + " <span>(" + film.year + ")</span></h3>" +
      '<p class="pick-blurb">' + esc(film.blurb) + "</p>" +
      stars(film.rating) +
      '<div class="pick-actions">' +
      '<button class="btn btn-primary btn-sm" type="button" data-action="reroll" data-category="' +
      esc(categoryId) + '">Another one</button>' +
      '<button class="btn btn-ghost btn-sm" type="button" data-action="back">Change category</button>' +
      "</div>" +
      "</div>" +
      "</article>";

    var again = dialogBody.querySelector('[data-action="reroll"]');
    if (again) again.focus();
  }

  function openDialog(categoryId) {
    if (!dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    }
    if (categoryId) showPick(categoryId);
    else showLaneStep();
  }

  function closeDialog() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  }

  /* ----------------------------- reviews ----------------------------- */

  function renderReviews() {
    reviewGrid.innerHTML = REVIEWS.map(function (item) {
      var cat = categoryById(item.category);
      var catLabel = cat ? cat.label : item.category;
      var hue = hueFor(item.title);
      var img = item.image
        ? '<img src="' + esc(item.image) + '" alt="" loading="lazy" onerror="this.remove()" />'
        : "";

      return (
        '<article class="review-card" id="review-' + esc(slug(item.title)) + '">' +
        '<div class="review-banner" style="--hue:' + hue + '">' +
        img +
        '<span class="chip">' + esc(catLabel) + "</span>" +
        "</div>" +
        '<div class="review-body">' +
        '<p class="review-meta">' + esc(catLabel) + " · " + esc(item.date) + "</p>" +
        "<h3>" + esc(item.title) + "</h3>" +
        '<div class="review-text">' +
        item.review.map(function (para) {
          return "<p>" + esc(para) + "</p>";
        }).join("") +
        "</div>" +
        "</div>" +
        "</article>"
      );
    }).join("");
  }

  /* ----------------------------- wiring ------------------------------ */

  document.addEventListener("click", function (event) {
    var el = event.target.closest("[data-action], [data-category]");
    if (!el) return;

    var action = el.getAttribute("data-action");

    if (action === "open") {
      openDialog(null);
      return;
    }
    if (action === "close") {
      closeDialog();
      return;
    }
    if (action === "back") {
      showLaneStep();
      return;
    }
    if (action === "reroll") {
      showPick(el.getAttribute("data-category"));
      return;
    }

    var category = el.getAttribute("data-category");
    if (category) openDialog(category);
  });

  /* Click on the backdrop (the dialog element itself) closes it. */
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) closeDialog();
  });

  renderLanes();
  renderReviews();
})();
