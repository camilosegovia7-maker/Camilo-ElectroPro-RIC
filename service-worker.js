
"use strict";

// CAMILO ELECTROPRO RIC
// Service Worker

const CACHE_NAME = "electropro-ric-v2";

const ARCHIVOS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./calculos.js",
  "./modulos.js",
  "./circuitos.js",
  "./tableros.js",
  "./materiales.js",
  "./proyectos.js",
  "./automatismos.js",
  "./exportar.js",
  "./manifest.json"
];

// INSTALACIÓN
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      cache.addAll(ARCHIVOS)
    )
  );

  self.skipWaiting();
});

// ACTIVACIÓN
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE_NAME)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// SOLICITUDES
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(cached => {

      if (cached) return cached;

      return fetch(event.request).then(response => {

        if (
          response &&
          response.status === 200 &&
          response.type === "basic"
        ) {
          const copia = response.clone();

          caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, copia);
          });
        }

        return response;
      });

    })
  );

});
