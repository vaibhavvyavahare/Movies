/* ------------------------------------------------------------------
   Dashboard — add/edit films, manage filters, export content.
   All changes save to localStorage via MovieStore.
------------------------------------------------------------------ */

(function () {
  "use strict";

  var S = window.MovieStore;
  var db = S.load();
  var profile = S.loadProfile();
  var editingId = null;
  var currentImage = "";
  var currentLogo = "";
  var toastTimer = null;
  var selectedFilmIds = Object.create(null);

  function $(id) {
    return document.getElementById(id);
  }

  /* ----------------------------- feedback ---------------------------- */

  function toast(message) {
    var el = $("toast");
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 2800);
  }

  function initials(title) {
    return String(title)
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(function (word) { return word.charAt(0); })
      .join("")
      .toUpperCase();
  }

  /* ------------------------------ tabs ------------------------------- */

  function setTab(name) {
    var tabs = document.querySelectorAll(".tab");
    for (var i = 0; i < tabs.length; i++) {
      var active = tabs[i].getAttribute("data-tab") === name;
      tabs[i].classList.toggle("is-active", active);
      tabs[i].setAttribute("aria-selected", active ? "true" : "false");
    }

    var panels = document.querySelectorAll(".tab-panel");
    for (var j = 0; j < panels.length; j++) {
      panels[j].hidden = panels[j].id !== "panel-" + name;
    }

    if (name === "data") updateStorage();
  }

  /* ---------------------------- film list ---------------------------- */

  function syncFilmChecks() {
    var checks = document.querySelectorAll("[data-select-film]");
    for (var i = 0; i < checks.length; i++) {
      checks[i].checked = Boolean(selectedFilmIds[checks[i].getAttribute("data-select-film")]);
    }
  }

  function syncBulkBar() {
    var ids = Object.keys(selectedFilmIds).filter(function (id) {
      return Boolean(S.filmById(db, id));
    });
    var count = ids.length;
    var all = db.films.length > 0 && count === db.films.length;

    $("filmBulk").hidden = db.films.length === 0;
    $("bulkCount").textContent = count + " selected";

    var button = $("bulkDeleteBtn");
    button.disabled = count === 0;
    button.textContent = count ? "Delete selected (" + count + ")" : "Delete selected";

    var selectAll = $("selectAllFilms");
    selectAll.checked = all;
    selectAll.indeterminate = count > 0 && !all;
  }

  function renderFilms() {
    $("filmCount").textContent = db.films.length;

    // Drop selections for films that no longer exist.
    Object.keys(selectedFilmIds).forEach(function (id) {
      if (!S.filmById(db, id)) delete selectedFilmIds[id];
    });

    if (!db.films.length) {
      $("filmList").innerHTML = '<div class="empty"><p>No films yet. Add the first one above.</p></div>';
      syncBulkBar();
      return;
    }

    $("filmList").innerHTML = db.films
      .map(function (film) {
        var thumb = film.image
          ? '<img src="' + S.escapeHtml(film.image) + '" alt="" />'
          : "<span>" + S.escapeHtml(initials(film.title)) + "</span>";
        var meta = (film.year ? film.year + " · " : "") + S.languageLabel(db, film.language);
        var moods = S.moodLabels(db, film.moods).join(", ") || "No moods";

        return (
          '<div class="admin-row">' +
          '<input class="row-check" type="checkbox" data-select-film="' + S.escapeHtml(film.id) + '"' +
          (selectedFilmIds[film.id] ? " checked" : "") +
          ' aria-label="Select ' + S.escapeHtml(film.title) + '" />' +
          '<div class="admin-thumb" style="--hue:' + S.hueFor(film.title) + '">' + thumb + "</div>" +
          '<div class="admin-info">' +
          "<strong>" + S.escapeHtml(film.title) + "</strong>" +
          "<span>" + S.escapeHtml(meta) + "</span>" +
          (film.subheading ? '<span class="muted">' + S.escapeHtml(film.subheading) + "</span>" : "") +
          '<span class="admin-moods">' + S.escapeHtml(moods) + "</span>" +
          "</div>" +
          '<div class="admin-actions">' +
          '<button class="btn btn-ghost btn-sm" type="button" data-edit="' + S.escapeHtml(film.id) + '">Edit</button>' +
          '<button class="btn btn-danger btn-sm" type="button" data-delete="' + S.escapeHtml(film.id) + '">Delete</button>' +
          "</div>" +
          "</div>"
        );
      })
      .join("");

    syncBulkBar();
  }

  /* ---------------------------- film form ---------------------------- */

  function fillFormOptions() {
    $("fLanguage").innerHTML = db.languages
      .map(function (lang) {
        return '<option value="' + S.escapeHtml(lang.id) + '">' + S.escapeHtml(lang.label) + "</option>";
      })
      .join("");

    $("fMoods").innerHTML = db.moods.length
      ? db.moods
          .map(function (mood) {
            return (
              '<label class="check-pill"><input type="checkbox" value="' + S.escapeHtml(mood.id) + '" /> ' +
              "<span>" + S.escapeHtml(mood.label) + "</span></label>"
            );
          })
          .join("")
      : '<span class="muted">No moods yet — add some in the Filters tab.</span>';
  }

  function setPhotoPreview() {
    var box = $("photoPreview");
    if (currentImage) {
      box.innerHTML = '<img src="' + S.escapeHtml(currentImage) + '" alt="Photo preview" />';
    } else {
      box.innerHTML = "<span>No photo</span>";
    }
  }

  /* ----------------------------- profile ----------------------------- */

  function setLogoPreview() {
    var box = $("pLogoPreview");
    if (!box) return;
    if (currentLogo) {
      box.innerHTML = '<img src="' + S.escapeHtml(currentLogo) + '" alt="Logo preview" />';
    } else {
      var name = $("pName").value.trim() || profile.name || "Me";
      box.textContent = initials(name);
    }
  }

  function renderProfileForm() {
    currentLogo = profile.logo || "";
    $("pName").value = profile.name || "";
    $("pRole").value = profile.role || "";
    $("pBio").value = profile.bio || "";
    $("pLogoUrl").value = /^https?:/i.test(profile.logo || "") ? profile.logo : "";
    $("pLogoFile").value = "";
    setLogoPreview();
  }

  function openForm(film) {
    fillFormOptions();

    editingId = film ? film.id : null;
    currentImage = film ? film.image : "";

    $("formTitle").textContent = film ? "Edit film" : "Add a film";
    $("fTitle").value = film ? film.title : "";
    $("fSub").value = film ? film.subheading : "";
    $("fYear").value = film && film.year ? film.year : "";
    $("fRating").value = film && film.rating ? film.rating : "";
    $("fReview").value = film ? film.review.join("\n\n") : "";
    $("fImageUrl").value = film && /^https?:/i.test(film.image) ? film.image : "";
    $("fImageFile").value = "";

    if (film) $("fLanguage").value = film.language;

    var checks = document.querySelectorAll("#fMoods input");
    for (var i = 0; i < checks.length; i++) {
      checks[i].checked = Boolean(film && film.moods.indexOf(checks[i].value) >= 0);
    }

    setPhotoPreview();
    $("filmForm").hidden = false;
    $("filmForm").scrollIntoView({ behavior: "smooth", block: "start" });
    $("fTitle").focus({ preventScroll: true });
  }

  function closeForm() {
    editingId = null;
    currentImage = "";
    $("filmForm").hidden = true;
    $("filmForm").reset();
    $("fImageUrl").value = "";
    setPhotoPreview();
  }

  function resizeImage(file, maxWidth, callback) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var scale = Math.min(1, maxWidth / img.width);
        var canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#0b0d10";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        callback(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = function () {
        toast("That file could not be read as an image.");
      };
      img.src = reader.result;
    };
    reader.onerror = function () {
      toast("Could not read that file.");
    };
    reader.readAsDataURL(file);
  }

  /* --------------------------- filter lists --------------------------- */

  function renderLanguages() {
    $("languageList").innerHTML =
      db.languages
        .map(function (lang) {
          var count = S.countIn(db, lang.id, null);
          return (
            '<div class="admin-row">' +
            '<div class="admin-info">' +
            "<strong>" + S.escapeHtml(lang.label) + "</strong>" +
            (lang.blurb ? '<span class="muted">' + S.escapeHtml(lang.blurb) + "</span>" : "") +
            '<span class="admin-moods">' + count + (count === 1 ? " film" : " films") + "</span>" +
            "</div>" +
            '<div class="admin-actions">' +
            '<button class="btn btn-danger btn-sm" type="button" data-remove-language="' + S.escapeHtml(lang.id) + '">Remove</button>' +
            "</div>" +
            "</div>"
          );
        })
        .join("") || '<div class="empty"><p>No languages yet.</p></div>';
  }

  function renderMoods() {
    $("moodList").innerHTML =
      db.moods
        .map(function (mood) {
          var count = S.countIn(db, null, mood.id);
          return (
            '<div class="admin-row">' +
            '<div class="admin-info">' +
            "<strong>" + S.escapeHtml(mood.label) + "</strong>" +
            '<span class="admin-moods">' + count + (count === 1 ? " film" : " films") + "</span>" +
            "</div>" +
            '<div class="admin-actions">' +
            '<button class="btn btn-danger btn-sm" type="button" data-remove-mood="' + S.escapeHtml(mood.id) + '">Remove</button>' +
            "</div>" +
            "</div>"
          );
        })
        .join("") || '<div class="empty"><p>No moods yet.</p></div>';
  }

  /* ------------------------------ storage ----------------------------- */

  function updateStorage() {
    var used = S.usageBytes();
    var limit = 5 * 1024 * 1024;
    $("storageUsage").textContent = S.formatBytes(used);
    $("storageBar").style.width = Math.min(100, (used / limit) * 100).toFixed(1) + "%";
  }

  function download(filename, text, type) {
    var blob = new Blob([text], { type: type || "text/plain" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
  }

  function stamp() {
    return new Date().toISOString().slice(0, 10);
  }

  /* ------------------------------ events ------------------------------ */

  $("addFilmBtn").addEventListener("click", function () {
    if (!db.languages.length) {
      toast("Add a language first, in the Filters tab.");
      setTab("filters");
      return;
    }
    openForm(null);
  });

  var closeButtons = document.querySelectorAll("[data-close-form]");
  for (var i = 0; i < closeButtons.length; i++) {
    closeButtons[i].addEventListener("click", closeForm);
  }

  $("filmForm").addEventListener("submit", function (event) {
    event.preventDefault();

    var title = $("fTitle").value.trim();
    if (!title) {
      toast("A title is required.");
      $("fTitle").focus();
      return;
    }

    var language = $("fLanguage").value;
    if (!language) {
      toast("Add a language first, in the Filters tab.");
      return;
    }

    var checked = document.querySelectorAll("#fMoods input:checked");
    var moods = [];
    for (var k = 0; k < checked.length; k++) moods.push(checked[k].value);

    var yearValue = $("fYear").value ? parseInt($("fYear").value, 10) : "";
    var ratingValue = $("fRating").value ? parseFloat($("fRating").value) : null;

    var film = {
      id: editingId || S.uid("film"),
      title: title,
      subheading: $("fSub").value.trim(),
      year: yearValue,
      language: language,
      moods: moods,
      rating: ratingValue,
      image: currentImage,
      review: S.toParagraphs($("fReview").value),
    };

    if (editingId) {
      var index = -1;
      for (var f = 0; f < db.films.length; f++) {
        if (db.films[f].id === editingId) index = f;
      }
      if (index >= 0) db.films[index] = film;
      else db.films.push(film);
      toast("Film updated.");
    } else {
      db.films.push(film);
      toast("Film added.");
    }

    db = S.save(db);
    closeForm();
    renderFilms();
    renderLanguages();
    renderMoods();
    updateStorage();
  });

  $("filmList").addEventListener("click", function (event) {
    var editBtn = event.target.closest("[data-edit]");
    var deleteBtn = event.target.closest("[data-delete]");

    if (editBtn) {
      var film = S.filmById(db, editBtn.getAttribute("data-edit"));
      if (film) openForm(film);
      return;
    }

    if (deleteBtn) {
      var id = deleteBtn.getAttribute("data-delete");
      var target = S.filmById(db, id);
      if (!target) return;
      if (!window.confirm('Delete "' + target.title + '"? This cannot be undone.')) return;

      db.films = db.films.filter(function (item) { return item.id !== id; });
      delete selectedFilmIds[id];
      db = S.save(db);
      renderFilms();
      renderLanguages();
      renderMoods();
      updateStorage();
      toast("Film deleted.");
    }
  });

  $("filmList").addEventListener("change", function (event) {
    var check = event.target.closest("[data-select-film]");
    if (!check) return;

    var id = check.getAttribute("data-select-film");
    if (check.checked) selectedFilmIds[id] = true;
    else delete selectedFilmIds[id];

    syncBulkBar();
  });

  $("selectAllFilms").addEventListener("change", function (event) {
    if (event.target.checked) {
      db.films.forEach(function (film) {
        selectedFilmIds[film.id] = true;
      });
    } else {
      selectedFilmIds = Object.create(null);
    }

    syncFilmChecks();
    syncBulkBar();
  });

  $("bulkDeleteBtn").addEventListener("click", function () {
    var ids = Object.keys(selectedFilmIds).filter(function (id) {
      return Boolean(S.filmById(db, id));
    });
    if (!ids.length) return;

    var message =
      "Delete " + ids.length + (ids.length === 1 ? " film" : " films") +
      "? This cannot be undone.";
    if (!window.confirm(message)) return;

    db.films = db.films.filter(function (film) {
      return ids.indexOf(film.id) < 0;
    });
    selectedFilmIds = Object.create(null);

    db = S.save(db);
    renderFilms();
    renderLanguages();
    renderMoods();
    updateStorage();
    toast(ids.length + (ids.length === 1 ? " film deleted." : " films deleted."));
  });

  $("fImageFile").addEventListener("change", function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      toast("Please choose an image file.");
      return;
    }
    resizeImage(file, 1000, function (dataUrl) {
      currentImage = dataUrl;
      $("fImageUrl").value = "";
      setPhotoPreview();
      toast("Photo added (" + S.formatBytes(Math.round((dataUrl.length * 3) / 4)) + ").");
    });
  });

  $("fImageUrl").addEventListener("input", function (event) {
    var value = event.target.value.trim();
    if (value) {
      currentImage = value;
      setPhotoPreview();
    }
  });

  $("clearPhoto").addEventListener("click", function () {
    currentImage = "";
    $("fImageUrl").value = "";
    $("fImageFile").value = "";
    setPhotoPreview();
  });

  /* ----------------------------- profile events ---------------------- */

  $("profileForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var name = $("pName").value.trim();
    if (!name) {
      toast("Add a name for the profile.");
      $("pName").focus();
      return;
    }

    profile = S.saveProfile({
      name: name,
      role: $("pRole").value.trim(),
      bio: $("pBio").value.trim(),
      logo: currentLogo,
    });

    renderProfileForm();
    updateStorage();
    toast("Profile saved.");
  });

  $("pName").addEventListener("input", function () {
    if (!currentLogo) setLogoPreview();
  });

  $("pLogoFile").addEventListener("change", function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) {
      toast("Please choose an image file.");
      return;
    }
    resizeImage(file, 600, function (dataUrl) {
      currentLogo = dataUrl;
      $("pLogoUrl").value = "";
      setLogoPreview();
      toast("Logo added.");
    });
  });

  $("pLogoUrl").addEventListener("input", function (event) {
    var value = event.target.value.trim();
    if (value) {
      currentLogo = value;
      setLogoPreview();
    }
  });

  $("pClearLogo").addEventListener("click", function () {
    currentLogo = "";
    $("pLogoUrl").value = "";
    $("pLogoFile").value = "";
    setLogoPreview();
  });

  $("languageForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var label = $("languageLabel").value.trim();
    if (!label) {
      toast("Give the language a name.");
      return;
    }

    var id = S.slug(label) || S.uid("lang");
    var taken = S.languageById(db, id);
    if (taken) {
      toast('"' + taken.label + '" already exists.');
      return;
    }

    db.languages.push({ id: id, label: label, blurb: $("languageBlurb").value.trim() });
    db = S.save(db);
    $("languageForm").reset();
    renderLanguages();
    renderFilms();
    fillFormOptions();
    updateStorage();
    toast("Language added.");
  });

  $("moodForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var label = $("moodLabel").value.trim();
    if (!label) {
      toast("Give the mood a name.");
      return;
    }

    var id = S.slug(label) || S.uid("mood");
    if (S.moodById(db, id)) {
      toast("That mood already exists.");
      return;
    }

    db.moods.push({ id: id, label: label });
    db = S.save(db);
    $("moodForm").reset();
    renderMoods();
    renderFilms();
    fillFormOptions();
    updateStorage();
    toast("Mood added.");
  });

  $("languageList").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-remove-language]");
    if (!btn) return;

    var id = btn.getAttribute("data-remove-language");
    var lang = S.languageById(db, id);
    if (!lang) return;

    if (db.languages.length <= 1) {
      toast("Keep at least one language.");
      return;
    }

    var count = S.countIn(db, id, null);
    if (count > 0) {
      toast("Move or delete its " + count + " film(s) first.");
      return;
    }

    if (!window.confirm('Remove "' + lang.label + '"?')) return;

    db.languages = db.languages.filter(function (item) { return item.id !== id; });
    db = S.save(db);
    renderLanguages();
    updateStorage();
    toast("Language removed.");
  });

  $("moodList").addEventListener("click", function (event) {
    var btn = event.target.closest("[data-remove-mood]");
    if (!btn) return;

    var id = btn.getAttribute("data-remove-mood");
    var mood = S.moodById(db, id);
    if (!mood) return;

    var count = S.countIn(db, null, id);
    var message = 'Remove mood "' + mood.label + '"?' +
      (count ? " It will be removed from " + count + " film(s)." : "");
    if (!window.confirm(message)) return;

    db.moods = db.moods.filter(function (item) { return item.id !== id; });
    db.films = db.films.map(function (film) {
      film.moods = film.moods.filter(function (moodId) { return moodId !== id; });
      return film;
    });

    db = S.save(db);
    renderMoods();
    renderFilms();
    fillFormOptions();
    updateStorage();
    toast("Mood removed.");
  });

  /* -------------------------------- data ------------------------------ */

  $("saveDisk").addEventListener("click", function () {
    var payload = {
      languages: db.languages,
      moods: db.moods,
      films: db.films,
      profile: profile,
    };

    fetch("/__save-data", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function () {
        toast("Saved to js/data.js — commit and push when ready.");
        setTimeout(function () {
          window.location.reload();
        }, 1200);
      })
      .catch(function () {
        toast("Could not save to disk. Start it with: node serve.js");
      });
  });

  $("exportJs").addEventListener("click", function () {
    var content =
      "/* Exported from the dashboard on " + stamp() + " */\n" +
      "window.MOVIES_DB = " + JSON.stringify(db, null, 2) + ";\n" +
      'window.MOVIES_DB_VERSION = "' + stamp() + '";\n' +
      "window.MOVIES_PROFILE = " + JSON.stringify(profile, null, 2) + ";\n";

    download("data.js", content, "text/javascript");
    toast("Downloaded data.js — replace js/data.js with it.");
  });

  $("exportJson").addEventListener("click", function () {
    var backup = {
      languages: db.languages,
      moods: db.moods,
      films: db.films,
      profile: profile,
    };
    download("movies-backup-" + stamp() + ".json", JSON.stringify(backup, null, 2), "application/json");
    toast("Backup downloaded.");
  });

  $("importFile").addEventListener("change", function (event) {
    var file = event.target.files && event.target.files[0];
    if (!file) return;

    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.films)) throw new Error("bad shape");

        db = S.save(parsed);
        if (parsed.profile && typeof parsed.profile === "object") {
          profile = S.saveProfile(parsed.profile);
          renderProfileForm();
        }
        renderAll();
        toast("Backup imported.");
      } catch (err) {
        toast("That file is not a valid backup.");
      }
    };
    reader.onerror = function () {
      toast("Could not read that file.");
    };
    reader.readAsText(file);
    event.target.value = "";
  });

  $("resetData").addEventListener("click", function () {
    if (!window.confirm("Discard dashboard changes and restore the site's original content?")) return;
    S.reset();
    db = S.load();
    profile = S.loadProfile();
    renderAll();
    closeForm();
    toast("Reset to site content.");
  });

  /* -------------------------------- init ------------------------------ */

  function renderAll() {
    renderFilms();
    renderLanguages();
    renderMoods();
    renderProfileForm();
    fillFormOptions();
    updateStorage();
  }

  var tabs = document.querySelectorAll(".tab");
  for (var t = 0; t < tabs.length; t++) {
    tabs[t].addEventListener("click", function (event) {
      setTab(event.currentTarget.getAttribute("data-tab"));
    });
  }

  renderAll();

  if ($("originLabel")) {
    $("originLabel").textContent =
      location.protocol === "file:" ? "file:// — open index.html the same way" : location.origin;
  }

  var jump = document.querySelector("[data-tab-jump]");
  if (jump) {
    jump.addEventListener("click", function (event) {
      event.preventDefault();
      setTab(jump.getAttribute("data-tab-jump"));
    });
  }

  var params = new URLSearchParams(window.location.search);
  var editId = params.get("edit");
  if (editId) {
    var film = S.filmById(db, editId);
    if (film) {
      setTab("films");
      openForm(film);
    }
  }
})();
