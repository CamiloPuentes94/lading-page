# GitHub Pages hosting for camandrefactory.com

Move the landing off the Cloudflare proxy, whose assigned anycast IPs (104.21.16.1, 104.21.32.1)
are unreachable from Claro and Movistar in Colombia, to GitHub Pages with DNS-only records.

## Specs

- S1. User request: "pues eso lo hizo mi empresa y ahora que hago por que mis clientes van a tener un cuello ahi". Evidence: "la prueba del celular ya probe y no abrio nada como tal y con movistar probo mi esposa y tampoco".
- S2. User decision: "GitHub Pages (recomendado)" — "Gratis sin créditos ni pausas; publica solo desde el repo lading-page. CSP pasa a etiqueta meta; se pierde X-Frame-Options."
- S3. A workflow publishes `dist/` to GitHub Pages on every push to `main` (and on demand), after the same typecheck, build and test the CI already runs.
- S4. The Content-Security-Policy and Referrer-Policy that Caddy sends today travel in the HTML as `<meta>` tags on every page, because GitHub Pages cannot set response headers. `frame-ancestors` is dropped (browsers ignore it in a meta tag).
- S5. The DNS cutover keeps the domain, the email records and the Search Console TXT record untouched in Cloudflare; only the web records change to DNS-only records pointing at GitHub Pages.

## Tasks

| ID | Specs | Route | Status | Commit |
| --- | --- | --- | --- | --- |
| T1 | S3, S4 | inline | pending | |
| T2 | S3 | inline (enable Pages, custom domain, first deploy) | pending | |
| T3 | S5 | user in Cloudflare, guided | pending | |
| T4 | S1, S5 | inline verify from Colombian networks | pending | |

## Log

- L1 (2026-12-15, user): "pues eso lo hizo mi empresa y ahora que hago por que mis clientes van a tener un cuello ahi"
- L2 (2026-12-15): evidence. camandrefactory.com resolves only to 104.21.16.1 and 104.21.32.1. From the user's Claro Colombia line (AS14080) both time out; through the company VPN (exit in Chile) and from 8 Colombian datacenter/ETB probes (Globalping) the site answers 200. User reports Claro mobile and Movistar mobile both fail. directoriochiaparatodos.com and www.chiaparatodos.com (other Cloudflare IPs) work on the same Claro line. Cloudflare does not rotate IPs on request, and the domain is registered with Cloudflare Registrar, so the zone cannot be deleted and re-added.
- L3 (2026-12-15, user): chose GitHub Pages over Netlify (300-credit hard limit) and over waiting for Cloudflare.
