import { INVITATION_PATH } from "../../lib/public-memorial-routing.js";
import { privateResponse } from "./private-session.js";

const html = (failed) => `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex,nofollow,noarchive">
  <meta name="color-scheme" content="dark">
  <title>Votre invitation — HERITAGE Hommage</title>
  <style>
    :root {
      color-scheme: dark;
      --paper: #f5f0e9;
      --gold: #dcaa62;
      --muted: #b6aaa0;
      --border: #514332;
      --background: #090807;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    *, *::before, *::after { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      min-height: 100svh;
      display: grid;
      place-items: center;
      padding: 38px 20px;
      color: var(--paper);
      background: radial-gradient(ellipse at 50% 12%, #21180f 0%, var(--background) 60%);
    }
    main { width: min(100%, 480px); text-align: center; }
    .wordmark {
      margin: 0 0 5px;
      font: normal 31px/1.1 Georgia, "Times New Roman", serif;
      letter-spacing: .18em;
      color: var(--gold);
    }
    .signature {
      margin: 0;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: .35em;
      text-transform: uppercase;
      color: #e8d4b8;
    }
    .panel {
      margin-top: 40px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: #100e0c;
      padding: 44px 40px 42px;
      box-shadow: 0 20px 70px #0005;
    }
    .line {
      height: 1px;
      width: 44px;
      background: var(--gold);
      margin: 0 auto 23px;
    }
    h1 {
      font: normal 31px/1.18 Georgia, "Times New Roman", serif;
      letter-spacing: -.025em;
      margin: 0 0 15px;
    }
    .intro { font-size: 15px; line-height: 1.65; color: var(--muted); margin: 0 auto 30px; max-width: 310px; }
    form { text-align: left; }
    label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
    input {
      display: block; width: 100%; height: 51px;
      border: 1px solid #675743; border-radius: 4px;
      padding: 0 15px; background: #0a0908; color: var(--paper);
      font: inherit; outline-offset: 3px;
    }
    button {
      width: 100%; min-height: 51px; margin-top: 17px;
      border: 1px solid var(--gold); border-radius: 4px;
      background: var(--gold); color: #1c140a;
      font: 600 14px/1.4 system-ui, sans-serif;
      padding: 12px; cursor: pointer; transition: background .15s ease;
    }
    button:hover { background: #f1cf93; }
    input:focus-visible, button:focus-visible { outline: 2px solid #f1cf93; }
    .error { color: #f1b3a5; margin: 10px 0 0; font-size: 13px; line-height: 1.45; }
    .note { margin: 23px 0 0; color: #a99a88; font-size: 12px; line-height: 1.5; }
    @media (max-width: 440px) {
      body { padding: 30px 18px; }
      .wordmark { font-size: 27px; }
      .panel { margin-top: 30px; padding: 35px 23px 32px; }
      h1 { font-size: 28px; }
    }
    @media (prefers-reduced-motion: reduce) { button { transition: none; } }
  </style>
</head>
<body>
  <main>
    <header>
      <p class="wordmark">HERITAGE</p>
      <p class="signature">Hommage</p>
    </header>
    <section class="panel" aria-labelledby="invitation-title">
      <div class="line" aria-hidden="true"></div>
      <h1 id="invitation-title">Votre invitation</h1>
      <p class="intro">Bienvenue. Saisissez votre mot de passe d’invitation pour découvrir la vitrine privée HERITAGE.</p>
      <form method="post" action="${INVITATION_PATH}">
        <label for="password">Mot de passe d’invitation</label>
        <input id="password" name="password" type="password" autocomplete="current-password" maxlength="512" required${failed ? ' aria-invalid="true" aria-describedby="invitation-error"' : ""}>
        ${failed ? '<p class="error" id="invitation-error" role="alert">Ce mot de passe n’a pas été reconnu. Réessayez.</p>' : ""}
        <button type="submit">Découvrir la vitrine</button>
      </form>
      <p class="note">Accès réservé aux personnes invitées.</p>
    </section>
  </main>
</body>
</html>`;

export function invitationPage(failed = false, method = "GET") {
  return privateResponse(method === "HEAD" ? null : html(failed), {
    status: 401,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "same-origin",
      "X-Frame-Options": "DENY",
    },
  });
}
