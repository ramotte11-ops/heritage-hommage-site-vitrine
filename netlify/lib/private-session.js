// The existing Netlify secret is the only credential. Session tokens never
// contain the password and are valid only on the host that issued them.
export const SESSION_COOKIE = "__Host-heritage_invitation";
export const SESSION_SECONDS = 8 * 60 * 60;

const encoder = new TextEncoder();
const privateHeaders = {
  "Cache-Control": "private, no-store",
  "CDN-Cache-Control": "no-store",
  "Netlify-CDN-Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
};

export function readPassword() {
  try {
    if (typeof Netlify !== "undefined" && Netlify.env) {
      return Netlify.env.get("HERITAGE_PRIVATE_PASSWORD");
    }
  } catch {
    return undefined;
  }
  return globalThis.process?.env?.HERITAGE_PRIVATE_PASSWORD;
}

export function safeEqual(a, b) {
  const x = encoder.encode(a);
  const y = encoder.encode(b);
  let diff = x.length ^ y.length;
  const length = Math.max(x.length, y.length);
  for (let i = 0; i < length; i += 1) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

function hex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function signatureBytes(signature) {
  return Uint8Array.from(signature.match(/.{2}/g), (byte) => Number.parseInt(byte, 16));
}

async function signingKey(password) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode("HERITAGE invitation session v1\0" + password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

function signedMessage(origin, payload) {
  return encoder.encode(origin + "\n" + payload);
}

export async function createSessionCookie(password, origin, now = Date.now()) {
  const expiry = Math.floor(now / 1000) + SESSION_SECONDS;
  const nonce = hex(crypto.getRandomValues(new Uint8Array(16)));
  const payload = `v1.${expiry}.${nonce}`;
  const signature = await crypto.subtle.sign(
    "HMAC", await signingKey(password), signedMessage(origin, payload),
  );
  const token = `${payload}.${hex(new Uint8Array(signature))}`;
  return `${SESSION_COOKIE}=${token}; Path=/; Max-Age=${SESSION_SECONDS}; Secure; HttpOnly; SameSite=Lax`;
}

function readCookie(request) {
  const cookies = (request.headers.get("cookie") ?? "").split(";");
  const values = cookies
    .map((cookie) => cookie.trim())
    .filter((cookie) => cookie.startsWith(SESSION_COOKIE + "="));
  return values.length === 1 ? values[0].slice(SESSION_COOKIE.length + 1) : null;
}

export async function hasPrivateSession(request, password, now = Date.now()) {
  if (!password) return false;
  const token = readCookie(request);
  if (!token) return false;
  const match = /^(v1\.([1-9]\d{0,11})\.[a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token);
  if (!match) return false;
  const expiry = Number(match[2]);
  const time = Math.floor(now / 1000);
  if (!Number.isSafeInteger(expiry) || expiry <= time || expiry > time + SESSION_SECONDS + 60) {
    return false;
  }
  try {
    return await crypto.subtle.verify(
      "HMAC",
      await signingKey(password),
      signatureBytes(match[3]),
      signedMessage(new URL(request.url).origin, match[1]),
    );
  } catch {
    return false;
  }
}

export function privateResponse(body, { status = 200, headers = {}, statusText } = {}) {
  const resultHeaders = new Headers(headers);
  for (const [name, value] of Object.entries(privateHeaders)) resultHeaders.set(name, value);
  return new Response(body, { status, statusText, headers: resultHeaders });
}

export function privateText(message, status, method = "GET") {
  return privateResponse(method === "HEAD" ? null : message, {
    status,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
