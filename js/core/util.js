/*
 * Aip core: namespace, shared state, formatting and data helpers.
 *
 * Every other file adds to window.Aip:
 *   Aip.page(role, id, { title, perm, render(param) })  registers a screen
 *   Aip.action(name, fn)                                 handles clicks on [data-action="name"]
 *   Aip.onSubmit(name, fn)                               handles submit of form[data-form="name"]
 */
window.Aip = window.Aip || {}
;(() => {
  const A = window.Aip
  const D = A.D

  A.S = { role: null, user: null, step: 'login', menu: false, docFilter: 'all', txFilter: 'all', toolbar: '', calMonth: D.today.slice(0, 7), loading: false, metricMonth: null }
  try {
    A.S.role = sessionStorage.getItem('aip-role')
    A.S.user = JSON.parse(sessionStorage.getItem('aip-user') || 'null')
  } catch (e) { /* storage blocked */ }

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  const DASH = '—'
  const none = (x) => x === null || x === undefined || Number.isNaN(x)
  const n = (x) => (none(x) ? DASH : Number(x).toLocaleString('en-KE'))

  /* Words the API sends as keys, shown as people would write them. */
  const WORDS = {
    investor_relations: 'Investor relations', none: 'No access', due_diligence: 'Due diligence', documents_sent: 'Documents sent',
    funds_received: 'Funds received', in_review: 'In review', esop_pool: 'Option pool', convertible_note: 'Convertible note',
    safe: 'SAFE', agm: 'Annual general meeting', egm: 'Extraordinary general meeting', investor_call: 'Investor call',
    id: 'ID or passport', proof_of_address: 'Proof of address', source_of_funds: 'Source of funds', pep_sanctions: 'Sanctions and PEP screening',
    management: 'Management accounts', audited: 'Audited', active_vehicles: 'Active vehicles', listed_vehicles: 'Vehicles listed', gbv: 'Gross booking value',
    super_admin: 'Super admin', general_admin: 'General admin', customer_service: 'Customer service', early_partners_form: 'Website form',
  }
  const label = (s) => {
    if (none(s) || s === '') return DASH
    const k = String(s)
    if (WORDS[k]) return WORDS[k]
    const t = k.replace(/[._]+/g, ' ')
    return t.charAt(0).toUpperCase() + t.slice(1)
  }

  A.f = {
    MONTHS, MONTHS_LONG, n, DASH, label,
    esc: (s) => String(none(s) ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    kes: (x) => (none(x) ? DASH : (x < 0 ? '-' : '') + 'KSh ' + n(Math.abs(Math.round(x)))),
    kesShort: (x) => {
      if (none(x)) return DASH
      const a = Math.abs(x)
      const s = a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 2).replace(/\.?0+$/, '') + 'm' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(Math.round(a))
      return (x < 0 ? '-' : '') + 'KSh ' + s
    },
    pct: (x, d = 1) => (Number.isFinite(x) ? (x * 100).toFixed(d) + '%' : DASH),
    date: (s) => { if (!s) return DASH; const [y, m, d] = String(s).slice(0, 10).split('-'); return `${+d} ${MONTHS[m - 1]} ${y}` },
    time: (s) => (s && s.length > 10 ? new Date(s).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit', hour12: false }) : ''),
    when: (s) => (s ? `${A.f.date(s)}${s.length > 10 ? ' ' + A.f.time(s) : ''}` : DASH),
    month: (ym) => { if (!ym) return DASH; const [y, m] = ym.split('-'); return `${MONTHS_LONG[m - 1]} ${y}` },
    monthShort: (ym) => (ym ? MONTHS[+ym.slice(5, 7) - 1] : ''),
    addMonths: (ym, k) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 7) },
    daysTo: (s) => (s ? Math.round((Date.parse(String(s).slice(0, 10)) - Date.parse(D.today)) / 864e5) : NaN),
    /* "in 5 days", "today", "3 days ago"; '' without a date. */
    inDays: (s) => {
      const k = A.f.daysTo(s)
      if (Number.isNaN(k)) return ''
      if (k === 0) return 'today'
      return k > 0 ? `in ${k} day${k === 1 ? '' : 's'}` : `${-k} day${k === -1 ? '' : 's'} ago`
    },
    size: (b) => (none(b) ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'),
  }

  const sum = (arr, f) => (arr || []).reduce((a, x) => a + (f(x) || 0), 0)
  A.q = {
    sum,
    /* What the signed-in admin may do, from /aip/me permissions. */
    can: (perm) => !!(D.me && (D.me.permissions || []).includes(perm)),
    role: () => (D.me && D.me.aip_role) || (A.S.user && A.S.user.aipRole) || null,
    isOwner: () => A.q.role() === 'owner',
    /* Pairs a month series with its labels and drops months with no figure. */
    series: (labels, values) => {
      const out = { labels: [], values: [], months: [] }
      ;(labels || []).forEach((m, i) => {
        const v = values ? values[i] : null
        if (v !== null && v !== undefined) { out.labels.push(A.f.monthShort(m)); out.values.push(v); out.months.push(m) }
      })
      return out
    },
    /* Last and previous values of a series that may contain gaps. */
    lastTwo: (arr) => { const v = (arr || []).filter((x) => x !== null && x !== undefined); return [v.length ? v[v.length - 1] : null, v.length > 1 ? v[v.length - 2] : null] },
  }

  A.pages = { investor: {}, admin: {} }
  A.page = (role, id, def) => { A.pages[role][id] = def }
  A.actions = {}
  A.action = (name, fn) => { A.actions[name] = fn }
  A.submits = {}
  A.onSubmit = (name, fn) => { A.submits[name] = fn }
  A.base = () => (A.S.role === 'admin' ? '#/a/' : '#/i/')
})()
