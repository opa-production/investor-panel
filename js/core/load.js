/*
 * Page data. Aip.load(role, route, param) runs when a page opens (and again
 * after a change, via Aip.reload). It calls the endpoints in docs/API.md and
 * writes the results into Aip.D, converting money from KES cents to shillings
 * and percentages to fractions. Endpoints a role may not call come back as
 * null (soft) and the page shows its empty state.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const api = A.api

  const c = (x) => (x === null || x === undefined ? null : x / 100) // cents to KSh
  const pc = (x) => (x === null || x === undefined ? null : x / 100) // percent to fraction
  const items = (r) => (r && r.items) || []
  const MONEY = new Set(['gbv', 'revenue'])
  const mv = (k, v) => (MONEY.has(k) ? c(v) : v)
  const soft = { soft: true }

  /* ---------- Adapters: API shape in, KSh and fractions out ---------- */
  const ad = A.adapt = {
    tx: (t) => ({ ...t, amount: c(t.amount) }),
    statement: (s) => ({ ...s, revenue: c(s.revenue), cost_of_sales: c(s.cost_of_sales), operating_costs: c(s.operating_costs), costs: c(s.costs), net: c(s.net) }),
    funds: (f) => (f ? {
      ...f, raised: c(f.raised), spent: c(f.spent), remaining: c(f.remaining), budget_total: c(f.budget_total),
      categories: (f.categories || []).map((x) => ({ ...x, budget: c(x.budget), spent: c(x.spent), over_by: c(x.over_by) })),
      monthly: (f.monthly || []).map((x) => ({ ...x, spent: c(x.spent) })),
    } : null),
    round: (r) => ({ ...r, target: c(r.target), raised: c(r.raised), price_per_share: c(r.price_per_share), pre_money: c(r.pre_money), post_money: c(r.post_money) }),
    position: (p) => ({
      ...p, invested: c(p.invested), value_at_last_price: c(p.value_at_last_price), last_price_per_share: c(p.last_price_per_share),
      pct_issued: pc(p.pct_issued), pct_fully_diluted: pc(p.pct_fully_diluted),
      holdings: (p.holdings || []).map((h) => ({ ...h, amount: c(h.amount) })),
    }),
    revenueSpend: (r) => (r ? { ...r, revenue: (r.revenue || []).map(c), spend: (r.spend || []).map(c) } : null),
    cash: (r) => (r ? { ...r, balance: (r.balance || []).map(c), monthly_burn: c(r.monthly_burn) } : null),
    runway: (r) => (r ? { ...r, cash: c(r.cash), monthly_burn: c(r.monthly_burn) } : {}),
    metrics: (m) => ({ months: m.months || [], series: Object.fromEntries(Object.entries(m.series || {}).map(([k, v]) => [k, v.map((x) => mv(k, x))])) }),
    adminMetrics: (m) => ({ ...m, series: Object.fromEntries(Object.entries(m.series || {}).map(([k, v]) => [k, v.map((p) => ({ ...p, value: mv(k, p.value) }))])) }),
    capTable: (t) => ({ ...t, rows: (t.rows || []).map((r) => ({ ...r, pct: pc(r.pct), pct_fully_diluted: pc(r.pct_fully_diluted) })) }),
    metricValue: mv,
    /* Company register: nominal value to KSh; shareholding percentages kept as 0-100 for the forms. */
    register: (r) => ({ ...r, company: { ...r.company, nominal_value: c(r.company.nominal_value) } }),
  }

  /* Cash history for the admin chart, from /admin/financials (newest first). */
  const cashFromList = (list) => {
    const asc = (list || []).slice().sort((a, b) => a.month.localeCompare(b.month)).slice(-12)
    return { labels: asc.map((x) => x.month), balance: asc.map((x) => c(x.balance)), monthly_burn: asc.length ? c(asc[asc.length - 1].monthly_burn) : null }
  }

  const ADMIN_LIST = '?page_size=200'

  /* ---------- Loaders ---------- */
  const investor = {
    async overview() {
      const [o, rs, cash, bk, funds] = await Promise.all([
        api.get('/aip/investor/overview'), api.get('/aip/investor/charts/revenue-spend?months=6'),
        api.get('/aip/investor/charts/cash?months=6'), api.get('/aip/investor/charts/bookings?months=6'), api.get('/aip/investor/funds'),
      ])
      const k = o.kpis || {}
      const metric = (m, key) => (m ? { ...m, value: mv(key, m.value), prev: mv(key, m.prev) } : null)
      D.overview = {
        ...o,
        kpis: { ...k, invested: c(k.invested), value_at_last_price: c(k.value_at_last_price), pct_issued: pc(k.pct_issued), cash: c(k.cash), revenue: metric(k.revenue, 'revenue'), bookings: metric(k.bookings, 'bookings') },
      }
      D.charts = { revenueSpend: ad.revenueSpend(rs), cash: ad.cash(cash), bookings: bk }
      D.funds = ad.funds(funds)
    },
    async holding() {
      const [h, o] = await Promise.all([api.get('/aip/investor/holding'), api.get('/aip/investor/ownership')])
      D.holding = ad.position(h)
      D.ownership = o.groups || []
    },
    async documents() { D.documents = items(await api.get('/aip/investor/documents')) },
    async updates(id) {
      if (id) { D.update = await api.get(`/aip/investor/updates/${encodeURIComponent(id)}`, soft); return }
      D.updates = items(await api.get('/aip/investor/updates'))
    },
    async metrics() { D.metrics = ad.metrics(await api.get('/aip/investor/metrics?months=12')) },
    async funds() {
      const [f, p] = await Promise.all([api.get('/aip/investor/funds'), api.get('/aip/investor/funds/payments?limit=10')])
      D.funds = ad.funds(f)
      D.payments = items(p).map(ad.tx)
    },
    async financials() {
      const [f, rs] = await Promise.all([api.get('/aip/investor/financials'), api.get('/aip/investor/charts/revenue-spend?months=12')])
      D.financials = (f.quarters || []).map(ad.statement)
      D.charts.revenueSpend = ad.revenueSpend(rs)
    },
    async meetings() {
      const [m, r] = await Promise.all([api.get('/aip/investor/meetings'), api.get('/aip/investor/resolutions')])
      D.meetings = items(m)
      D.resolutions = items(r)
    },
    async messages(id) {
      D.threads = items(await api.get('/aip/investor/threads'))
      const pick = id || (D.threads[0] && D.threads[0].id)
      D.thread = pick ? await api.get(`/aip/investor/threads/${encodeURIComponent(pick)}`, soft) : null
    },
    async profile() { D.profile = await api.get('/aip/investor/profile') },
  }

  const admin = {
    async dashboard() {
      const [d, fin] = await Promise.all([api.get('/aip/admin/dashboard'), api.get('/aip/admin/financials', soft)])
      const k = d.kpis || {}
      D.dashboard = {
        ...d,
        kpis: { ...k, raised: c(k.raised) },
        rounds: (d.rounds || []).map((r) => ({ ...r, target: c(r.target), raised: c(r.raised) })),
        engagement: { ...(d.engagement || {}), latest_update_read_rate: pc((d.engagement || {}).latest_update_read_rate) },
      }
      D.charts.cash = fin ? cashFromList(fin.cash) : null
      D.runway = fin ? ad.runway(fin.runway) : {}
    },
    async pipeline() {
      const [e, t] = await Promise.all([api.get('/aip/admin/enquiries' + ADMIN_LIST, soft), api.get('/aip/admin/team', soft)])
      D.enquiries = e === null ? null : items(e)
      D.team = items(t)
    },
    async investors() {
      const [i, ch, r, cr] = await Promise.all([
        api.get('/aip/admin/investors' + ADMIN_LIST), api.get('/aip/admin/investors/charts'),
        api.get('/aip/admin/rounds'), api.get('/aip/admin/change-requests', soft),
      ])
      D.investors = items(i).map(ad.position)
      D.investorCharts = { by_type: ch.by_type || [], by_round: (ch.by_round || []).map((x) => ({ ...x, amount: c(x.amount) })) }
      D.rounds = items(r).map(ad.round)
      D.changeRequests = items(cr)
    },
    async rounds() {
      const [r, t, i] = await Promise.all([api.get('/aip/admin/rounds'), api.get('/aip/admin/cap-table'), api.get('/aip/admin/investors' + ADMIN_LIST)])
      D.rounds = items(r).map(ad.round)
      D.capTable = ad.capTable(t)
      D.investors = items(i).map(ad.position)
    },
    async compliance() {
      const [k, f] = await Promise.all([api.get('/aip/admin/kyc', soft), api.get('/aip/admin/filings')])
      D.kyc = k === null ? null : items(k)
      D.filings = items(f)
    },
    async updates(id) {
      if (id && id !== 'new') { D.update = await api.get(`/aip/admin/updates/${encodeURIComponent(id)}`, soft); return }
      if (id === 'new') { D.update = null; return }
      D.updates = items(await api.get('/aip/admin/updates?page_size=100')).map((u) => ({ ...u, read_rate: pc(u.read_rate) }))
    },
    async metrics() { D.adminMetrics = ad.adminMetrics(await api.get('/aip/admin/metrics?months=12')) },
    async funds() {
      const rounds = items(await api.get('/aip/admin/rounds')).map(ad.round)
      D.rounds = rounds
      const rid = S.fundsRound && rounds.some((r) => String(r.id) === String(S.fundsRound)) ? S.fundsRound : ''
      const q = rid ? `?round_id=${rid}` : ''
      const [f, t] = await Promise.all([api.get('/aip/admin/funds' + q), api.get(`/aip/admin/transactions?page_size=200${rid ? '&round_id=' + rid : ''}`)])
      D.funds = ad.funds(f)
      D.transactions = items(t).map(ad.tx)
    },
    async financials() {
      const f = await api.get('/aip/admin/financials')
      D.statements = (f.statements || []).map(ad.statement)
      D.cash = (f.cash || []).map((x) => ({ ...x, balance: c(x.balance), monthly_burn: c(x.monthly_burn) }))
      D.charts.cash = cashFromList(f.cash)
      D.runway = ad.runway(f.runway)
    },
    async documents() {
      const [d, i] = await Promise.all([api.get('/aip/admin/documents' + ADMIN_LIST), api.get('/aip/admin/investors' + ADMIN_LIST, soft)])
      D.documents = items(d)
      D.investors = items(i).map(ad.position)
    },
    async meetings() {
      const [m, f] = await Promise.all([api.get('/aip/admin/meetings'), api.get('/aip/admin/filings', soft)])
      D.meetings = items(m)
      D.filings = items(f)
      const res = (m.resolutions || []).slice(0, 12)
      D.resolutions = await Promise.all(res.map((r) => api.get(`/aip/admin/resolutions/${r.id}`, soft).then((x) => x || r)))
    },
    async messages(id) {
      const [t, i, r] = await Promise.all([api.get('/aip/admin/threads?page_size=100', soft), api.get('/aip/admin/investors' + ADMIN_LIST, soft), api.get('/aip/admin/rounds', soft)])
      D.threads = t === null ? null : items(t)
      D.investors = items(i).map(ad.position)
      D.rounds = items(r).map(ad.round)
      const pick = id || (D.threads && D.threads[0] && D.threads[0].id)
      D.thread = pick && D.threads ? await api.get(`/aip/admin/threads/${encodeURIComponent(pick)}`, soft) : null
    },
    async team() { D.team = items(await api.get('/aip/admin/team')) },
    async company() { D.register = ad.register(await api.get('/aip/admin/company')) },
    async audit() {
      const a = await api.get('/aip/admin/audit?page_size=100', soft)
      D.audit = a === null ? null : items(a)
      D.auditTotal = a ? a.total : 0
    },
    async settings() { D.settings = await api.get('/aip/admin/settings') },
  }

  /* The signed-in user, sidebar counts and notifications, refreshed with every page. */
  async function common() {
    const [me, nav, notes] = await Promise.all([api.get('/aip/me'), api.get('/aip/nav-counts', soft), api.get('/aip/notifications', soft)])
    D.me = me
    D.nav = nav || {}
    D.notifications = notes || { items: [], unread: 0 }
    S.user = { ...(S.user || {}), name: me.name, email: me.email, aipRole: me.aip_role }
    try { sessionStorage.setItem('aip-user', JSON.stringify(S.user)) } catch (e) { /* ignore */ }
  }

  A.load = async (role, route, param) => {
    const fn = (role === 'admin' ? admin : investor)[route]
    if (fn) await fn(param)
    await common()
  }
})()
