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
| T1 | S3, S4 | inline | done | 6a7fe6a (PR #23, merge 7e0ab39) |
| T2 | S3 | inline (enable Pages, custom domain, first deploy) | done | Pages run 49674558046 |
| T3 | S5 | user in Cloudflare, guided | done | DNS only, no commit |
| T4 | S1, S5 | inline verify from Colombian networks | in progress | |

## Follow-ups (not in this feature)

- Other camandrefactory.com subdomains behind the tunnel (`tesoreria.` = JAC Vivimejor II treasury app in production, `directorio.` = Directorio Chía test, `lab.`, `pruebas-pos.`) still resolve to 104.21.16.1 / 104.21.32.1 and stay unreachable from Claro and Movistar.
- `docker-ci-cd.yml` still deploys the landing to hl-core-01 on every push to `main`; that copy no longer receives traffic. Retire it, or keep it as a fallback.
- Native review advisory: `test/security-meta.test.mjs` lists five pages instead of enumerating `dist/**/*.html`.
- The CLAUDE.md "Verificación" row still names only `docker-ci-cd.yml`; `pages.yml` repeats the same checks.
- Optional: verify camandrefactory.com for the GitHub account (Settings → Pages → Verified domains, TXT `_github-pages-challenge-CamiloPuentes94`) to prevent domain takeover.

## Log

- L1 (2026-12-15, user): "pues eso lo hizo mi empresa y ahora que hago por que mis clientes van a tener un cuello ahi"
- L2 (2026-12-15): evidence. camandrefactory.com resolves only to 104.21.16.1 and 104.21.32.1. From the user's Claro Colombia line (AS14080) both time out; through the company VPN (exit in Chile) and from 8 Colombian datacenter/ETB probes (Globalping) the site answers 200. User reports Claro mobile and Movistar mobile both fail. directoriochiaparatodos.com and www.chiaparatodos.com (other Cloudflare IPs) work on the same Claro line. Cloudflare does not rotate IPs on request, and the domain is registered with Cloudflare Registrar, so the zone cannot be deleted and re-added.
- L3 (2026-12-15, user): chose GitHub Pages over Netlify (300-credit hard limit) and over waiting for Cloudflare.
- L4 (2026-12-15): T1 verified: typecheck 0 errors, build 5 pages, 11/11 tests (3 new, RED before the layout change); browser check with no CSP violations; independent verify S3/S4 met; native review approved with one advisory (the test lists five pages instead of enumerating dist/*.html). Pages enabled with build_type workflow and cname camandrefactory.com.
- L5 (2026-12-15, user): pages.github.com opens on Claro mobile data.
- L6 (2026-12-15): T2 done. PR #23 merged; the Pages deploy succeeded. Through 185.199.108.153 the four pages, sitemap.xml, robots.txt and og-default.png answer 200 and the HTML carries the CSP meta tag.
- L7 (2026-12-15, user): "pero camandre lo tenemos por el homelab osea por tunel de cloudflare". The tunnel requires proxied records, which always resolve to the zone's blocked IPs; only the apex and www move to Pages. Other camandrefactory.com subdomains behind the tunnel keep the same block.
- L8 (2026-12-15): T3 done by the user in Cloudflare: the apex and www tunnel records were deleted, then replaced with A @ → 185.199.108-111.153 and CNAME www → camilopuentes94.github.io, all DNS-only. www first came out proxied and was switched to DNS-only. Email (resend) records, the google-site-verification TXT and the other subdomains were left untouched. GitHub did not provision a certificate until the cname was removed and set again, because the cname had been saved before the DNS existed. After that the certificate was approved (expires 2027-03-15) and https_enforced was set to true. The certificate was then propagating across the four Pages IPs.
