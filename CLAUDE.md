# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Custom pfSense Captive Portal pages for Roi Et Vocational College (RVC, วิทยาลัยอาชีวศึกษาร้อยเอ็ด). Static HTML/CSS/JS with no build step, package manager, linter or tests. User-facing text is Thai (UTF-8).

The pages are deployed by hand to the `rvc` zone on the college pfSense CE firewall, under Services > Captive Portal > rvc: assets in the File Manager tab (`services_captiveportal_filemanager.php?zone=rvc`), the three `.htm` pages in the Configuration tab. Editing files here does not change the live portal.

Preview through XAMPP at `http://localhost/rvc.captiveportal/portal.htm` (also `error.htm`, `logout.htm`). pfSense placeholders are not substituted locally, so login and logout only work once the pages are on the firewall.

## Pages and the pfSense contract

Each page is uploaded separately in the captive portal zone settings, and pfSense processes it when serving it:

- `portal.htm` (login): uses `$PORTAL_ACTION$`, `$PORTAL_REDIRURL$` and `$PORTAL_ZONE$`. pfSense expects the field names `auth_user`, `auth_pass`, `redirurl`, `zone`, and the submit button named `accept`; don't rename them. On submit, a small inline script shows a loading overlay while the form posts normally; it blocks double submits and hides the overlay again on `pageshow` (back button). On phones and tablets only, it also enables password-manager autofill and shows a "remember username" checkbox, which stores the username alone in `localStorage` (`rvc_portal_user`). Never store the password there: for students it is their national ID number.
- `error.htm` (failed login): shows a general Thai message, the rejection reason from `$PORTAL_MESSAGE$` (hidden by CSS when empty) and a `history.back()` button.
- `logout.htm` (shown after a successful login, with a disconnect button): uses PHP short echo tags rather than `$PORTAL_*$` placeholders: `$redirurl` (escaped with `htmlspecialchars`), `<?=$logouturl;?>`, `<?=$sessionid;?>`, `<?=$cpzone;?>`. The form must post `logout_id`, `zone` and `logout`.

## Asset rules

- Assets go in the zone's File Manager, which is flat and prefixes every filename with `captiveportal-`. Keep every asset in the repo root with that prefix and reference it by bare filename, including `url()` inside the CSS files.
- The File Manager refuses to upload a file whose name already exists: delete the old one first, or upload under a new name and update the pages (which also avoids stale browser caches).
- Clients have no internet access before login. Bundle everything locally; no CDN scripts, web fonts or external images.
- pfSense caps the File Manager's total size at about 1 MB. The pages use only seven assets, about 280 KB: `captiveportal-rvc2.css`, `captiveportal-glass.js`, `captiveportal-background_1.jpg`, `captiveportal-banner.png`, `captiveportal-favicon.ico`, `captiveportal-maledpan-regular-webfont.woff2` and `captiveportal-terms_of_use.pdf`. The other `captiveportal-*` files in the repo are leftovers from earlier designs and need not be uploaded.

## Things to know when editing

- There is no templating: the head, banner and card markup are duplicated in all three pages, so shared changes must be made in each.
- All styles are in `captiveportal-rvc2.css`, written for these pages alone. Bootstrap, glyphicons and jQuery are not loaded; icons are inline SVG and scripts are plain JavaScript.
- Design: liquid glass panels (`.glass`) over the lake photo, tinted navy, with a maroon main button; both colours come from the college banner. The banner has dark lettering, so it sits on a light plate. The navy tint keeps white text readable over the lights in the photo: check contrast before making it clearer. The Maledpan font has a single weight, so use size and colour for emphasis, not bold.
- `captiveportal-glass.js` (loaded by all three pages) bends the background at each panel's edge with an SVG filter. It runs in Chromium browsers only; Safari, Firefox and a failed load get the plain blurred glass from the CSS, so nothing essential may depend on it.
- In the login form, each `label` and icon comes after its `input` so that the focus styles (`input:focus ~ label`) work. Keep inputs at 16px or larger, or iOS zooms in on focus.
