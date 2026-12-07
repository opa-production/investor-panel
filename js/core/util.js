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

  A.S = { role: null, user: null, step: 'login', loginRole: 'investor', menu: false, docFilter: 'All', txFilter: 'All', thread: null, toolbar: '', notifsSeen: false, calMonth: D.today.slice(0, 7), loading: false }
  try {
    A.S.role = sessionStorage.getItem('aip-role')
    A.S.user = JSON.parse(sessionStorage.getItem('aip-user') || 'null')
  } catch (e) { /* storage blocked */ }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const DASH = '—'
  const none = (x) => x === null || x === undefined || Number.isNaN(x)
  const n = (x) => (none(x) ? DASH : Number(x).toLocaleString('en-KE'))

  A.f = {
    MONTHS, MONTHS_LONG, n, DASH,
    esc: (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    kes: (x) => (none(x) ? DASH : (x < 0 ? '-' : '') + 'KSh ' + n(Math.abs(Math.round(x)))),
    kesShort: (x) => {
      if (none(x)) return DASH
      const a = Math.abs(x)
      const s = a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 2).replace(/\.?0+$/, '') + 'm' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(a)
      return (x < 0 ? '-' : '') + 'KSh ' + s
    },
    pct: (x, d = 1) => (Number.isFinite(x) ? (x * 100).toFixed(d) + '%' : DASH),
    date: (s) => { if (!s) return DASH; const [y, m, d] = s.slice(0, 10).split('-'); return `${+d} ${MONTHS[m - 1]} ${y}` },
    month: (ym) => { const [y, m] = ym.split('-'); return `${MONTHS_LONG[m - 1]} ${y}` },
    addMonths: (ym, k) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7) },
    daysTo: (s) => (s ? Math.round((Date.parse(s) - Date.parse(D.today)) / 864e5) : NaN),
    /* "in 5 days", "today", "3 days ago"; '' without a date. */
    inDays: (s) => {
      const k = A.f.daysTo(s)
      if (Number.isNaN(k)) return ''
      if (k === 0) return 'today'
      return k > 0 ? `in ${k} day${k === 1 ? '' : 's'}` : `${-k} day${k === -1 ? '' : 's'} ago`
    },
  }

  const sum = (arr, f) => arr.reduce((a, x) => a + f(x), 0)
  A.q = {
    sum,
    /* The signed-in investor, or an empty record until the backend returns one. */
    me: () => D.investors.find((i) => i.id === D.currentInvestorId) || {
      id: null, name: (A.S.user && A.S.user.name) || '', email: (A.S.user && A.S.user.email) || '', phone: '', country: '', type: 'Investor',
      kyc: null, access: null, lastLogin: null, holdings: [], certificate: null,
    },
    round: (id) => D.rounds.find((r) => r.id === id),
    /* Months of cash left at the current spend, or null when either figure is missing. */
    runway: () => (D.company.cash && D.company.monthlyBurn ? D.company.cash / D.company.monthlyBurn : null),
    /* Last and previous values of a monthly series. */
    /* Latest two quarters of financials, newest first. */
    lastQuarters: () => { const q = D.financials.filter((f) => /^Q/.test(f.period)); return [q[0] || null, q[1] || null] },
    lastTwo: (arr) => [arr.length ? arr[arr.length - 1] : null, arr.length > 1 ? arr[arr.length - 2] : null],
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
