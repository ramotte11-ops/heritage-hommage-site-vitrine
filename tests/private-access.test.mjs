import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import privateAccess from "../netlify/edge-functions/private-access.js";
import privateInvitation, { config } from "../netlify/edge-functions/private-invitation.js";
import { createSessionCookie, hasPrivateSession, SESSION_COOKIE, SESSION_SECONDS } from "../netlify/lib/private-session.js";
import { INVITATION_PATH, publicMemorialLocation } from "../lib/public-memorial-routing.js";

const origin = "https://herelys.com";
const fixturePassword = "local-invitation-test-only";
let fixture;
let forwards;
const context = {
  async next() {
    forwards += 1;
    return new Response("protected fixture content", {
      headers: { "Content-Type": "text/plain", "Cache-Control": "public" },
    });
  },
};

beforeEach(() => {
  fixture = { HERITAGE_PRIVATE_PASSWORD: fixturePassword };
  globalThis.Netlify = { env: { get: (name) => fixture[name] } };
  forwards = 0;
});

function request(path, options = {}, host = origin) {
  return new Request(new URL(path, host), options);
}

function submission(password = fixturePassword, overrides = {}) {
  return request(INVITATION_PATH, {
    method: "POST",
    body: new URLSearchParams({ password }),
    headers: { Origin: origin },
    ...overrides,
  });
}

function cookiePair(setCookie) {
  return setCookie.split(";")[0];
}

test("the anonymous invitation renders a single password field, never the private content", async () => {
  const result = await privateAccess(request("/"), context);
  const body = await result.text();
  assert.equal(result.status, 401);
  assert.equal(result.headers.get("WWW-Authenticate"), null);
  assert.equal(result.headers.get("Cache-Control"), "private, no-store");
  assert.equal(result.headers.get("Netlify-CDN-Cache-Control"), "no-store");
  assert.match(result.headers.get("X-Robots-Tag"), /noindex/);
  assert.match(result.headers.get("Content-Security-Policy"), /form-action 'self'/);
  assert.equal((body.match(/<input\b/g) ?? []).length, 1);
  assert.match(body, /name="password" type="password"/);
  assert.match(body, /method="post" action="\/_heritage\/invitation"/);
  assert.doesNotMatch(body, /protected fixture content|local-invitation-test-only/);
  assert.equal(forwards, 0);
});

test("every other anonymous page or asset is denied before context.next", async () => {
  for (const path of ["/informations/mentions-legales", "/assets/hero.webp", "/_next/static/script.js", "/favicon.ico", "/admin", "/login"]) {
    const response = await privateAccess(request(path), context);
    assert.equal(response.status, 401, path);
    assert.equal(response.headers.get("Cache-Control"), "private, no-store");
  }
  const head = await privateAccess(request("/", { method: "HEAD" }), context);
  assert.equal(head.status, 401);
  assert.equal(await head.text(), "");
  assert.equal(forwards, 0);
});

test("missing secret fails closed for both private page and submission", async () => {
  fixture = {};
  assert.equal((await privateAccess(request("/"), context)).status, 503);
  assert.equal((await privateInvitation(submission())).status, 503);
  assert.equal(forwards, 0);
});

test("the only unauthenticated POST delegated by the perimeter is exactly the invitation endpoint", async () => {
  assert.equal(await privateAccess(submission(), context), undefined);
  for (const path of ["/_heritage/invitation/", "/_heritage/other", "/assets/foo", "/hommage/public-slug"]) {
    const response = await privateAccess(request(path, { method: "POST" }), context);
    assert.equal(response.status, 401, path);
    assert.equal(response.headers.get("Location"), null);
  }
});

test("the login submission has a separate native per-IP and domain limit", () => {
  assert.deepEqual(config, {
    path: INVITATION_PATH,
    method: "POST",
    rateLimit: { windowLimit: 8, windowSize: 180, aggregateBy: ["ip", "domain"] },
  });
});

test("wrong password never issues a cookie and displays a calm refusal", async () => {
  const response = await privateInvitation(submission("wrong-fixture"));
  const html = await response.text();
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("Set-Cookie"), null);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /Ce mot de passe n’a pas été reconnu/);
  assert.doesNotMatch(html, /wrong-fixture|local-invitation-test-only/);
});

test("valid password issues a signed host-only eight-hour cookie and redirects to the root", async () => {
  const response = await privateInvitation(submission());
  const cookie = response.headers.get("Set-Cookie");
  assert.equal(response.status, 303);
  assert.equal(response.headers.get("Location"), "/");
  assert.match(cookie, /^__Host-heritage_invitation=v1\.\d+\.[a-f0-9]{32}\.[a-f0-9]{64};/);
  for (const attribute of ["Path=/", "Max-Age=28800", "Secure", "HttpOnly", "SameSite=Lax"]) {
    assert.ok(cookie.includes(attribute), attribute);
  }
  assert.doesNotMatch(cookie, /Domain=|local-invitation-test-only/i);
  const authorized = await privateAccess(request("/assets/hero.webp", { headers: { Cookie: cookiePair(cookie) } }), context);
  assert.equal(authorized.status, 200);
  assert.equal(await authorized.text(), "protected fixture content");
  assert.equal(authorized.headers.get("Cache-Control"), "private, no-store");
  assert.equal(authorized.headers.get("X-Robots-Tag"), "noindex, nofollow, noarchive");
  assert.equal(forwards, 1);
});

test("tampering, duplicate cookies, rotation and a different hostname cannot authorize a session", async () => {
  const cookie = cookiePair(await createSessionCookie(fixturePassword, origin));
  const last = cookie.at(-1);
  const tampered = cookie.slice(0, -1) + (last === "a" ? "b" : "a");
  for (const bad of [tampered, `${cookie}; ${cookie}`, `${SESSION_COOKIE}=invalid`]) {
    const result = await privateAccess(request("/", { headers: { Cookie: bad } }), context);
    assert.equal(result.status, 401);
  }
  const anotherHost = request("/", { headers: { Cookie: cookie } }, "https://herelys-vitrine.netlify.app");
  assert.equal(await hasPrivateSession(anotherHost, fixturePassword), false);
  fixture.HERITAGE_PRIVATE_PASSWORD = "another-local-fixture";
  assert.equal((await privateAccess(request("/", { headers: { Cookie: cookie } }), context)).status, 401);
  assert.equal(forwards, 0);
});

test("sessions expire at eight hours and unsupported tokens are rejected", async () => {
  const created = 1_800_000_000_000;
  const cookie = cookiePair(await createSessionCookie(fixturePassword, origin, created));
  const req = request("/", { headers: { Cookie: cookie } });
  assert.equal(await hasPrivateSession(req, fixturePassword, created + SESSION_SECONDS * 1000 - 1000), true);
  assert.equal(await hasPrivateSession(req, fixturePassword, created + SESSION_SECONDS * 1000), false);
  assert.equal(await hasPrivateSession(req, "", created), false);
});

test("cross-origin requests, unsupported methods and plaintext POSTs cannot authenticate", async () => {
  const foreign = await privateInvitation(submission(fixturePassword, { headers: { Origin: "https://app.herelys.com" } }));
  assert.equal(foreign.status, 403);
  assert.equal(foreign.headers.get("Set-Cookie"), null);
  assert.equal((await privateInvitation(submission(fixturePassword, { headers: {} }))).status, 403);
  assert.equal((await privateInvitation(request(INVITATION_PATH))).status, 404);
  const http = request(INVITATION_PATH, { method: "POST", headers: { Origin: "http://herelys.com" }, body: new URLSearchParams({ password: fixturePassword }) }, "http://herelys.com");
  assert.equal((await privateAccess(http, context)).status, 403);
  assert.equal((await privateInvitation(http)).status, 403);
  const httpGet = await privateAccess(request("/", {}, "http://herelys.com"), context);
  assert.equal(httpGet.status, 308);
  assert.equal(httpGet.headers.get("Location"), origin + "/");
});

test("malformed, duplicated or oversized credential data is refused", async () => {
  for (const body of [
    new URLSearchParams(),
    new URLSearchParams([["password", fixturePassword], ["password", fixturePassword]]),
    new URLSearchParams({ password: fixturePassword, other: "extra" }),
    new URLSearchParams({ password: "x".repeat(513) }),
    new URLSearchParams({ password: "x".repeat(5000) }),
  ]) {
    const response = await privateInvitation(submission(fixturePassword, { body }));
    assert.equal(response.status, 401);
    assert.equal(response.headers.get("Set-Cookie"), null);
  }
  const json = await privateInvitation(submission(fixturePassword, {
    body: JSON.stringify({ password: fixturePassword }),
    headers: { Origin: origin, "Content-Type": "application/json" },
  }));
  assert.equal(json.status, 401);
  assert.equal(json.headers.get("Set-Cookie"), null);
});

test("public memorials redirect with 302 even if the private secret is missing, for GET and HEAD", async () => {
  fixture = {};
  for (const method of ["GET", "HEAD"]) {
    for (const path of ["/hommage/95bd2601eac8", "/hommage/test-slug_1/", "/hommage/slug?token=discarded"]) {
      const req = request(path, { method });
      const response = await privateAccess(req, context);
      assert.equal(response.status, 302);
      const url = new URL(response.headers.get("Location"));
      assert.equal(url.origin, "https://app.herelys.com");
      assert.equal(url.pathname, new URL(req.url).pathname.replace(/\/$/, ""));
      assert.equal(url.search, "");
      assert.equal(forwards, 0);
      assert.equal(response.headers.get("Set-Cookie"), null);
    }
  }
});

test("only one bounded safe slug can be redirected, not path variants or unsafe methods", async () => {
  for (const path of [
    "/hommage", "/hommage/", "/hommage//slug", "/hommage/slug/extra",
    "/hommage/slug.css", "/hommage/%73lug", "/hommage/sl%2Fug",
    "/hommage/slug%5Cextra", "/Hommage/slug", "/hommage/a%3Fb",
    "/hommage/" + "a".repeat(129), "/app/hommage/slug", "/assets/slug",
  ]) {
    assert.equal(publicMemorialLocation(new URL(path, origin), "GET"), null, path);
    const response = await privateAccess(request(path), context);
    assert.equal(response.status, 401, path);
    assert.equal(response.headers.get("Location"), null);
  }
  assert.equal(publicMemorialLocation(new URL("/hommage/slug", origin), "POST"), null);
});

test("Builder links retain their routes on the agreed application domain", async () => {
  delete process.env.NEXT_PUBLIC_HERITAGE_BUILDER_ORIGIN;
  const links = await import("../components/heritage/heritage-links.js");
  assert.equal(links.BUILDER_CREATE_URL, "https://app.herelys.com/creer");
  assert.equal(links.BUILDER_LOGIN_URL, "https://app.herelys.com/login");
  assert.equal(links.BUILDER_OWNER_URL, "https://app.herelys.com/owner");
});
