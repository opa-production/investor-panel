/* Investor: Company metrics. Verified figures only, with their trends. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kesShort } = A.f
  const { lastTwo } = A.q
  const { stats, delta, panel } = A.ui

  A.page('investor', 'metrics', {
    title: 'Company metrics',
    render() {
      const S = D.metricSeries
      const [b, bp] = lastTwo(S.bookings)
      const [a, ap] = lastTwo(S.active)
      const [r, rp] = lastTwo(S.revenue)
      const [g] = lastTwo(S.gbv)
      const period = (D.metrics.find((m) => m.status === 'Verified') || {}).period
      return stats([
          ['Completed bookings', n(b), delta(b, bp, 'the month before')],
          ['Active vehicles', n(a), delta(a, ap, 'the month before')],
          ['Company revenue', kesShort(r), delta(r, rp, 'the month before')],
          ['Gross booking value', kesShort(g), 'Paid by renters; mostly owed to hosts'],
        ]) +
        `<div class="grid g2">${A.insights.bookings()}${A.insights.activeVehicles()}</div>` +
        panel(period ? `${period}, verified` : 'Verified metrics', A.shared.metricsTable(false), { sub: 'Each figure has a fixed definition, so months compare fairly. Gross booking value is not company revenue.' })
    },
  })
})()
