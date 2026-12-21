# Security

PhysicsBench runs entirely in the browser: no server, no accounts, no analytics, nothing uploaded.
An experiment stays on the device, in a saved file, or inside a share link's `#` fragment, which
browsers never send to a server.

## What the page itself guards against

- **A content security policy** (a meta tag in `index.html`, because GitHub Pages cannot send
  headers): the page may load and run only its own files. No inline scripts, nothing from another
  site, no frames, no plugins.
- **No markup built from strings.** `el()` in `js/ui/dom.js` throws on an `html` attribute, drops a
  `javascript:` or `vbscript:` address from a link, and adds `rel="noopener noreferrer"` to links
  that open a new tab — so a share link, a saved file or typed text can never become running code.
- **Everything read back is rebuilt from the defaults.** Storage, share links and project files go
  through `migrate()` in `js/state.js`, which checks and clamps every field rather than merging what
  arrived.
- `tests/security.test.js` and `tests/legal.test.js` check all of this on every test run.

## Reporting a problem

Please report a security problem privately, not in a public issue: use **Report a vulnerability**
on this repository's Security tab (GitHub private vulnerability reporting — switch it on under
Settings > Code security), or the contact on detronics.co.za. You will get an answer within a week,
and a fix ships as soon as it is tested.

## How changes are published

The tests run on every push and pull request (`.github/workflows/test.yml`). GitHub Pages
republishes `main` in about a minute.

## Withdrawing a bad version

1. Revert the change on `main` — or **Settings > Pages > Unpublish site** to take the app down
   entirely. There is no service worker, so every visitor has the fixed files within about ten
   minutes (the Pages cache).
2. If the GitHub account may have been involved: change its password, check two-factor login and
   active sessions, and revoke personal access tokens and deploy keys.
3. Tell the people who use it what happened and what, if anything, they should do (clear the site's
   data, or re-open a project from a saved file).
