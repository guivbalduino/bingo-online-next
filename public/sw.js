/* Bingo PWA service worker — cache do shell e dos áudios. */
const CACHE_VERSION = "bingo-v4";
const SHELL_URLS = ["/", "/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon-512.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_VERSION)
      .then((cache) => Promise.allSettled(SHELL_URLS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_VERSION).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/audio/")) {
    event.respondWith(handleAudio(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname.endsWith(".webmanifest")
  ) {
    event.respondWith(cacheFirst(request));
  }
});

async function networkFirstPage(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_VERSION);
    void cache.put("/", response.clone());
    return response;
  } catch {
    return (await caches.match("/")) || (await caches.match(request)) || Response.error();
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_VERSION);
    void cache.put(request, response.clone());
  }
  return response;
}

async function handleAudio(request) {
  const cache = await caches.open(CACHE_VERSION);
  const cacheKey = new URL(request.url).pathname;
  let cached = await cache.match(cacheKey);

  if (!cached) {
    try {
      const response = await fetch(cacheKey);
      if (response.ok) {
        await cache.put(cacheKey, response.clone());
        cached = response;
      } else if (!request.headers.has("range")) {
        return response;
      }
    } catch {
      cached = await cache.match(cacheKey);
    }
  }

  if (!cached) {
    return fetch(request);
  }

  const range = request.headers.get("range");
  if (range) {
    return rangeFromCache(cached, range);
  }

  return cached;
}

async function rangeFromCache(response, rangeHeader) {
  const buffer = await response.arrayBuffer();
  const size = buffer.byteLength;
  const match = /bytes=(\d*)-(\d*)/.exec(rangeHeader);

  if (!match) {
    return new Response(buffer, {
      status: 200,
      headers: audioHeaders(response, size),
    });
  }

  let start = 0;
  let end = size - 1;

  if (!match[1] && match[2]) {
    const suffix = Number(match[2]);
    if (!Number.isFinite(suffix) || suffix <= 0) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${size}` },
      });
    }
    start = Math.max(0, size - suffix);
  } else {
    start = match[1] ? Number(match[1]) : 0;
    end = match[2] ? Number(match[2]) : size - 1;
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${size}` },
    });
  }

  end = Math.min(end, size - 1);
  const sliced = buffer.slice(start, end + 1);
  const headers = audioHeaders(response, sliced.byteLength);
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);

  return new Response(sliced, { status: 206, headers });
}

function audioHeaders(response, contentLength) {
  const headers = new Headers();
  headers.set("Content-Type", response.headers.get("Content-Type") || "audio/mpeg");
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Length", String(contentLength));
  return headers;
}
