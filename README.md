# Aip: Ardena Investor Portal

One portal with two roles, investors and admins, running on the opabackend Aip API. Panels show a loader while a page's data is fetched, and an empty state when there is none.

**Official address: https://aip.ardena.co.ke**

## Open it

Serve the folder from any static server, for example `npx serve .`, and open it. The API allows requests from `https://aip.ardena.co.ke`; for local work, add your local origin to the backend's CORS list or point the portal at a local opabackend.

The API base defaults to `https://api.ardena.xyz/api/v1`. To use another one, set it before the scripts load in `index.html`:

```html
<script>window.AIP_API_BASE = 'http://localhost:8000/api/v1'</script>
```

## Backend

- [docs/BACKEND.md](docs/BACKEND.md): what opabackend needs (tables, sign-in, roles, storage, jobs).
- [docs/API.md](docs/API.md): every endpoint the portal calls, page by page.

There is one sign-in form. The backend decides the role from the account: Ardena admins sign in with their existing Ardena admin login, investors with their invitation account.

## Deploy

Aip is static files, so any static host works (Vercel, Netlify, Cloudflare Pages). Point the `aip` record on ardena.co.ke at the host and serve the repository root. Pages carry `noindex, nofollow`, so search engines will not list it.

## Sign in

- Email and password (`POST /aip/auth/login`), then the six-digit code (`POST /aip/auth/verify-otp`). The response says whether the account is an admin or an investor.
- Admins use their Ardena admin login. What they can see and do comes from their Aip role (`GET /aip/me` permissions); menu items they can't use are hidden.
- Investors join from the invitation email (`#/invitation/<token>`), where they set a password. Forgotten passwords use `#/reset-password/<token>`.
- The token is kept in `sessionStorage`, so closing the tab signs out. A 401 from the API signs out with a message.

## Project layout

```
index.html                 page shell and script order
css/
  base.css                 design tokens, reset, utilities
  layout.css               sign-in, sidebar, top bar, page heads, grids
  components.css           buttons, panels, tables, tags, forms, drawer, toast
  controls.css             custom dropdown, date picker, file picker, calendar
  charts.css               chart marks, legends, tooltip
js/
  data.js                  the data store (starts empty) and fixed config: stages, role mapping
  core/util.js             namespace, state, formatting, registries
  core/api.js              API client: token, JSON, uploads, downloads, errors
  core/load.js             per-page loaders: call the API, convert cents and percentages, fill Aip.D
  core/ui.js               panels, tables, fields, toast, drawer, form drawer
  core/controls.js         custom dropdown, date picker and month calendar
  core/charts.js           chart primitives: line, columns, parts, bars, sparkline, tooltip
  shared/insights.js       ready-made charts built from the data, reused across pages
  shared/                  screens used by both roles (reporting, documents, meetings, messages)
  views/investor/*.js      one file per investor page
  views/admin/*.js         one file per admin page
  views/login.js           sign in, two-step code, invitation and password reset
  nav.js                   sidebar menus and badge counts
  app.js                   shell, router, event wiring (loaded last)
```

## How the code fits together

Every file adds to one global object, `Aip`:

- `Aip.page(role, id, { title, render(param) })` registers a page. `render` returns HTML.
- `Aip.action(name, fn)` handles clicks on any element with `data-action="name"`.
- `Aip.onSubmit(name, fn)` handles forms with `data-form="name"`.
- `Aip.ctl.select({ id, options, value })` and `Aip.ctl.date({ id, value })` render the custom dropdown and date picker. Read the value from the hidden input `#id`; point the label at `id-btn`.
- `Aip.ui.toolbar(html)` puts a page's buttons in the top bar beside its title. Pages have no heading of their own; each starts with KPIs (`Aip.ui.stats`) or charts.
- `Aip.refresh()` redraws the current page without scrolling. `Aip.reload()` fetches its data again first; call it after a change.
- `Aip.api.get/post/put/patch/del/upload/download` call the backend. `Aip.run(button, fn, doneMessage)` disables the button while it runs and shows the error or the message.
- `Aip.ui.formDrawer(title, sub, fields, submitLabel, onSubmit)` opens a form; `onSubmit(values)` is awaited, and its return value is shown as a toast.
- Money from the API is in KES cents and percentages are 0 to 100. `core/load.js` converts them to shillings and fractions; forms multiply by 100 before sending.

### Charts and themes

- Charts use the series colours `--s1` to `--s6` in `css/base.css`. They were checked for colour-vision deficiency on both the light and dark surfaces; keep the order if you change them.
- Light and dark mode are two token blocks in `css/base.css`. The moon and sun button in the top bar switches between them and remembers the choice; the first visit follows the device setting.

### Add a page

1. Create `js/views/<investor|admin>/<name>.js` and call `Aip.page(...)`.
2. Add its `<script>` tag to `index.html` with the other pages.
3. Add a loader for it in `js/core/load.js`.
4. Add a line to the menu in `js/nav.js`, with the permission that shows it to admins.

## Screens

**Investor:** Overview, My holding, Documents, Updates, Company metrics, Use of funds, Financials, Meetings and votes (calendar included), Messages, Profile and security.

**Admin:** Dashboard, Enquiry pipeline, Investors, Company register (BRS and BOF1), Rounds and cap table, KYC and filings, Updates (with composer), Metrics (draft to verified), Use of funds, Financials, Documents, Meetings and votes (calendar included), Messages, Team and roles, Audit log, Portal settings.

## Before going live

- Register the processing with the ODPC and cover investor data in the privacy notice.
- Have the advocate review the voting, notice and filing rules shown in the portal.

## How data loads

`Aip.load(role, route, param)` in `js/core/load.js` runs whenever a page opens. It calls the endpoints in [docs/API.md](docs/API.md) and writes the results into `Aip.D`, then refreshes the signed-in user, sidebar counts and notifications. While it is pending, every panel shows the loader (`<span class="loader"></span>`); when it settles the page renders again with the data, or with its empty states. Endpoints an admin's role can't call come back empty and the page says so.
