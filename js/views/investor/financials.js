/* Investor: Financials. GET /aip/investor/financials and /charts/revenue-spend. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort } = A.f
  const { stats, panel, delta, toolbar } = A.ui

  A.page('investor', 'financials', {
    title: 'Financials',
    render() {
      const q = (D.financials || []).filter((s) => /Q\d/.test(s.period))
      const [a, b] = [q[0], q[1]]
      return toolbar('<a class="btn btn-quiet" href="#/i/documents">All documents</a>') +
        stats([
          [a ? `Revenue, ${a.period}` : 'Revenue, latest quarter', kesShort(a && a.revenue), a && b ? delta(a.revenue, b.revenue, b.period) : ''],
          [a ? `Costs, ${a.period}` : 'Costs, latest quarter', kesShort(a && a.costs), a && b ? delta(a.costs, b.costs, b.period) : ''],
          [a ? `Net result, ${a.period}` : 'Net result, latest quarter', kes(a && a.net), b ? `${b.period}: ${kes(b.net)}` : ''],
          ['Statements published', String((D.financials || []).length), 'Management accounts and audited'],
        ]) +
        `<div class="grid g2">${A.insights.quarters(D.financials)}${A.insights.revenueSpend(D.charts.revenueSpend)}</div>` +
        panel('Statements', A.shared.financialsTable(D.financials, false), { sub: 'Management accounts are unaudited. Download the PDF for the full statement.' })
    },
  })
})()
