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

  ui.stats = (items) => `<div class="stats" style="--n:${items.length}">${items.map(([k, v, d]) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div>${d ? `<div class="d">${d}</div>` : ''}</div>`).join('')}</div>`

  ui.panel = (title, body, { sub = '', action = '', pad = false } = {}) => `
    <section class="panel"><div class="panel-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${action ? `<div class="actions">${action}</div>` : ''}</div>${pad ? `<div class="panel-body">${body}</div>` : body}</section>`

  /* Column names starting with # are right-aligned numbers. */
  ui.table = (head, rows) => `<div class="table-wrap"><table><thead><tr>${head.map((h) => `<th class="${h.startsWith('#') ? 'num' : ''}">${h.replace(/^#/, '')}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${head.length}" class="empty">Nothing here yet.</td></tr>`}</tbody></table></div>`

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
