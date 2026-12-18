# Keprivo: free offline Android vault app

**Website and download: https://keprivo.github.io**

Keprivo is a free, fully offline Android vault for your IDs, cards, policies, travel documents and emergency details. Everything is encrypted on your phone. The app has no internet permission, no accounts and no tracking.

[**Download the app**](https://keprivo.github.io/#download) · [Privacy policy](https://keprivo.github.io/privacy.html) · [Terms of use](https://keprivo.github.io/terms.html) · [Watch the videos](https://keprivo.github.io/#watch)

## What Keprivo does
- Keep IDs, cards, bank details, insurance policies, vehicle papers and more in one private place.
- Attach photos, PDFs and documents to any record (up to 10 MB each). Attachments are encrypted too.
- Get reminders before a document expires.
- Show an Emergency (ICE) card on the lock screen, if you choose to.
- Unlock with a PIN or your fingerprint.
- Export an encrypted `.svault` backup and restore it on a new phone with your own passphrase.
- Available in English, Hindi (हिन्दी) and Telugu (తెలుగు).

## Install
Keprivo is distributed as an APK for now (Android 6.0 and above). Download it from the website, open the file, and allow installs from your browser or file manager when Android asks. A Google Play release is planned.

## Support the project
Keprivo is free. If it helps you, you can donate from the app (Me, then Support Keprivo) or from the [website](https://keprivo.github.io/#donate). Donations are voluntary and non-refundable.

## About this repository
This repository contains only the website that is published at https://keprivo.github.io. The app's source code is not part of it.

Copyright (c) 2026 Keprivo. All rights reserved. See [LICENSE](LICENSE).

## Updating the website (maintainer notes)
- Preview locally: `python -m http.server 8765`, then open http://127.0.0.1:8765
- New app release: replace `downloads/Keprivo.apk`, then update the version, size and SHA-256 in the Download section of `index.html` (`certutil -hashfile downloads\Keprivo.apk SHA256`).
- Libraries are vendored in `vendor/` (GSAP, Lenis; no CDN). Font: Plus Jakarta Sans (SIL OFL).
