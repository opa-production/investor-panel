/* Aip UI building blocks: tags, panels, tables, form fields, toast and the side drawer. */
;(() => {
  const A = window.Aip
  const { esc } = A.f
  const ui = A.ui = {}

  const TAGS = {
    Verified: 'ok', Active: 'ok', Signed: 'ok', Issued: 'ok', Published: 'ok', Passed: 'ok', Done: 'ok', Received: 'ok', Clear: 'ok', Closed: 'ok', Held: 'ok', Audited: 'ok', 'Funds received': 'ok', For: 'ok', Read: 'ok',
    Pending: 'warn', Invited: 'warn', Draft: 'warn', 'In progress': 'warn', 'Sent for signature': 'warn', 'Due diligence': 'warn', 'Documents sent': 'warn',
    Missing: 'bad', Overdue: 'bad', Declined: 'bad', Suspended: 'bad', Against: 'bad',
    Open: 'info', New: 'info', Scheduled: 'info', Upcoming: 'info',
    Contacted: 'purple', 'Management accounts': 'purple',
  }
  ui.tag = (s) => `<span class="tag ${TAGS[s] || ''}">${esc(s)}</span>`
  ui.bar = (v, max, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.min(100, (v / max) * 100).toFixed(1)}%"></i></div>`

  /*
   * Page actions. The page title lives in the top bar, so a page passes its
   * buttons here and they render beside the title. Returns '' so it can sit
   * at the start of a render string.
   */
  ui.toolbar = (html = '') => { A.S.toolbar = html; return '' }

  /* Line icons, no fills. */
  const ICONS = {
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    moon: '<path d="M20.5 14.1A8.5 8.5 0 1 1 9.9 3.5a6.6 6.6 0 0 0 10.6 10.6z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    send: '<path d="M22 2 11 13"/><path d="M22 2 15 22l-4-9-9-4 20-7z"/>',
  }
  ui.icon = (name) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`

  /* "+16% on May" style change line for KPI tiles. */
  ui.delta = (cur, prev, against = 'last month') => {
    if (!prev) return ''
    const ch = (cur - prev) / Math.abs(prev)
    return `<span class="${ch >= 0 ? 'up' : 'down'}">${ch >= 0 ? '+' : ''}${(ch * 100).toFixed(1)}%</span> on ${against}`
  }

  /* While a page loads, KPI values show a dash and the sub-line is hidden. */
  ui.stats = (items) => `<div class="stats" style="--n:${items.length}">${items.map(([k, v, d]) => `<div class="stat"><div class="k">${k}</div><div class="v">${A.S.loading ? A.f.DASH : v}</div>${d && !A.S.loading ? `<div class="d">${d}</div>` : ''}</div>`).join('')}</div>`

  /* Spinner shown in a panel body while its data loads. */
  ui.loader = () => '<div class="loading" role="status"><span class="loader"></span><span class="sr">Loading</span></div>'

  /*
   * Empty state: an outline icon, a title, one line of help and an optional
   * action. Pass small: true inside compact spots such as drawers.
   */
  const EMPTY_ICONS = {
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',
    people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="0"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    money: '<rect x="2" y="6" width="20" height="12"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  }
  ui.empty = (title, text = '', { icon = 'inbox', action = '', small = false } = {}) =>
    `<div class="empty-state${small ? ' small' : ''}"><span class="empty-icon"><svg class="i" viewBox="0 0 24 24" aria-hidden="true">${EMPTY_ICONS[icon] || EMPTY_ICONS.inbox}</svg></span><h3>${title}</h3>${text ? `<p>${text}</p>` : ''}${action ? `<div class="actions">${action}</div>` : ''}</div>`

  /* A panel's body becomes the loader while the page loads. */
  ui.panel = (title, body, { sub = '', action = '', pad = false } = {}) => `
    <section class="panel"><div class="panel-head"><div><h2>${title}</h2>${sub && !A.S.loading ? `<p>${sub}</p>` : ''}</div>${action && !A.S.loading ? `<div class="actions">${action}</div>` : ''}</div>${A.S.loading ? ui.loader() : pad ? `<div class="panel-body">${body}</div>` : body}</section>`

  /*
   * Column names starting with # are right-aligned numbers. With no rows the
   * table gives way to an empty state: empty = [title, text, opts].
   */
  ui.table = (head, rows, empty = ['Nothing here yet', '']) => rows.length
    ? `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th class="${h.startsWith('#') ? 'num' : ''}">${h.replace(/^#/, '')}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
    : ui.empty(...empty)

  /* A <ul class="rows"> list, or an empty state when there are no items. */
  ui.rows = (items, empty = ['Nothing here yet', '']) => (items.length ? `<ul class="rows">${items.join('')}</ul>` : ui.empty(...empty))

  /* Form fields. Custom selects and dates live in controls.js; their label points at "<id>-btn". */
  ui.field = (label, control, forId, hint = '') => `<div class="field"><label for="${forId}">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</label>${control}</div>`
  ui.input = (id, value = '', type = 'text', attrs = '') => `<input id="${id}" class="input" type="${type}" value="${esc(value)}" ${attrs} />`
  ui.textarea = (id, value = '', attrs = '') => `<textarea id="${id}" class="textarea" ${attrs}>${esc(value)}</textarea>`
  ui.file = (id) => `<div class="file"><input id="${id}" type="file" /><label for="${id}" class="btn btn-quiet">Choose file</label><span class="file-name">No file chosen</span></div>`

  /* Toast */
  let toastEl, toastT
  ui.toast = (msg) => {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl) }
    toastEl.textContent = msg
    toastEl.classList.add('on')
    clearTimeout(toastT)
    toastT = setTimeout(() => toastEl.classList.remove('on'), 2600)
  }

  /* Drawer: a right-hand panel for details and forms. Returns the drawer element. */
  ui.drawer = (title, sub, body, foot = '') => {
    ui.closeDrawer(true)
    const scrim = document.createElement('div'); scrim.className = 'scrim'
    const el = document.createElement('aside')
    el.className = 'drawer'
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', title.replace(/<[^>]+>/g, ''))
    el.innerHTML = `<div class="drawer-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="btn btn-quiet" data-close>Close</button></div><div class="drawer-body">${body}</div>${foot ? `<div class="drawer-foot">${foot}</div>` : ''}`
    document.body.append(scrim, el)
    requestAnimationFrame(() => { scrim.classList.add('on'); el.classList.add('on') })
    scrim.addEventListener('click', () => ui.closeDrawer())
    el.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => ui.closeDrawer()))
    el.querySelector('[data-close]').focus()
    return el
  }
  ui.closeDrawer = (now) => {
    document.querySelectorAll('.drawer, .scrim').forEach((x) => {
      if (now) x.remove()
      else { x.classList.remove('on'); setTimeout(() => x.remove(), 300) }
    })
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented) ui.closeDrawer() })

  /*
   * A drawer with a simple form. fields: [label, type, options]
   * type is input | textarea | select | date | file. Submitting shows `done` as a toast.
   */
  ui.formDrawer = (title, sub, fields, submit, done) => {
    const control = ([label, type, opts], k) => {
      const id = 'f' + k
      if (type === 'select') return ui.field(label, A.ctl.select({ id, options: opts }), id + '-btn')
      if (type === 'date') return ui.field(label, A.ctl.date({ id, value: opts || '' }), id + '-btn')
      if (type === 'textarea') return ui.field(label, ui.textarea(id), id)
      if (type === 'file') return ui.field(label, ui.file(id), id)
      return ui.field(label, ui.input(id), id)
    }
    const el = ui.drawer(title, sub, `<div class="panel-body"><form class="form" onsubmit="return false">${fields.map(control).join('')}</form></div>`,
      `<button class="btn btn-quiet" data-close>Cancel</button><button class="btn btn-primary" data-ok>${submit}</button>`)
    el.querySelector('[data-ok]').addEventListener('click', () => { ui.closeDrawer(); ui.toast(done) })
    return el
  }
})()
