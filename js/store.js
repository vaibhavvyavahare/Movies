/* ------------------------------------------------------------------
   Shared data layer for the site and the dashboard.

   Saved content lives in localStorage (this browser only). The
   dashboard can export it as a replacement for js/data.js.
------------------------------------------------------------------ */

window.MovieStore = (function () {
  "use strict";

  var KEY = "movies-db-v2";
  var PROFILE_KEY = "movies-profile-v1";
  var SITE = window.MOVIES_DB || { languages: [], moods: [], films: [] };
  var SITE_PROFILE = window.MOVIES_PROFILE || {};
  var SITE_VERSION = window.MOVIES_DB_VERSION || "0";

  /* ---------------------------- helpers ---------------------------- */

  function uid(prefix) {
    return (
      prefix +
      "-" +
      Date.now().toString(36) +
      Math.random().toString(36).slice(2, 6)
    );
  }

  function slug(text) {
    return String(text)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function hueFor(text) {
    var h = 0;
    for (var i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) % 360;
    return h;
  }

  function toParagraphs(value) {
    if (Array.isArray(value)) {
      return value.map(String).map(trim).filter(Boolean);
    }
    return String(value || "")
      .split(/\n\s*\n/)
      .map(trim)
      .filter(Boolean);
  }

  function trim(s) {
    return String(s).trim();
  }

  /* --------------------------- normalise --------------------------- */

  function normalise(raw) {
    var source = raw && typeof raw === "object" ? raw : {};

    var languages = (Array.isArray(source.languages) ? source.languages : [])
      .filter(function (l) { return l && l.id && l.label; })
      .map(function (l) {
        return {
          id: String(l.id),
          label: String(l.label),
          blurb: String(l.blurb || ""),
        };
      });

    if (!languages.length) {
      languages = [{ id: "other", label: "Other", blurb: "" }];
    }

    var moods = (Array.isArray(source.moods) ? source.moods : [])
      .filter(function (m) { return m && m.id && m.label; })
      .map(function (m) {
        return { id: String(m.id), label: String(m.label) };
      });

    var languageIds = languages.map(function (l) { return l.id; });
    var moodIds = moods.map(function (m) { return m.id; });

    var films = (Array.isArray(source.films) ? source.films : [])
      .filter(function (f) { return f && f.title; })
      .map(function (f) {
        var rating = Number(f.rating);
        return {
          id: f.id ? String(f.id) : uid("film"),
          title: String(f.title),
          subheading: String(f.subheading || ""),
          year: f.year ? Number(f.year) : "",
          language: languageIds.indexOf(f.language) >= 0 ? f.language : languageIds[0],
          moods: (Array.isArray(f.moods) ? f.moods : []).filter(function (m) {
            return moodIds.indexOf(m) >= 0;
          }),
          rating: rating > 0 ? Math.min(5, Math.round(rating * 2) / 2) : null,
          image: typeof f.image === "string" ? f.image : "",
          review: toParagraphs(f.review),
        };
      });

    return { languages: languages, moods: moods, films: films };
  }

  /* ----------------------------- state ----------------------------- */

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return normalise(JSON.parse(raw));
    } catch (err) {
      /* Corrupt storage — fall back to the site seed. */
    }
    return normalise(SITE);
  }

  function save(db) {
    var clean = normalise(db);
    localStorage.setItem(KEY, JSON.stringify(clean));
    return clean;
  }

  function reset() {
    localStorage.removeItem(KEY);
    localStorage.removeItem(PROFILE_KEY);
  }

  function isCustomised() {
    return localStorage.getItem(KEY) !== null || localStorage.getItem(PROFILE_KEY) !== null;
  }

  function usageBytes() {
    var raw = localStorage.getItem(KEY);
    var profile = localStorage.getItem(PROFILE_KEY);
    return (raw ? new Blob([raw]).size : 0) + (profile ? new Blob([profile]).size : 0);
  }

  /* --------------------------- profile ----------------------------- */

  function normaliseProfile(raw) {
    var p = raw && typeof raw === "object" ? raw : {};
    return {
      name: String(p.name || ""),
      role: String(p.role || ""),
      bio: String(p.bio || ""),
      logo: typeof p.logo === "string" ? p.logo : "",
    };
  }

  function loadProfile() {
    try {
      var raw = localStorage.getItem(PROFILE_KEY);
      if (raw) return normaliseProfile(JSON.parse(raw));
    } catch (err) {
      /* Corrupt storage — fall back to the site seed. */
    }
    return normaliseProfile(SITE_PROFILE);
  }

  function saveProfile(profile) {
    var clean = normaliseProfile(profile);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
    return clean;
  }

  /* ---------------------------- lookups ---------------------------- */

  function languageById(db, id) {
    for (var i = 0; i < db.languages.length; i++) {
      if (db.languages[i].id === id) return db.languages[i];
    }
    return null;
  }

  function moodById(db, id) {
    for (var i = 0; i < db.moods.length; i++) {
      if (db.moods[i].id === id) return db.moods[i];
    }
    return null;
  }

  function filmById(db, id) {
    for (var i = 0; i < db.films.length; i++) {
      if (db.films[i].id === id) return db.films[i];
    }
    return null;
  }

  function languageLabel(db, id) {
    var lang = languageById(db, id);
    return lang ? lang.label : id;
  }

  function moodLabels(db, ids) {
    return (ids || []).map(function (id) {
      var mood = moodById(db, id);
      return mood ? mood.label : id;
    });
  }

  function filmsIn(db, languageId, moodId) {
    return db.films.filter(function (film) {
      if (languageId && film.language !== languageId) return false;
      if (moodId && film.moods.indexOf(moodId) < 0) return false;
      return true;
    });
  }

  function countIn(db, languageId, moodId) {
    return filmsIn(db, languageId, moodId).length;
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  return {
    load: load,
    save: save,
    reset: reset,
    isCustomised: isCustomised,
    usageBytes: usageBytes,
    normalise: normalise,
    uid: uid,
    slug: slug,
    escapeHtml: escapeHtml,
    hueFor: hueFor,
    toParagraphs: toParagraphs,
    languageById: languageById,
    moodById: moodById,
    filmById: filmById,
    languageLabel: languageLabel,
    moodLabels: moodLabels,
    filmsIn: filmsIn,
    countIn: countIn,
    formatBytes: formatBytes,
    normaliseProfile: normaliseProfile,
    loadProfile: loadProfile,
    saveProfile: saveProfile,
    siteProfile: SITE_PROFILE,
    siteVersion: SITE_VERSION,
    storageKey: KEY,
    profileStorageKey: PROFILE_KEY,
  };
})();
