// The site is served by GitHub Pages, which cannot set response headers, so the
// Content-Security-Policy and Referrer-Policy that Caddy used to send travel in
// the HTML instead. These run against dist/, so `yarn build` has to come first.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const PAGES = [
  "dist/index.html",
  "dist/servicios/index.html",
  "dist/portafolio/index.html",
  "dist/nosotros/index.html",
  "dist/gracias/index.html",
];

const CSP = /<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]*)"/g;
const REFERRER = /<meta\s+name="referrer"\s+content="([^"]*)"/g;
const FIRST_SCRIPT = /<script[\s>]/;

function html(file) {
  assert.ok(existsSync(file), `${file} is missing — run \`yarn build\` before \`yarn test\``);
  return readFileSync(file, "utf8");
}

function directives(policy) {
  return new Map(
    policy
      .split(";")
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const [name, ...values] = part.split(/\s+/);
        return [name, values.join(" ")];
      }),
  );
}

test("every page emits exactly one CSP meta tag with the policy Caddy used to send", () => {
  for (const file of PAGES) {
    const policies = [...html(file).matchAll(CSP)].map((m) => m[1]);
    assert.equal(policies.length, 1, `${file} emitted ${policies.length} CSP meta tags`);
    const policy = directives(policies[0]);
    assert.equal(policy.get("default-src"), "'self'", `${file}: default-src`);
    assert.equal(policy.get("script-src"), "'self' 'unsafe-inline'", `${file}: script-src`);
    assert.equal(policy.get("style-src"), "'self' 'unsafe-inline'", `${file}: style-src`);
    assert.equal(policy.get("img-src"), "'self' data:", `${file}: img-src`);
    assert.equal(policy.get("font-src"), "'self'", `${file}: font-src`);
    assert.equal(policy.get("connect-src"), "'self'", `${file}: connect-src`);
    assert.equal(policy.get("base-uri"), "'self'", `${file}: base-uri`);
    assert.equal(policy.get("form-action"), "'self'", `${file}: form-action`);
    // Browsers ignore frame-ancestors in a meta tag; shipping it would only mislead.
    assert.equal(policy.has("frame-ancestors"), false, `${file}: frame-ancestors has no effect in a meta tag`);
  }
});

test("the CSP meta tag comes before any script, so it governs the anti-FOUC script too", () => {
  for (const file of PAGES) {
    const source = html(file);
    const csp = source.search(CSP);
    const script = source.search(FIRST_SCRIPT);
    assert.ok(csp !== -1, `${file} has no CSP meta tag`);
    assert.ok(script === -1 || csp < script, `${file}: CSP meta tag appears after the first <script>`);
  }
});

test("every page emits exactly one referrer policy", () => {
  for (const file of PAGES) {
    const policies = [...html(file).matchAll(REFERRER)].map((m) => m[1]);
    assert.deepEqual(policies, ["strict-origin-when-cross-origin"], `${file}: referrer policy`);
  }
});
