/* Investor: Financials. */
;(() => {
  const A = window.Aip
  const { kes, kesShort } = A.f
  const { stats, panel, delta, toolbar } = A.ui

  A.page('investor', 'financials', {
    title: 'Financials',
    render() {
      const [q, p] = A.q.lastQuarters()
      return toolbar('<a class="btn btn-quiet" href="#/i/documents">Statements</a>') +
        stats([
          [q ? `Revenue, ${q.period}` : 'Revenue, latest quarter', kesShort(q && q.revenue), q && p ? delta(q.revenue, p.revenue, p.period) : ''],
          [q ? `Net result, ${q.period}` : 'Net result, latest quarter', kes(q && q.net), p ? 'Previous quarter ' + kes(p.net) : ''],
          ['Cash at quarter end', kesShort(q && q.cashEnd), q ? 'From management accounts' : ''],
          ['Gross booking value', kesShort(q && q.gbv), q && p ? delta(q.gbv, p.gbv, p.period) : 'Paid by renters; mostly owed to hosts'],
        ]) +
        `<div class="grid g2">${A.insights.quarters()}${A.insights.revenueSpend()}</div>` +
        panel('Summary by period', A.shared.financialsTable(), { sub: 'Quarters are management accounts; full years are audited' })
    },
  })
})()
