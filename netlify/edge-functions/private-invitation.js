import { INVITATION_PATH } from "../../lib/public-memorial-routing.js";
import { createSessionCookie, privateResponse, privateText, readPassword, safeEqual } from "../lib/private-session.js";
import { invitationPage } from "../lib/invitation-page.js";

const MAX_FORM_BYTES = 4096;

// Netlify enforces the limit before the function, across edge instances.
// Only the login POST is counted; private page and asset loads aren't.
export const config = {
  path: "/_heritage/invitation",
  method: "POST",
  rateLimit: { windowLimit: 8, windowSize: 180, aggregateBy: ["ip", "domain"] },
};

async function readFormPassword(request) {
  const type = (request.headers.get("content-type") ?? "").split(";")[0].trim();
  if (type !== "application/x-www-form-urlencoded" || !request.body) return null;
  const length = Number(request.headers.get("content-length") ?? 0);
  if (!Number.isFinite(length) || length < 0 || length > MAX_FORM_BYTES) return null;

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let bytes = 0;
  let form = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_FORM_BYTES) {
        await reader.cancel();
        return null;
      }
      form += decoder.decode(value, { stream: true });
    }
    form += decoder.decode();
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
  const params = new URLSearchParams(form);
  const passwords = params.getAll("password");
  return passwords.length === 1 && [...params.keys()].length === 1
    && passwords[0].length > 0 && passwords[0].length <= 512 ? passwords[0] : null;
}

export default async function privateInvitation(request) {
  const url = new URL(request.url);
  if (url.pathname !== INVITATION_PATH || request.method !== "POST") {
    return privateText("Page introuvable.", 404, request.method);
  }
  if (url.protocol !== "https:" || request.headers.get("origin") !== url.origin) {
    return privateText("Accès sécurisé requis.", 403, request.method);
  }
  const password = readPassword();
  if (!password) return privateText("Site en préparation.", 503, request.method);

  const submitted = await readFormPassword(request);
  if (submitted === null || !safeEqual(submitted, password)) {
    return invitationPage(true);
  }

  const sessionCookie = await createSessionCookie(password, url.origin);
  return privateResponse(null, {
    status: 303,
    headers: { Location: "/", "Set-Cookie": sessionCookie },
  });
}
