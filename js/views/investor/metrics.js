/* Investor: Company metrics. Verified figures only, with their trends. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kesShort } = A.f
  const { stats, delta, panel } = A.ui
  const S = D.metricSeries

  A.page('investor', 'metrics', {
    title: 'Company metrics',
    render: () => stats([
        ['Completed bookings', n(S.bookings[5]), delta(S.bookings[5], S.bookings[4], 'May')],
        ['Active vehicles', n(S.active[5]), delta(S.active[5], S.active[4], 'May')],
        ['Company revenue', kesShort(S.revenue[5]), delta(S.revenue[5], S.revenue[4], 'May')],
        ['Gross booking value', kesShort(S.gbv[5]), 'Paid by renters; mostly owed to hosts'],
      ]) +
      `<div class="grid g2">${A.insights.bookings()}${A.insights.activeVehicles()}</div>` +
      panel('June 2027, verified', A.shared.metricsTable(false), { sub: 'Each figure has a fixed definition, so months compare fairly. Gross booking value is not company revenue.' }),
  })
})()
