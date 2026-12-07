/*
 * Ready-made charts built from the company data, reused across pages.
 * Each returns panel HTML, with an empty state when the data is not there yet.
 * Series slots are fixed per meaning:
 *   revenue s1, spend s2, cash s1, bookings s1; budget categories by their order.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort, n, pct } = A.f
  const { sum, totalIssued, fullyDiluted, me, runway, round } = A.q
  const { panel, empty } = A.ui
  const C = A.charts
  const ins = A.insights = {}

  const none = (title, head, text, icon = 'chart', sub = '') => panel(title, empty(head, text, { icon }), { sub })
  const change = (a, b) => (b ? (a - b) / b : NaN)
  const catSlot = (name) => D.budget.categories.findIndex((c) => c.name === name) + 1
  const roundName = () => (round(D.budget.round) || {}).name || 'the round'

  ins.cash = () => {
    if (!D.cashSeries.length) return none('Cash in the bank', 'No cash figures yet', 'Month-end balances appear here once finance publishes them.')
    const r = runway()
    return panel('Cash in the bank', C.box(
      C.line({ labels: D.cashSeries.map((d) => d.m), series: [{ name: 'Cash at month end', slot: 1, values: D.cashSeries.map((d) => d.cash) }], label: 'Cash at month end' }),
      r ? `At ${kesShort(D.company.monthlyBurn)} a month of spend, cash lasts about ${r.toFixed(1)} months.` : ''), { sub: 'Month-end balance, all accounts' })
  }

  ins.revenueSpend = () => {
    if (!D.cashSeries.length) return none('Revenue against spend', 'No revenue or spend yet', 'Monthly revenue and spend appear here once finance publishes them.')
    const r = D.cashSeries.map((d) => d.revenue)
    const grew = change(r[r.length - 1], r[0])
    const burn = D.company.monthlyBurn
    const note = [r.length > 1 && Number.isFinite(grew) ? `Revenue changed ${grew >= 0 ? '+' : ''}${pct(grew, 0)} over the period` : '', burn ? `covers ${pct(r[r.length - 1] / burn, 0)} of monthly spend` : ''].filter(Boolean).join(' and ')
    return panel('Revenue against spend', C.box(
      C.columns({ labels: D.cashSeries.map((d) => d.m), series: [{ name: 'Company revenue', slot: 1, values: r }, { name: 'Monthly spend', slot: 2, values: D.cashSeries.map((d) => d.burn) }], label: 'Monthly company revenue and spend' }),
      note ? note + '.' : ''), { sub: 'Monthly' })
  }

  ins.bookings = () => {
    const b = D.metricSeries.bookings
    if (!b.length) return none('Completed bookings', 'No bookings data yet', 'Verified monthly bookings appear here.')
    const ch = change(b[b.length - 1], b[b.length - 2])
    return panel('Completed bookings', C.box(
      C.line({ labels: D.months, series: [{ name: 'Completed bookings', slot: 1, values: b }], money: false, label: 'Completed bookings per month' }),
      Number.isFinite(ch) ? `${ch >= 0 ? 'Up' : 'Down'} ${pct(Math.abs(ch), 0)} on the month before.` : ''), { sub: 'Trips completed and paid each month' })
  }

  ins.activeVehicles = () => {
    if (!D.metricSeries.active.length) return none('Active vehicles', 'No vehicle data yet', 'Verified monthly counts appear here.')
    return panel('Active vehicles', C.box(
      C.line({ labels: D.months, series: [{ name: 'Active vehicles', slot: 1, values: D.metricSeries.active }], money: false, label: 'Active vehicles per month' })), { sub: 'Vehicles with at least one available day' })
  }

  ins.spendParts = (title = 'Where the round money went') => {
    const spent = sum(D.budget.categories, (c) => c.actual)
    if (!spent) return none(title, 'Nothing spent yet', 'Spending by budget category appears once transactions are tagged.', 'money')
    return panel(title, C.box(
      C.parts({ items: D.budget.categories.map((c, i) => ({ label: c.name, value: c.actual, slot: i + 1 })), label: 'Spending by category' })),
      { sub: `${kes(spent)} spent of ${kes(D.budget.total)} (${pct(spent / D.budget.total, 0)})` })
  }

  ins.budgetBars = () => {
    if (!D.budget.categories.length) return none('Budget against actual', 'No budget yet', 'The board-approved budget for the round appears here.', 'money')
    return panel('Budget against actual', C.box(C.bars({
      rows: D.budget.categories.map((c, i) => {
        const over = c.actual > c.planned
        return { label: c.name, value: c.actual, max: c.planned, slot: i + 1, display: `${kesShort(c.actual)} of ${kesShort(c.planned)} · ${pct(c.actual / c.planned, 0)}`, note: over ? `Over plan by ${kes(c.actual - c.planned)}` : c.note, over }
      }),
    })), { sub: 'The track is the board-approved budget for each category' })
  }

  ins.roundSpend = () => {
    if (!D.roundSpend.length) return none('Monthly spend from the round', 'No spending yet', 'Monthly spending from the round account appears here.', 'money')
    return panel('Monthly spend from the round', C.box(
      C.columns({ labels: D.roundSpend.map((r) => r.m), series: [{ name: `Spent from ${roundName()}`, slot: 2, values: D.roundSpend.map((r) => r.amount) }], label: 'Spending from the round account by month' })), { sub: `From ${roundName()}` })
  }

  ins.ownership = () => {
    if (!D.capTable.length) return none('Who owns Ardena', 'No share capital yet', 'Your share of the company appears here once the cap table is published.', 'people')
    const mine = sum(me().holdings, (h) => h.shares)
    const items = [
      ...(mine ? [{ label: 'Your shares', value: mine, slot: 1, you: true }] : []),
      ...D.capTable.map((c, i) => ({ label: c.holder, value: Math.max(0, c.shares - (c.includesYou ? mine : 0)), slot: Math.min(6, i + 2) })),
    ]
    return panel('Who owns Ardena', C.box(C.parts({ items, money: false, label: 'Fully diluted share capital' })),
      { sub: `Fully diluted, ${n(fullyDiluted())} shares. Other investors are grouped, never named.` })
  }

  ins.capTable = () => {
    if (!D.capTable.length) return none('Share capital', 'No cap table yet', 'Add a round to start the share register.', 'people')
    return panel('Share capital', C.box(C.parts({
      items: D.capTable.map((c, i) => ({ label: c.holder, value: c.shares, slot: Math.min(6, i + 1) })), money: false, label: 'Fully diluted share capital',
    })), { sub: `${n(totalIssued())} issued, ${n(fullyDiluted())} fully diluted` })
  }

  ins.roundsProgress = () => {
    if (!D.rounds.length) return none('Rounds against target', 'No rounds yet', 'Rounds and how much each has raised appear here.', 'money')
    return panel('Rounds against target', C.box(C.bars({
      rows: D.rounds.map((r) => ({ label: r.name, value: r.raised, max: r.target, slot: 1, display: `${kesShort(r.raised)} of ${kesShort(r.target)} · ${pct(r.raised / r.target, 0)}`, note: `${r.instrument} · ${r.status}` })),
    })))
  }

  ins.pipelineStages = () => {
    const action = '<a class="btn btn-quiet" href="#/a/pipeline">Pipeline</a>'
    if (!D.enquiries.length) return panel('Enquiries by stage', A.ui.empty('No enquiries yet', 'Enquiries from the Early Partners form land here.', { icon: 'people' }), { action })
    const counts = D.stages.map((s) => D.enquiries.filter((e) => e.stage === s).length)
    const max = Math.max(...counts)
    return panel('Enquiries by stage', C.box(C.bars({
      rows: D.stages.map((s, i) => ({ label: s, value: counts[i], max, slot: 1, display: `${counts[i]} enquir${counts[i] === 1 ? 'y' : 'ies'}` })),
    })), { action })
  }

  /* The last two quarters (financials are newest first). */
  ins.quarters = () => {
    const q = D.financials.filter((f) => /^Q/.test(f.period)).slice(0, 2).reverse()
    if (!q.length) return none('Revenue against costs by quarter', 'No quarterly accounts yet', 'Quarterly revenue and costs appear once management accounts are uploaded.')
    const [a, b] = q
    return panel('Revenue against costs by quarter', C.box(
      C.columns({ labels: q.map((f) => f.period), series: [{ name: 'Company revenue', slot: 1, values: q.map((f) => f.revenue) }, { name: 'Costs', slot: 2, values: q.map((f) => f.costs) }], label: 'Quarterly revenue and costs' }),
      b ? `Net result moved from ${kes(a.net)} to ${kes(b.net)}.` : ''), { sub: 'Management accounts, unaudited' })
  }

  ins.category = (rows, title, sub) => (sum(rows, (r) => r.value)
    ? panel(title, C.box(C.parts({ items: rows, label: title })), { sub })
    : none(title, 'Nothing invested yet', 'The split appears once investments are recorded.', 'money', sub))
  ins.catSlot = catSlot
})()
