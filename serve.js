#!/usr/bin/env node
/* ------------------------------------------------------------------
   Local dev server for the Movies site.

   Serves the folder and lets the dashboard write js/data.js directly,
   so you can edit locally, commit, and push.

     node serve.js            → http://127.0.0.1:8000
     PORT=9000 node serve.js  → http://127.0.0.1:9000

   This server is for local use only. GitHub Pages ignores it.
------------------------------------------------------------------ */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const PORT = Number(process.env.PORT || 8000);
const HOST = "127.0.0.1";
const DATA_FILE = path.join(ROOT, "js", "data.js");
const MAX_BODY = 25 * 1024 * 1024; // 25 MB — room for a few photo data URLs

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
};

function send(res, status, body, type) {
  res.writeHead(status, {
    "Content-Type": type || "text/plain; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function readBody(req, callback) {
  let size = 0;
  const chunks = [];

  req.on("data", (chunk) => {
    size += chunk.length;
    if (size > MAX_BODY) {
      callback(new Error("Payload too large"));
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on("end", () => callback(null, Buffer.concat(chunks)));
  req.on("error", callback);
}

function saveData(payload, callback) {
  if (
    !payload ||
    !Array.isArray(payload.languages) ||
    !Array.isArray(payload.moods) ||
    !Array.isArray(payload.films)
  ) {
    callback(new Error("Expected { languages, moods, films, profile }"));
    return;
  }

  const version = new Date().toISOString();
  const profile = payload.profile && typeof payload.profile === "object" ? payload.profile : {};

  const content =
    "/* Saved from the local dashboard on " + version + " */\n" +
    "window.MOVIES_DB_VERSION = " + JSON.stringify(version) + ";\n\n" +
    "window.MOVIES_PROFILE = " + JSON.stringify(profile, null, 2) + ";\n\n" +
    "window.MOVIES_DB = " +
    JSON.stringify(
      {
        languages: payload.languages,
        moods: payload.moods,
        films: payload.films,
      },
      null,
      2
    ) +
    ";\n";

  const tmp = DATA_FILE + ".tmp";
  fs.writeFile(tmp, content, "utf8", (writeErr) => {
    if (writeErr) {
      callback(writeErr);
      return;
    }
    fs.rename(tmp, DATA_FILE, (renameErr) => {
      callback(renameErr || null);
    });
  });
}

function serveStatic(req, res) {
  let pathname;

  try {
    pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  } catch (err) {
    send(res, 400, "Bad request");
    return;
  }

  if (pathname.endsWith("/")) pathname += "index.html";

  const filePath = path.join(ROOT, pathname);

  // Keep requests inside the project folder.
  if (!filePath.startsWith(ROOT + path.sep)) {
    send(res, 403, "Forbidden");
    return;
  }

  fs.stat(filePath, (statErr, stat) => {
    if (statErr || !stat.isFile()) {
      send(res, 404, "Not found");
      return;
    }

    res.writeHead(200, {
      "Content-Type": TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  if (req.method === "POST" && req.url === "/__save-data") {
    readBody(req, (readErr, body) => {
      if (readErr) {
        send(res, 413, JSON.stringify({ ok: false, error: readErr.message }), TYPES[".json"]);
        return;
      }

      let payload;
      try {
        payload = JSON.parse(body.toString("utf8"));
      } catch (err) {
        send(res, 400, JSON.stringify({ ok: false, error: "Invalid JSON" }), TYPES[".json"]);
        return;
      }

      saveData(payload, (saveErr) => {
        if (saveErr) {
          send(res, 400, JSON.stringify({ ok: false, error: saveErr.message }), TYPES[".json"]);
          return;
        }
        send(res, 200, JSON.stringify({ ok: true, file: "js/data.js" }), TYPES[".json"]);
      });
    });
    return;
  }

  if (req.method === "GET" || req.method === "HEAD") {
    serveStatic(req, res);
    return;
  }

  send(res, 405, "Method not allowed");
});

server.listen(PORT, HOST, () => {
  console.log("Movies dev server → http://" + HOST + ":" + PORT);
  console.log("Dashboard        → http://" + HOST + ":" + PORT + "/dashboard.html");
  console.log("Save to disk is enabled in the dashboard's Data tab.");
});
