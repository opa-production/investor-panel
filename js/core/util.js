/*
 * Aip core: namespace, shared state, formatting and data helpers.
 *
 * Every other file adds to window.Aip:
 *   Aip.page(role, id, { title, render(param) })  registers a screen
 *   Aip.action(name, fn)                           handles clicks on [data-action="name"]
 *   Aip.onSubmit(name, fn)                         handles submit of form[data-form="name"]
 */
window.Aip = window.Aip || {}
;(() => {
  const A = window.Aip
  const D = A.D

  A.S = { role: null, step: 'login', loginRole: 'investor', menu: false, docFilter: 'All', txFilter: 'All', thread: null, toolbar: '', notifsSeen: false, calMonth: D.today.slice(0, 7) }
  try { A.S.role = sessionStorage.getItem('aip-role') } catch (e) { /* storage blocked */ }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const n = (x) => Number(x).toLocaleString('en-KE')

  A.f = {
    MONTHS, MONTHS_LONG, n,
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    kes: (x) => (x < 0 ? '-' : '') + 'KSh ' + n(Math.abs(Math.round(x))),
    kesShort: (x) => {
      const a = Math.abs(x)
      const s = a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 2).replace(/\.?0+$/, '') + 'm' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(a)
      return (x < 0 ? '-' : '') + 'KSh ' + s
    },
    pct: (x, d = 1) => (x * 100).toFixed(d) + '%',
    date: (s) => { if (!s) return '-'; const [y, m, d] = s.slice(0, 10).split('-'); return `${+d} ${MONTHS[m - 1]} ${y}` },
    month: (ym) => { const [y, m] = ym.split('-'); return `${MONTHS_LONG[m - 1]} ${y}` },
    addMonths: (ym, k) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7) },
    daysTo: (s) => Math.round((Date.parse(s) - Date.parse(D.today)) / 864e5),
  }

  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0)
  A.q = {
    sum,
    me: () => D.investors.find((i) => i.id === D.currentInvestorId),
    round: (id) => D.rounds.find((r) => r.id === id),
    totalIssued: () => sum(D.capTable.filter((c) => c.klass !== 'Options'), (c) => c.shares),
    fullyDiluted: () => sum(D.capTable, (c) => c.shares),
  }

  A.pages = { investor: {}, admin: {} }
  A.page = (role, id, def) => { A.pages[role][id] = def }
  A.actions = {}
  A.action = (name, fn) => { A.actions[name] = fn }
  A.submits = {}
  A.onSubmit = (name, fn) => { A.submits[name] = fn }
  A.base = () => (A.S.role === 'admin' ? '#/a/' : '#/i/')
})()
