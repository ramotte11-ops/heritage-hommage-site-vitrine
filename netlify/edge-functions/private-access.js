import { INVITATION_PATH, publicMemorialLocation } from "../../lib/public-memorial-routing.js";
import { hasPrivateSession, privateResponse, privateText, readPassword } from "../lib/private-session.js";
import { invitationPage } from "../lib/invitation-page.js";

// HERITAGE private showcase perimeter: declared on /* in netlify.toml.
// Only the public memorial redirect and the dedicated, rate-limited POST
// can leave this chain without an authenticated invitation session.
export default async function privateAccess(request, context) {
  const url = new URL(request.url);
  const memorial = publicMemorialLocation(url, request.method);
  if (memorial) return Response.redirect(memorial, 302);

  if (url.protocol !== "https:") {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return privateText("Accès sécurisé requis.", 403, request.method);
    }
    url.protocol = "https:";
    return Response.redirect(url, 308);
  }

  const password = readPassword();
  if (!password) return privateText("Site en préparation.", 503, request.method);

  // Rate limiting is declared on the exact POST path in private-invitation.js.
  // Returning undefined lets that Edge handler process the credential.
  if (url.pathname === INVITATION_PATH && request.method === "POST") return;

  if (!(await hasPrivateSession(request, password))) {
    if (request.method === "GET" || request.method === "HEAD") {
      const acceptsPage = request.headers.get("accept")?.includes("text/html");
      if (url.pathname === "/" || url.pathname === INVITATION_PATH || acceptsPage) {
        return invitationPage(false, request.method);
      }
    }
    return privateText("Accès réservé.", 401, request.method);
  }

  const response = await context.next();
  return privateResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}
