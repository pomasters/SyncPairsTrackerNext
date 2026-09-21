const VERSION = new URL(self.location).searchParams.get("v") || "dev";
const IMG_CACHE = `images-${VERSION}`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", e => {
	e.waitUntil(
		caches.keys()
		.then(keys => Promise.all(
			keys.filter(k => k.startsWith("images-") && k !== IMG_CACHE)
			.map(k => caches.delete(k))
			))
		.then(() => self.clients.claim())
	);
});

self.addEventListener("fetch", e => {
	const req = e.request;
	if(req.method !== "GET") return;

	const url = new URL(req.url);
	if(url.origin !== location.origin) return;
	if(!/\.(png|jpe?g|webp|gif|svg)$/i.test(url.pathname)) return;

	e.respondWith(
		caches.open(IMG_CACHE).then(async cache => {
			const hit = await cache.match(req);
			if(hit) return hit;

			const res = await fetch(req);
			if(res.ok) cache.put(req, res.clone());
			return res;
		})
	);
});
