// Only published memorial paths are exempt from the private showcase gate.
// The application remains responsible for confirming the slug is public.
export const INVITATION_PATH = "/_heritage/invitation";

export function publicMemorialLocation(url, method) {
  if (method !== "GET" && method !== "HEAD") return null;
  const match = /^\/hommage\/([A-Za-z0-9_-]{1,128})\/?$/.exec(url.pathname);
  if (!match) return null;
  return new URL(`/hommage/${match[1]}`, "https://app.herelys.com");
}
