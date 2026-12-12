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
- pfSense caps the File Manager's total size at about 1 MB. The files the pages actually use total about 490 KB. These four are no longer referenced and need not be uploaded: `captiveportal-ajax-loader.gif`, `captiveportal-jquery-3.7.1.min.js`, `captiveportal-md5.js`, `captiveportal-username-password_change.pdf`.

## Things to know when editing

- There is no templating: the head, banner and card markup are duplicated in all three pages, so shared changes must be made in each.
- `captiveportal-bootstrap.min.css` is Bootstrap 3 with its `url()` paths edited to the `captiveportal-` names. Replacing it with a stock copy breaks the glyphicons. Site styles are in `captiveportal-rvc.css`.
- Much of `captiveportal-rvc.css` is unused template CSS; the rules written for these pages are in the "หน้าพอร์ทัล RVC" section at the end. The global `input` rule shifts inputs with a `transform`, so icon and button spacing depends on it.
- The pages use plain JavaScript only; jQuery is not loaded.
