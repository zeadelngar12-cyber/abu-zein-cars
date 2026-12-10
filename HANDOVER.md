# Handover — Auto Abu Zein Cars (أوتو أبو زين للعربيات)

Arabic RTL, mobile-first static site for a used-car showroom, plus a small admin panel backed by Supabase.

## Repo and live URLs

- Repo: https://github.com/zeadelngar12-cyber/abu-zein-cars (public)
- Site: https://zeadelngar12-cyber.github.io/abu-zein-cars/
- Admin: https://zeadelngar12-cyber.github.io/abu-zein-cars/admin.html
- Hosting: GitHub Pages, serving `main` from the repo root. `.nojekyll` is present, no build step.

**How a deploy is made.** Commit on `main` and push to the repo; Pages rebuilds in about 30–60 seconds. Asset URLs carry a cache-busting version (`assets/app.js?v=20261207r`) in `index.html`, `car.html` and `admin.html`. Bump that suffix in all three files whenever a CSS/JS asset changes, otherwise browsers keep serving the old file.

Pushing from an agent box used the token described below; a human can push with their own GitHub credentials.

## Supabase

- Project ref: `lgoizgxbirktrxjqjizb` (project name `captain-gym`, org "Captain Gym", owner account zeadelngar12@gmail.com)
- REST base: `https://lgoizgxbirktrxjqjizb.supabase.co`
- The browser-side key is the project's publishable (anon) key, kept in `assets/config.js`. It is public by design; all protection comes from row-level security and storage policies.

### Tables

`public.shop` — one row, `id = 1`. Columns: `name`, `tagline`, `intro`, `phone`, `whatsapp`, `address`, `hours`, `maps_query`, `logo_url`, `hero_url`, `hero_video_url`, `hero_poster_url`, `facebook_url`, `instagram_url`, `messenger_url`, `twitter_url`, `tiktok_url`, `youtube_url`, `whatsapp_url`, `updated_at`.

`public.cars` — one row per car. Columns: `id` (uuid), `name`, `year`, `price`, `mileage`, `transmission`, `fuel`, `color`, `status`, `brand`, `condition` (`used` / `new`), `photos` (text[]), `docs` (text[] — storage paths, see below), `docs_public` (bool, default false), `videos` (text[], max 2), `primary_video` (text — one of `videos`, or null), `inspection` (jsonb: summary, date, items[]), `rating` (jsonb: overall, verdict, breakdown[]), `is_hidden`, `sort_order`, `created_at`, `updated_at`.

RLS: `shop` and `cars` are publicly readable (the site reads them with the anon key). Writes happen from the admin panel while signed in.

`schema.sql` at the repo root documents both tables, the `docs_public` column and the storage policies.

### Storage buckets

- `cars` — public. Car photos and per-car videos. Files land under `cars/…`.
- `shop` — public. Shop logo, hero image, hero video, hero poster.
- `car-docs` — **private**, 10 MB per file. Car documents (registration, ownership papers). `cars.docs` stores the object path (`docs/…`), not a URL. Policies:
  - `car_docs_admin_rw`: only the owner's account (matched on the admin email in the JWT) can upload, list or delete.
  - `car_docs_approved_read`: the anon role may create a signed link only for objects referenced by a car row with `docs_public = true` and `is_hidden = false`.

The public car page turns approved document paths into one-hour signed links at render time. Anything not approved never reaches a visitor's browser, and the plain public URL for that bucket does not serve files.

## How the admin authenticates

Supabase email/password auth against the project, single user, signed in from the form on `admin.html`.

- Email: `zeadelngar12+abuzein@gmail.com` — the `car-docs` storage policy is limited to this exact address, so changing the admin account also means updating that policy.
- Password: **not in this repo**. It is stored in the password vault entry named "Abu Zein Cars admin". The owner can change it from the password box in the panel settings.

## GitHub token

One fine-grained personal access token, named `abu-zein-deploy`, scope `public_repo` only, used for pushes from the agent box (kept at `/tmp/tok` during the build). It is **not** in the repo.

**It must be revoked when the site is handed to the showroom owner**, and the account's token list confirmed empty afterwards.

## Features and where they live

- **Public home page** (`index.html`, `assets/app.js`, `assets/style.css`): hero with intro and contact buttons, filter/search bar, car grid, contact card, social links in the footer.
- **Car detail page** (`car.html`, `renderDetail` in `app.js`): gallery, specs, inspection report, personal rating out of 5 with verdict and breakdown bars, documents (when approved), sticky "كلمني عن العربية دي" WhatsApp bar.
- **Filters and search** (`applyFilters`, `renderBrandChips`, `renderCondChips` in `app.js`): brand chips, condition chips, text search, advanced panel (year range, price range, transmission), sorting. Price and year bounds are derived from the loaded data.
- **3D styling** (`assets/3d.js`, `assets/3d.css`): layered depth, tilt and parallax on cards, panels and the hero. Respects `prefers-reduced-motion`.
- **Hero video** (`renderHeroVideo` in `app.js`): the owner's clip is portrait 9:16, so on wide screens it renders as a contained panel over a blurred copy of the same clip. Falls back to the still hero image on reduced motion, save-data, 2G, or playback error.
- **Per-car videos**: uploaded in the admin (max 2), shown in a section on the car page.
- **Primary media** (`primary_video`, radio group "إيه اللي يظهر كبير في أول صفحة العربية؟" in `admin.js`, used in `renderDetail`): picks the photo or video 1/2 for the big slot at the top of the car page. The first photo is used as the video poster. Falls back to the photo on the same conditions as the hero video, and clicking a thumbnail swaps back to photos.
- **Demo mode** (`DEMO` in `app.js`): `?demo=1` in the URL or `AZ_CONFIG.demo = true` in `assets/config.js` shows the sample cars from `data/cars.js` behind a red "نسخة تجريبية" banner. Outside demo mode the sample array is emptied at startup, so samples can never stand in for real stock: if the live data fails, the grid shows an Arabic error with WhatsApp, call and reload buttons instead.
- **Admin panel** (`admin.html`, `assets/admin.js`, `assets/admin.css`): sign in, car list with edit/hide/delete, car editor (photos, videos, primary media, documents plus the `docs_public` switch, inspection items, rating and verdict, brand, condition, price, mileage, status, sort order), shop settings (logo, hero image, hero video, poster, contact details, social links), password change.
- **Stock counters** (`renderStats` in `admin.js`, `.stats` in `admin.css`): three numbers at the top of the cars tab, total cars / cars added in the last 7 days / cars with at least one inspection item marked ملاحظة or محتاج تصليح (`hasIssues` in `admin.js`; a car with no inspection items at all is left out of that count). The window is `RECENT_DAYS` in `admin.js`; it counts from `cars.created_at` (falling back to `updated_at`). Hidden cars stay in the total, and a muted line under the counters says how many are hidden. Each card is a button: tapping it filters the list below to those cars (`state.filter` in `admin.js`), tapping the same card again goes back to all. The card counts always show the real totals, never the filtered ones.
- **Documents** (`signDocPath` in `app.js`, `uploadDoc` / `docPreview` in `admin.js`): uploaded to the private `car-docs` bucket; previewed in the panel and shown publicly only through one-hour signed links, and only when the per-car switch is on.

## Languages (Arabic / English)

The site is bilingual through one layer, `assets/i18n.js`, with no changes to the data:

- `D` and `D_ADMIN` hold the Arabic → English dictionary (keys are the exact Arabic strings as they appear in the page), `P` holds patterns for text that carries numbers or data (prices, counts, toast messages, WhatsApp messages).
- On load it walks the page, translates text nodes and the `placeholder` / `title` / `aria-label` / `alt` attributes, and remembers every original so the toggle can restore it. A `MutationObserver` translates anything rendered later, which is why the admin's dynamic panels and toasts are covered.
- `AZ_I18N.s(str)` translates a string from JavaScript; it is used for the WhatsApp message text in `app.js` (`waLink`) and the delete confirmation in `admin.js`.
- Default language: **English on the public pages** (`index.html`, `car.html`), **Arabic on `admin.html`** (the owner's own tool). The choice is saved in `localStorage` under `az_lang` and applies to every page afterwards; `?lang=en` / `?lang=ar` overrides it.
- The toggle button is `<button data-lang-toggle>` in the header of all three pages; anything marked `data-no-i18n` is skipped. Its `aria-label` follows the current language.
- When the language changes, `app.js` re-renders the shop basics, the car grid and the car detail (listening for the `az:lang` event). That is what keeps links that carry wording, like the WhatsApp message, in the language the visitor is reading. The filter inputs are bound once only, so the re-render cannot double-bind them.
- **Car data stays as entered**: names, brands, colours, verdicts, inspection labels and notes are the owner's own Arabic text and are never machine-translated. Only the fixed vocabularies (transmission, fuel, status, condition, colours, inspection status) and the current showroom tagline/hours/intro have display translations in the dictionary, keyed on their exact current wording; if he edits that text it falls back to Arabic until a new entry is added.

## Still open

- **Real content from the owner**: the three cars are demo data with placeholder photos. Phone and WhatsApp are still `01000000000` / `201000000000` and the address is empty; he fills these in from the admin panel.
- **Desktop main photo height**: on wide screens the main car photo fills the first screen. Capping it at about 520px was offered and is waiting on his answer; nothing was changed.
- **Colour filter**: built but deliberately not deployed. It sits on the local branch `wip/colour-filter` (not on `main`).

## Most likely to break

1. **Asset versions.** Forget to bump `?v=` in the three HTML files and the browser keeps the old CSS/JS, so changes look like they did not apply.
2. **The public car query.** `PUBLIC_CAR_COLS` in `app.js` lists the columns the public page reads, and deliberately leaves out `docs` so unapproved document paths never reach a visitor. Adding a new column to `cars` means adding it there too, and putting `docs` back in that list would expose documents that were never approved.
3. **The document policies.** `car_docs_admin_rw` matches the admin's email exactly. Change the admin account (or its email) and document upload and preview stop working until the policy is updated.

Also worth knowing: `primary_video` must be one of the entries in `videos`. The admin clears the choice when the selected video is deleted, but editing the row by hand can leave a dangling value, and the car page would then fall back to the photo.
