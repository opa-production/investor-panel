# Aip: Ardena Investor Portal (UI mockup)

A clickable mockup of one portal with two roles, investors and admins. All data is sample data. There is no backend, and nothing you do is saved after a reload.

## Open it

Double-click `index.html`. No install and no server are needed.

## Sign in

- Choose **Investor** or **Admin**. Any email and password work.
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
js/
  data.js                  all sample data
  core/util.js             namespace, state, formatting, registries
  core/ui.js               panels, tables, fields, toast, drawer, form drawer
  core/controls.js         custom dropdown, date picker and month calendar
  core/charts.js           cash chart, budget bars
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
- `Aip.refresh()` redraws the current page without scrolling.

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
