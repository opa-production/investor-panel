/* Investor: Financials. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort } = A.f
  const { stats, panel, delta, toolbar } = A.ui
  const [q2, q1] = D.financials

  A.page('investor', 'financials', {
    title: 'Financials',
    render: () => toolbar('<a class="btn btn-quiet" href="#/i/documents">Statements</a>') +
      stats([
        ['Revenue, Q2 2027', kesShort(q2.revenue), delta(q2.revenue, q1.revenue, 'Q1')],
        ['Net result, Q2 2027', kes(q2.net), 'Loss narrowed from ' + kes(-q1.net)],
        ['Cash at 30 June', kesShort(q2.cashEnd), 'After Round 1 spending'],
        ['Gross booking value, Q2', kesShort(q2.gbv), delta(q2.gbv, q1.gbv, 'Q1')],
      ]) +
      `<div class="grid g2">${A.insights.quarters()}${A.insights.revenueSpend()}</div>` +
      panel('Summary by period', A.shared.financialsTable(), { sub: 'Quarters are management accounts; FY 2026 is audited' }),
  })
})()
