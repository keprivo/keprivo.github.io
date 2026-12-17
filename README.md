# Keprivo website

Copyright (c) 2026 Keprivo. All rights reserved. See LICENSE. The app's source code is not part of this repository.

Static site, no build step. Open `index.html` through any web server (a plain double-click works for most of it, but the preloader memory and downloads behave best over http).

Preview locally:

    python -m http.server 8765

then open http://127.0.0.1:8765

## Publish
Upload the whole folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, Vercel). The download button points at `downloads/Keprivo.apk`.

## Updating the app download
1. Build a new release APK.
2. Replace `downloads/Keprivo.apk`.
3. Update the version, size and SHA-256 in the Download section of `index.html`
   (`certutil -hashfile downloads\Keprivo.apk SHA256`).

## Libraries (all vendored in `vendor/`, no CDN)
- GSAP 3.15 with ScrollTrigger and SplitText (GSAP "no charge" standard license, free for commercial use)
- Lenis 1.3 smooth scroll (MIT)
- Custom WebGL fragment shader for the hero background (no library)
- Plus Jakarta Sans (SIL OFL), taken from the app

## Before going public
- Contact email (keprivo.app@gmail.com) is set in index.html, privacy.html and terms.html.
- The phone screenshots contain dummy test data.
