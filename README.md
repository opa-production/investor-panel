# Aip: Ardena Investor Portal

One portal with two roles, investors and admins. The frontend ships with no data: every page shows an empty state until the backend is connected, and panels show a loader while a page's data is being fetched. Nothing you do is saved after a reload yet.

**Official address: https://aip.ardena.co.ke**

## Open it

Double-click `index.html`. No install and no server are needed.

## Backend

- [docs/BACKEND.md](docs/BACKEND.md): what opabackend needs (tables, sign-in, roles, storage, jobs).
- [docs/API.md](docs/API.md): every endpoint the portal calls, page by page.

There is one sign-in form. The backend decides the role from the account: Ardena admins sign in with their existing Ardena admin login, investors with their invitation account.

## Deploy

Aip is static files, so any static host works (Vercel, Netlify, Cloudflare Pages). Point the `aip` record on ardena.co.ke at the host and serve the repository root. Pages carry `noindex, nofollow`, so search engines will not list it.

## Sign in

- Sign-in is not wired to the backend yet. Any email and password work; an `@ardena.co.ke` email opens the admin side.
- On the code step, enter any six digits, for example `123456`.
- An admin can use **View as investor** to see exactly what investors see. Sign out to switch back.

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
  core/ui.js               panels, tables, fields, toast, drawer, form drawer
  core/controls.js         custom dropdown, date picker and month calendar
  core/charts.js           chart primitives: line, columns, parts, bars, sparkline, tooltip
  shared/insights.js       ready-made charts built from the data, reused across pages
  shared/                  screens used by both roles (reporting, documents, meetings, messages)
  views/investor/*.js      one file per investor page
  views/admin/*.js         one file per admin page
  views/login.js           sign in and two-step code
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
- `Aip.refresh()` redraws the current page without scrolling.

### Charts and themes

- Charts use the series colours `--s1` to `--s6` in `css/base.css`. They were checked for colour-vision deficiency on both the light and dark surfaces; keep the order if you change them.
- Light and dark mode are two token blocks in `css/base.css`. The moon and sun button in the top bar switches between them and remembers the choice; the first visit follows the device setting.

### Add a page

1. Create `js/views/<investor|admin>/<name>.js` and call `Aip.page(...)`.
2. Add its `<script>` tag to `index.html` with the other pages.
3. Add a line to the menu in `js/nav.js`.

## Screens

**Investor:** Overview, My holding, Documents, Updates, Company metrics, Use of funds, Financials, Meetings and votes (calendar included), Messages, Profile and security.

**Admin:** Dashboard, Enquiry pipeline, Investors, Rounds and cap table, KYC and filings, Updates (with composer), Metrics (draft to verified), Use of funds, Financials, Documents, Meetings and votes (calendar included), Messages, Team and roles, Audit log, Portal settings.

## Before building it for real

- Real authentication with enforced two-step sign-in, and role checks on the server, not in the browser.
- Store KYC files and investor documents encrypted, with access logged.
- Register the processing with the ODPC and cover investor data in the privacy notice.
- Have the advocate review the voting, notice and filing rules shown here. The dates and rules in the mockup are examples.

## Connecting the backend

`Aip.load(role, route, param)` in `js/app.js` runs whenever a page opens. Replace it with calls to the endpoints in [docs/API.md](docs/API.md) and write the results into `Aip.D`. While its promise is pending, every panel on the page shows the loader (`<span class="loader"></span>`); when it settles the page renders again with the data, or with its empty states if there is none.
