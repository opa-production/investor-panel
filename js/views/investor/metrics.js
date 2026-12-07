/* Investor: Company metrics. Verified figures only. */
;(() => {
  const A = window.Aip
  A.page('investor', 'metrics', {
    title: 'Company metrics',
    render: () => A.ui.ph('Company metrics', 'Only figures verified and approved by the company appear here. Each one has a fixed definition, so months can be compared fairly.') +
      A.ui.panel('June 2027', A.shared.metricsTable(false), { sub: 'Gross booking value is money paid by renters, most of which belongs to hosts. It is not company revenue.' }),
  })
})()
