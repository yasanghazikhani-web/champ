/* ======================================
   CHAMP MESSENGER
   VERSION 0.4.0
   CREATED BY YASI
   ====================================== */

const CACHE_NAME = "champ-shell-v0.4.0";

const BASE = self.registration.scope;

const APP_FILES = [
  "index.html",
  "manifest.json",
  "icon-192.png",
  "icon-512.png",
  "icon-maskable.png"
];

const APP_URLS = APP_FILES.map(
  path => new URL(path, BASE).href
);

const HOME = new URL(
  "index.html",
  BASE
).href;

/* INSTALL */

self.addEventListener("install", event => {

  event.waitUntil(

    (async () => {

      const cache = await caches.open(CACHE_NAME);

      const response = await fetch(HOME, {
        cache: "reload"
      });

      if (!response.ok) {
        throw new Error("Champ installation failed");
      }

      await cache.put(HOME, response);

      await Promise.allSettled(

        APP_URLS.filter(
          url => url !== HOME
        ).map(async url => {

          const result = await fetch(url, {
            cache: "reload"
          });

          if (result.ok) {
            await cache.put(url, result);
          }

        })

      );

      await self.skipWaiting();

    })()

  );

});

/* ACTIVATE */

self.addEventListener("activate", event => {

  event.waitUntil(

    (async () => {

      const names = await caches.keys();

      await Promise.all(

        names.filter(name =>

          name.startsWith("champ-shell-") &&
          name !== CACHE_NAME

        ).map(name => caches.delete(name))

      );

      await self.clients.claim();

    })()

  );

});

/* NETWORK */

self.addEventListener("fetch", event => {

  const request = event.request;

  if (request.method !== "GET") return;

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (!url.href.startsWith(BASE)) {
    return;
  }

  if (request.headers.has("Authorization")) {
    return;
  }

  const appRoot = new URL(BASE).pathname;

  const isHome =
    url.pathname === appRoot ||
    url.pathname === appRoot + "index.html";

  if (request.mode === "navigate" && isHome) {

    event.respondWith(

      (async () => {

        const cache = await caches.open(
          CACHE_NAME
        );

        try {

          const response = await fetch(
            request,
            { cache: "no-cache" }
          );

          if (response.ok) {

            const contentType =
              response.headers.get(
                "Content-Type"
              ) || "";

            if (
              contentType.includes("text/html") &&
              !url.searchParams.has("code") &&
              !url.searchParams.has("token") &&
              !url.searchParams.has("error")
            ) {

              try {
                await cache.put(
                  HOME,
                  response.clone()
                );
              } catch {}

            }

          }

          return response;

        } catch {

          const cached = await cache.match(HOME);

          if (cached) return cached;

          return new Response(
            `<!DOCTYPE html>
            <html lang="fa" dir="rtl">
            <meta charset="UTF-8">
            <meta name="viewport"
            content="width=device-width,initial-scale=1">
            <body style="
              background:#0e1621;
              color:white;
              font-family:Tahoma;
              text-align:center;
              padding:80px 20px">
              <h1 style="color:#42a5f5">
                Champ
              </h1>
              <p>اتصال اینترنت برقرار نیست.</p>
              <p>پس از اتصال دوباره تلاش کنید.</p>
            </body>
            </html>`,
            {
              status: 503,
              headers: {
                "Content-Type":
                "text/html; charset=utf-8"
              }
            }
          );

        }

      })()

    );

    return;

  }

  const cleanURL = url.origin + url.pathname;

  if (
    APP_URLS.includes(cleanURL) &&
    cleanURL !== HOME
  ) {

    event.respondWith(

      (async () => {

        const cache = await caches.open(
          CACHE_NAME
        );

        try {

          const response = await fetch(request);

          if (response.ok) {

            try {
              await cache.put(
                cleanURL,
                response.clone()
              );
            } catch {}

          }

          return response;

        } catch {

          return (
            await cache.match(cleanURL)
          ) || Response.error();

        }

      })()

    );

  }

});
