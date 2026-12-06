# M.R.-Gen-C Psychiatry — Responsive Website

## Run

Install dependencies with `npm ci`, then run `npm run dev` to start Vite. Run `npm run build` to type-check the TypeScript and create the production site in `www/`; use `npm run preview` to serve that build locally. Node.js 20.19 or newer is required.

## Frontend structure

The Vite entry point is `src/main.ts`. It imports the existing design tokens and stylesheet and initializes the app features. TypeScript modules are organized by responsibility:

- `src/state/` contains application state.
- `src/features/` contains user-facing behavior such as navigation.
- `src/shared/` contains reusable DOM helpers.
- Add `src/services/` when the app has a real API boundary; avoid inventing a network layer for this static site.

### Migration sequence

1. Keep `index.html` as the SPA shell; Vite loads `src/main.ts` as an ES module.
2. Move one behavior at a time from the old script into `src/features/`, putting shared state in `src/state/` and reusable selectors in `src/shared/`.
3. Keep network code in `src/services/` only when there is a real backend/API to call.
4. Confirm each feature against the existing HTML before removing its legacy implementation. The current navigation and copyright behavior are now in TypeScript; `script.js` is retained unchanged but is no longer loaded by the HTML.
5. Run `npm run build` for strict type-checking and bundling, then `npm run preview` to verify the built site and nested iframe assets.

The static-copy plugin keeps the existing root `assets/`, `embeds/`, and site metadata at their current URLs. New static folders should be added to `pathsToCopy` in `vite.config.ts`. `base: "./"` keeps built bundles and assets resolvable when deployed below a domain root.

## Asset and image performance

`vite-plugin-image-optimizer` compresses WebP/JPEG assets emitted by Vite; the static-copy build hook applies the same Sharp settings to copied legacy assets used by the standalone iframe pages. Both paths use quality 92, retain image dimensions, and keep the original encoding when compression would increase file size. Source files are never modified.

The home hero CSS backgrounds have media-specific high-priority preloads. Other route hero pictures declare intrinsic dimensions and native lazy loading. Mark newly inserted, non-critical images with `data-lazy`; `src/utils/lazyImages.ts` applies native lazy loading and async decoding during app initialization.

## Capacitor safe areas and platform helpers

The viewport uses `viewport-fit=cover`; safe-area CSS variables pad the sticky header, fixed mobile navigation, and footer for notches and home indicators. Pinch zoom remains enabled for accessibility rather than setting `user-scalable=no` or `maximum-scale=1`. `src/main.ts` adds the detected platform to the root element as `data-platform` and toggles `is-native`, which can be used for native-only layout adjustments.

`src/utils/platform.ts` wraps Capacitor platform detection. Its haptics helper lazy-loads `@capacitor/haptics`, returns `false` on web, and propagates native plugin errors so callers can handle them explicitly.

## Tauri desktop packaging

Run `npx tauri dev` to launch the desktop app in development. Run `npx tauri build` to create a production bundle; Tauri packages the Vite output in `www/`. The Rust opener plugin routes Headway appointment and email links to the system's default apps without editing the site files.

## PWA and Capacitor packaging

The root `manifest.webmanifest` and icon files support browser installation. To generate native projects, install Capacitor and build the web assets:

```powershell
npm install @capacitor/core @capacitor/android @capacitor/ios
npm install --save-dev @capacitor/cli
npm run build
npx cap add android
npx cap add ios
npx cap sync
```

After site changes, run `npm run build` followed by `npx cap sync`. Android builds require Android Studio and the Android SDK. Building/signing the iOS app requires macOS and Xcode.

## Docker deployment

Build the static site and Nginx image with `docker build -t mr-gen-c-psychiatry .`, then run it with `docker run --rm -p 8080:80 mr-gen-c-psychiatry`. The Dockerfile uses Node 22 to match the package engine requirement and a BuildKit npm cache; dependency installation remains cached until a package manifest changes. Nginx serves the SPA fallback, returns 404 for missing static files, keeps HTML and manifests uncacheable, and gives fingerprinted Vite assets immutable one-year caching.

## What is included

All seven hash-routed pages, How Care Works, and the redesigned Contact page. The Conditions explorer and Self Check load on demand from standalone files in `embeds/`; official branding and artwork are served as optimized files from `assets/`.

## Contact form behavior

This is a static HTML site with no message-receiving backend. The form validates entered fields and opens the visitor's configured email application with a draft; the visitor must press Send in that application. If no mail application opens, use the **Copy inquiry instead** fallback. Do not submit medical or other sensitive information via general email.

## Appointments

Booking links go to https://care.headway.co/providers/micah-craig in a separate tab. No payment is collected by this site.

## Important

Review clinical descriptions and contact availability with the practice before public launch. Browser testing results are documented separately; no website is deployed by this ZIP.


## Image delivery and SEO

Photographic assets and logos are external WebP files in `assets/`; decorative SVG artwork is also externalized. Image elements include intrinsic dimensions, and below-the-fold images load lazily. Open Graph and Twitter preview metadata plus MedicalBusiness/MedicalOrganization JSON-LD are included. Set the deployed website domain in the social image and schema URLs before publishing; the archive did not include a public site URL or a verified street address/service area.
