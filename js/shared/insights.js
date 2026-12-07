/*
 * Ready-made chart panels, reused across pages. Each takes the data it draws
 * (already in KSh) and shows an empty state when there is nothing to draw.
 * Series slots are fixed per meaning: revenue s1, spend s2, cash s1,
 * bookings s1; budget categories by their order.
 */
;(() => {
  const A = window.Aip
  const { kes, kesShort, n, pct, label } = A.f
  const { sum, series } = A.q
  const { panel, empty } = A.ui
  const C = A.charts
  const ins = A.insights = {}

  const none = (title, head, text, icon = 'chart', sub = '') => panel(title, empty(head, text, { icon }), { sub })
  const change = (a, b) => (b ? (a - b) / b : NaN)
  const slot = (i) => (i % 6) + 1

  /* c: { labels: [YYYY-MM], balance: [...], monthly_burn } */
  ins.cash = (c) => {
    const s = series(c && c.labels, c && c.balance)
    if (!s.values.length) return none('Cash in the bank', 'No cash figures yet', 'Month-end balances appear here once finance records them.')
    const burn = c.monthly_burn
    const left = burn ? s.values[s.values.length - 1] / burn : null
    return panel('Cash in the bank', C.box(
      C.line({ labels: s.labels, series: [{ name: 'Cash at month end', slot: 1, values: s.values }], label: 'Cash at month end' }),
      left ? `At ${kesShort(burn)} a month of spend, cash lasts about ${left.toFixed(1)} months.` : ''), { sub: 'Month-end balance, all accounts' })
  }

  /* rs: { labels, revenue: [...], spend: [...] } */
  ins.revenueSpend = (rs) => {
    const keep = (rs && rs.labels || []).map((m, i) => ({ m, r: rs.revenue[i], s: rs.spend[i] })).filter((x) => x.r !== null || x.s)
    if (!keep.length) return none('Revenue against spend', 'No revenue or spend yet', 'Verified monthly revenue and recorded spending appear here.')
    const r = keep.map((x) => x.r || 0)
    const sp = keep.map((x) => x.s || 0)
    const last = keep.length - 1
    const note = sp[last] ? `Revenue covered ${pct(r[last] / sp[last], 0)} of spending in ${A.f.month(keep[last].m)}.` : ''
    return panel('Revenue against spend', C.box(
      C.columns({ labels: keep.map((x) => A.f.monthShort(x.m)), series: [{ name: 'Company revenue', slot: 1, values: r }, { name: 'Spending', slot: 2, values: sp }], label: 'Monthly company revenue and spending' }),
      note), { sub: 'Monthly' })
  }

  /* One metric over time. labels: [YYYY-MM], values with gaps. */
  ins.metricLine = (title, sub, labels, values, money = false) => {
    const s = series(labels, values)
    if (!s.values.length) return none(title, 'No figures yet', 'Verified monthly figures appear here.')
    const ch = change(s.values[s.values.length - 1], s.values[s.values.length - 2])
    return panel(title, C.box(
      C.line({ labels: s.labels, series: [{ name: title, slot: 1, values: s.values }], money, label: title }),
      Number.isFinite(ch) ? `${ch >= 0 ? 'Up' : 'Down'} ${pct(Math.abs(ch), 0)} on the month before.` : ''), { sub })
  }

  /* f: funds from /funds (categories with budget and spent, monthly) */
  ins.spendParts = (f, title = 'Where the round money went') => {
    const spent = f ? sum(f.categories, (x) => x.spent) : 0
    if (!spent) return none(title, 'Nothing spent yet', 'Spending by budget category appears once payments are recorded.', 'money')
    return panel(title, C.box(
      C.parts({ items: f.categories.map((x, i) => ({ label: x.name, value: x.spent, slot: slot(i) })), label: 'Spending by category' })),
      { sub: f.raised ? `${kes(spent)} spent of ${kes(f.raised)} raised (${pct(spent / f.raised, 0)})` : `${kes(spent)} spent` })
  }

  ins.budgetBars = (f) => {
    const cats = f ? f.categories.filter((x) => x.budget) : []
    if (!cats.length) return none('Budget against actual', 'No budget yet', 'The board-approved budget for the round appears here.', 'money')
    return panel('Budget against actual', C.box(C.bars({
      rows: cats.map((x, i) => {
        const over = x.spent > x.budget
        return { label: x.name, value: x.spent, max: x.budget, slot: slot(i), display: `${kesShort(x.spent)} of ${kesShort(x.budget)} · ${pct(x.spent / x.budget, 0)}`, note: over ? `Over plan by ${kes(x.spent - x.budget)}` : x.note || '', over }
      }),
    })), { sub: 'The track is the board-approved budget for each category' })
  }

  ins.roundSpend = (f) => {
    const m = f ? f.monthly.filter((x) => x.spent) : []
    if (!m.length) return none('Monthly spend from the round', 'No spending yet', 'Monthly spending from the round account appears here.', 'money')
    const all = f.monthly
    return panel('Monthly spend from the round', C.box(
      C.columns({ labels: all.map((x) => A.f.monthShort(x.month)), series: [{ name: 'Spent', slot: 2, values: all.map((x) => x.spent) }], label: 'Spending from the round account by month' })), { sub: 'Last six months' })
  }

  /* groups: [{ label, shares }] with "You" first */
  ins.ownership = (groups) => {
    const g = (groups || []).filter((x) => x.shares)
    if (!g.length) return none('Who owns Ardena', 'No share capital yet', 'Your share of the company appears here once the cap table is recorded.', 'people')
    const total = sum(g, (x) => x.shares)
    return panel('Who owns Ardena', C.box(C.parts({ items: g.map((x, i) => ({ label: x.label === 'You' ? 'Your shares' : x.label, value: x.shares, slot: slot(i), you: x.label === 'You' })), money: false, label: 'Fully diluted share capital' })),
      { sub: `Fully diluted, ${n(total)} shares. Other investors are grouped, never named.` })
  }

  /* t: { total_issued, fully_diluted, rows: [{ name, kind, shares }] } */
  ins.capTable = (t) => {
    const rows = (t && t.rows || []).filter((r) => r.shares)
    if (!rows.length) return none('Share capital', 'No cap table yet', 'Record investments in a round to start the share register.', 'people')
    const groups = {}
    rows.forEach((r) => { const k = r.kind === 'investor' ? 'Investors' : label(r.kind === 'founder' ? 'Founders' : r.kind); groups[k] = (groups[k] || 0) + r.shares })
    return panel('Share capital', C.box(C.parts({
      items: Object.entries(groups).map(([k, v], i) => ({ label: k, value: v, slot: slot(i) })), money: false, label: 'Fully diluted share capital',
    })), { sub: `${n(t.total_issued)} issued, ${n(t.fully_diluted)} fully diluted` })
  }

  /* rounds: [{ name, target, raised, status, instrument? }] */
  ins.roundsProgress = (rounds) => {
    if (!rounds || !rounds.length) return none('Rounds against target', 'No rounds yet', 'Rounds and how much each has raised appear here.', 'money')
    return panel('Rounds against target', C.box(C.bars({
      rows: rounds.map((r) => ({ label: r.name, value: r.raised, max: r.target || r.raised || 1, slot: 1, display: r.target ? `${kesShort(r.raised)} of ${kesShort(r.target)} · ${pct(r.raised / r.target, 0)}` : kesShort(r.raised), note: [r.instrument && label(r.instrument), label(r.status)].filter(Boolean).join(' · ') })),
    })))
  }

  /* stages: [{ stage, count }] */
  ins.pipelineStages = (stages) => {
    const action = '<a class="btn btn-quiet" href="#/a/pipeline">Pipeline</a>'
    if (!stages || !sum(stages, (s) => s.count)) return panel('Enquiries by stage', empty('No enquiries yet', 'Enquiries from the Early Partners form land here.', { icon: 'people' }), { action })
    const max = Math.max(...stages.map((s) => s.count))
    return panel('Enquiries by stage', C.box(C.bars({
      rows: stages.map((s) => ({ label: label(s.stage), value: s.count, max, slot: 1, display: `${s.count} enquir${s.count === 1 ? 'y' : 'ies'}` })),
    })), { action })
  }

  /* statements, newest first: [{ period, revenue, costs, net }] */
  ins.quarters = (statements) => {
    const q = (statements || []).filter((s) => /Q\d/.test(s.period)).slice(0, 4).reverse()
    if (!q.length) return none('Revenue against costs by quarter', 'No quarterly accounts yet', 'Quarterly revenue and costs appear once statements are published.')
    const [a, b] = [q[q.length - 2], q[q.length - 1]]
    return panel('Revenue against costs by quarter', C.box(
      C.columns({ labels: q.map((f) => f.period), series: [{ name: 'Company revenue', slot: 1, values: q.map((f) => f.revenue) }, { name: 'Costs', slot: 2, values: q.map((f) => f.costs) }], label: 'Quarterly revenue and costs' }),
      a ? `Net result moved from ${kes(a.net)} in ${a.period} to ${kes(b.net)} in ${b.period}.` : ''), { sub: 'From the statements' })
  }

  ins.category = (rows, title, sub, money = true) => (sum(rows, (r) => r.value)
    ? panel(title, C.box(C.parts({ items: rows.filter((r) => r.value), money, label: title })), { sub })
    : none(title, 'Nothing recorded yet', 'The split appears once investors and investments are recorded.', 'money', sub))
})()
