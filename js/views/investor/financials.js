/* Investor: Financials. */
;(() => {
  const A = window.Aip
  const { panel, ph } = A.ui

  A.page('investor', 'financials', {
    title: 'Financials',
    render: () => ph('Financials', 'Quarterly management accounts and annual audited statements.') +
      panel('Cash, revenue and spend', A.charts.cash(), { sub: 'Monthly, January to June 2027' }) +
      panel('Summary by period', A.shared.financialsTable(), { action: '<a class="btn btn-quiet" href="#/i/documents">Statements</a>' }),
  })
})()
