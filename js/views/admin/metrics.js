/*
 * Admin: Metrics. Pick a month, pull its figures from the platform or type
 * them in, then verify the month so investors see it. /aip/admin/metrics.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { n, kes, month, label, pct, DASH } = A.f
  const { stats, toolbar, panel, table, tag, formDrawer } = A.ui

  const monthPicked = () => {
    const m = D.adminMetrics
    if (S.metricMonth && m.months.includes(S.metricMonth)) return S.metricMonth
    const withData = (m.month_status || []).filter((x) => x.has_points).map((x) => x.month)
    return withData.pop() || m.months[m.months.length - 1] || D.today.slice(0, 7)
  }

  A.page('admin', 'metrics', {
    title: 'Metrics',
    render() {
      const m = D.adminMetrics
      const mo = monthPicked()
      const i = m.months.indexOf(mo)
      const st = (m.month_status || []).find((x) => x.month === mo) || {}
      const canWrite = A.q.can('metrics.write')
      const canVerify = A.q.can('metrics.verify')
      const point = (k, j) => ((m.series[k] || [])[j] || {})
      const unverified = (m.month_status || []).filter((x) => x.has_points && !x.verified).length
      const picker = `<div class="filter">${A.ctl.select({ id: 'mm', options: m.months.slice().reverse().map((x) => ({ value: x, label: month(x) })), value: mo, change: 'metricMonth', label: 'Month' })}</div>`
      const rows = D.metricKeys.map(([k, name, def, money]) => {
        const p = point(k, i)
        const prev = point(k, i - 1)
        const f = money ? kes : n
        const ch = p.value !== null && p.value !== undefined && prev.value ? (p.value - prev.value) / prev.value : NaN
        return `<tr${canWrite ? ` class="click" data-action="editMetric" data-key="${k}"` : ''}><td class="wrap"><strong>${name}</strong><span class="sub">${def}</span></td><td class="num"><strong>${f(p.value)}</strong></td><td class="num">${f(prev.value)}</td><td class="num">${Number.isFinite(ch) ? (ch >= 0 ? '+' : '') + pct(ch) : DASH}</td><td>${p.source ? label(p.source) : DASH}</td><td>${p.value === null || p.value === undefined ? '<span class="muted">Not entered</span>' : tag(p.verified ? 'verified' : 'draft')}</td></tr>`
      })
      return toolbar(`${canWrite ? '<button class="btn btn-quiet" data-action="recompute">Pull from platform</button>' : ''}${canVerify && st.has_points && !st.verified ? '<button class="btn btn-primary" data-action="verifyMonth">Verify month</button>' : ''}`) +
        stats([
          ['Month', month(mo), st.verified ? 'Verified, visible to investors' : st.has_points ? 'Not yet verified' : 'No figures yet'],
          ['Months verified', String((m.month_status || []).filter((x) => x.verified).length), 'In the last 12 months'],
          ['Waiting for verification', String(unverified), 'Hidden from investors'],
          ['Completed bookings', n(point('bookings', i).value), month(mo)],
        ]) +
        `<div class="grid g2">${A.insights.metricLine('Completed bookings', 'All entered figures, verified or not', m.months, (m.series.bookings || []).map((p) => p.value))}${A.insights.metricLine('Company revenue', 'All entered figures, verified or not', m.months, (m.series.revenue || []).map((p) => p.value), true)}</div>` +
        panel(month(mo), table(['Metric', '#' + month(mo), '#Month before', '#Change', 'Source', 'Status'], rows),
          { sub: canWrite ? 'Select a metric to type in or correct its figure. Pull from platform fills everything but markets. A changed figure needs verifying again.' : 'Only verified months reach investors.', action: picker })
    },
  })

  A.action('metricMonth', (el) => { S.metricMonth = el.value; A.refresh() })

  A.action('editMetric', (el, d) => {
    const mo = monthPicked()
    const [, name, , money] = D.metricKeys.find(([k]) => k === d.key)
    const i = D.adminMetrics.months.indexOf(mo)
    const cur = ((D.adminMetrics.series[d.key] || [])[i] || {}).value
    formDrawer(name, `${month(mo)}. Saving marks the month for verification again.`, [
      [money ? 'Value (KSh)' : 'Value', 'number', null, { name: 'value', value: cur === null || cur === undefined ? '' : cur, required: true }],
      ['Source', 'input', null, { name: 'note', hint: 'Where it came from, for example manual or accounting. Up to 30 characters.' }],
    ], 'Save', async (v) => {
      const value = money ? Math.round(Number(v.value) * 100) : Math.round(Number(v.value))
      await A.api.put(`/aip/admin/metrics/${d.key}/${mo}`, { value, source: (v.note || 'manual').slice(0, 30) })
      A.reload()
      return `${name} saved for ${month(mo)}`
    })
  })

  A.action('recompute', (el) => {
    const mo = monthPicked()
    A.run(el, () => A.api.post(`/aip/admin/metrics/${mo}/recompute`), `Figures for ${month(mo)} pulled from the platform`).then(() => A.reload()).catch(() => {})
  })
  A.action('verifyMonth', (el) => {
    const mo = monthPicked()
    A.run(el, () => A.api.post(`/aip/admin/metrics/${mo}/verify`), `${month(mo)} verified. Investors can now see it.`).then(() => A.reload()).catch(() => {})
  })
})()
