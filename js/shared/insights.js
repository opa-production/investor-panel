/*
 * Ready-made charts built from the company data, reused across pages.
 * Each returns panel HTML. Series slots are fixed per meaning:
 *   revenue s1, spend s2, cash s1, bookings s1; budget categories by their order.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort, n, pct } = A.f
  const { sum, totalIssued, fullyDiluted, me } = A.q
  const { panel } = A.ui
  const C = A.charts
  const ins = A.insights = {}

  const runway = () => D.company.cash / D.company.monthlyBurn
  const catSlot = (name) => D.budget.categories.findIndex((c) => c.name === name) + 1

  ins.cash = () => panel('Cash in the bank', C.box(
    C.line({ labels: D.months, series: [{ name: 'Cash at month end', slot: 1, values: D.cashSeries.map((d) => d.cash) }], label: 'Cash at month end, January to June 2027' }),
    `Round 1 arrived in March. At ${kesShort(D.company.monthlyBurn)} a month of spend, cash lasts about ${runway().toFixed(1)} months.`), { sub: 'Month-end balance, all accounts' })

  ins.revenueSpend = () => {
    const r = D.cashSeries.map((d) => d.revenue)
    return panel('Revenue against spend', C.box(
      C.columns({ labels: D.months, series: [{ name: 'Company revenue', slot: 1, values: r }, { name: 'Monthly spend', slot: 2, values: D.cashSeries.map((d) => d.burn) }], label: 'Monthly company revenue and spend' }),
      `Revenue grew ${pct((r[r.length - 1] - r[0]) / r[0], 0)} since January and now covers ${pct(r[r.length - 1] / D.company.monthlyBurn, 0)} of monthly spend.`), { sub: 'Monthly, January to June 2027' })
  }

  ins.bookings = () => {
    const b = D.metricSeries.bookings
    return panel('Completed bookings', C.box(
      C.line({ labels: D.months, series: [{ name: 'Completed bookings', slot: 1, values: b }], money: false, label: 'Completed bookings per month' }),
      `Up ${pct((b[b.length - 1] - b[b.length - 2]) / b[b.length - 2], 0)} on May and nearly double January.`), { sub: 'Trips completed and paid each month' })
  }

  ins.activeVehicles = () => panel('Active vehicles', C.box(
    C.line({ labels: D.months, series: [{ name: 'Active vehicles', slot: 1, values: D.metricSeries.active }], money: false, label: 'Active vehicles per month' })), { sub: 'Vehicles with at least one available day' })

  ins.spendParts = (title = 'Where Round 1 money went') => {
    const spent = sum(D.budget.categories, (c) => c.actual)
    return panel(title, C.box(
      C.parts({ items: D.budget.categories.map((c, i) => ({ label: c.name, value: c.actual, slot: i + 1 })), label: 'Round 1 spending by category' })),
      { sub: `${kes(spent)} spent of ${kes(D.budget.total)} (${pct(spent / D.budget.total, 0)})` })
  }

  ins.budgetBars = () => panel('Budget against actual', C.box(C.bars({
    rows: D.budget.categories.map((c, i) => {
      const over = c.actual > c.planned
      return { label: c.name, value: c.actual, max: c.planned, slot: i + 1, display: `${kesShort(c.actual)} of ${kesShort(c.planned)} · ${pct(c.actual / c.planned, 0)}`, note: over ? `Over plan by ${kes(c.actual - c.planned)}, covered from the reserve` : c.note, over }
    }),
  })), { sub: 'The track is the board-approved budget for each category' })

  ins.roundSpend = () => panel('Monthly spend from the round', C.box(
    C.columns({ labels: D.roundSpend.map((r) => r.m), series: [{ name: 'Spent from Round 1', slot: 2, values: D.roundSpend.map((r) => r.amount) }], label: 'Spending from the Round 1 account by month' })), { sub: 'Since the round closed on 31 March' })

  ins.ownership = () => {
    const mine = sum(me().holdings, (h) => h.shares)
    const items = [
      { label: 'Your shares', value: mine, slot: 1, you: true },
      { label: 'Founders and team', value: D.capTable[0].shares, slot: 2 },
      { label: 'Other Round 1 investors', value: D.capTable[2].shares - mine, slot: 3 },
      { label: 'Other early shareholders', value: D.capTable[3].shares, slot: 4 },
      { label: 'Employee option pool', value: D.capTable[1].shares, slot: 5 },
    ]
    return panel('Who owns Ardena', C.box(C.parts({ items, money: false, label: 'Fully diluted share capital' })),
      { sub: `Fully diluted, ${n(fullyDiluted())} shares. Other investors are grouped, never named.` })
  }

  ins.capTable = () => panel('Share capital', C.box(C.parts({
    items: D.capTable.map((c, i) => ({ label: c.holder, value: c.shares, slot: i + 1 })), money: false, label: 'Fully diluted share capital',
  })), { sub: `${n(totalIssued())} issued, ${n(fullyDiluted())} fully diluted` })

  ins.roundsProgress = () => panel('Rounds against target', C.box(C.bars({
    rows: D.rounds.map((r) => ({ label: r.name, value: r.raised, max: r.target, slot: 1, display: `${kesShort(r.raised)} of ${kesShort(r.target)} · ${pct(r.raised / r.target, 0)}`, note: `${r.instrument} · ${r.status}` })),
  })))

  ins.pipelineStages = () => {
    const counts = D.stages.map((s) => D.enquiries.filter((e) => e.stage === s).length)
    const max = Math.max(...counts)
    return panel('Enquiries by stage', C.box(C.bars({
      rows: D.stages.map((s, i) => ({ label: s, value: counts[i], max, slot: 1, display: `${counts[i]} enquir${counts[i] === 1 ? 'y' : 'ies'}` })),
    })), { action: '<a class="btn btn-quiet" href="#/a/pipeline">Pipeline</a>' })
  }

  ins.quarters = () => panel('Revenue against costs by quarter', C.box(
    C.columns({ labels: ['Q1 2027', 'Q2 2027'], series: [{ name: 'Company revenue', slot: 1, values: [D.financials[1].revenue, D.financials[0].revenue] }, { name: 'Costs', slot: 2, values: [D.financials[1].costs, D.financials[0].costs] }], label: 'Quarterly revenue and costs' }),
    `The quarterly loss narrowed from ${kes(-D.financials[1].net)} to ${kes(-D.financials[0].net)}.`), { sub: 'Management accounts, unaudited' })

  ins.category = (rows, title, sub) => panel(title, C.box(C.parts({ items: rows, label: title })), { sub })
  ins.catSlot = catSlot
})()
