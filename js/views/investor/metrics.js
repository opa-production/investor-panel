/* Investor: Company metrics. Verified figures only. GET /aip/investor/metrics. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, kesShort, pct, month } = A.f
  const { lastTwo } = A.q
  const { stats, delta, panel, table } = A.ui

  A.page('investor', 'metrics', {
    title: 'Company metrics',
    render() {
      const m = D.metrics || { months: [], series: {} }
      const s = (k) => m.series[k] || []
      const [b, bp] = lastTwo(s('bookings'))
      const [a, ap] = lastTwo(s('active_vehicles'))
      const [r, rp] = lastTwo(s('revenue'))
      const [g] = lastTwo(s('gbv'))
      const rows = D.metricKeys.map(([key, name, def, money]) => {
        const [v, p] = lastTwo(s(key))
        if (v === null) return ''
        const ch = p ? (v - p) / p : NaN
        const f = money ? kes : n
        return `<tr><td class="wrap"><strong>${name}</strong><span class="sub">${def}</span></td><td class="num"><strong>${f(v)}</strong></td><td class="num">${f(p)}</td><td class="num">${Number.isFinite(ch) ? (ch >= 0 ? '+' : '') + pct(ch) : A.f.DASH}</td></tr>`
      }).filter(Boolean)
      const lastMonth = m.months.filter((mo, i) => D.metricKeys.some(([k]) => s(k)[i] !== null && s(k)[i] !== undefined)).pop()
      return stats([
          ['Completed bookings', n(b), delta(b, bp, 'the month before')],
          ['Active vehicles', n(a), delta(a, ap, 'the month before')],
          ['Company revenue', kesShort(r), delta(r, rp, 'the month before')],
          ['Gross booking value', kesShort(g), 'Paid by renters; mostly owed to hosts'],
        ]) +
        `<div class="grid g2">${A.insights.metricLine('Completed bookings', 'Trips completed and paid each month', m.months, s('bookings'))}${A.insights.metricLine('Active vehicles', 'Vehicles with at least one available day', m.months, s('active_vehicles'))}</div>` +
        panel(lastMonth ? `${month(lastMonth)}, verified` : 'Verified metrics', table(['Metric', '#Latest', '#Month before', '#Change'], rows,
          ['No verified metrics yet', 'Figures appear here once the team has checked them against their source.', { icon: 'chart' }]),
        { sub: 'Each figure has a fixed definition, so months compare fairly. Gross booking value is not company revenue.' })
    },
  })
})()
