/* Admin: Metrics with the draft to verified workflow. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, month, addMonths, DASH } = A.f
  const { lastTwo } = A.q
  const { stats, toolbar, panel, field, input, textarea, drawer, closeDrawer, toast, formDrawer, delta } = A.ui

  A.page('admin', 'metrics', {
    title: 'Metrics',
    render() {
      const [b, bp] = lastTwo(D.metricSeries.bookings)
      const period = D.metrics[0] ? D.metrics[0].period : null
      return toolbar('<button class="btn btn-primary" data-action="addMetric">Add month</button>') +
        stats([
          ['Verified', `${D.metrics.filter((m) => m.status === 'Verified').length} of ${D.metrics.length}`, 'Visible to investors'],
          ['Drafts', String(D.metrics.filter((m) => m.status === 'Draft').length), 'Hidden until verified'],
          ['Period', period || DASH, period ? 'Latest month entered' : 'No months entered yet'],
          ['Completed bookings', n(b), delta(b, bp, 'the month before')],
        ]) +
        `<div class="grid g2">${A.insights.bookings()}${A.insights.activeVehicles()}</div>` +
        panel(period || 'Metrics', A.shared.metricsTable(true), { sub: D.metrics.length ? 'Select a row to edit, attach the source or verify it. Only verified figures reach investors.' : '' })
    },
  })

  A.action('metric', (el, d) => {
    const m = D.metrics.find((x) => x.key === d.key)
    if (!m) return
    const ed = drawer(m.label, m.period,
      `<div class="panel-body form">
        ${field('Value' + (m.unit ? ' (' + m.unit + ')' : ''), input('mv', m.value), 'mv')}
        ${field('Definition', textarea('md', m.definition, 'style="min-height:5rem"'), 'md', 'Shown to investors. Change only with Owner approval.')}
        ${field('Source', A.ctl.select({ id: 'ms', options: ['Booking database export', 'Accounting system', 'Manual count'] }), 'ms-btn')}
        <label class="check"><input type="checkbox" id="mok" ${m.status === 'Verified' ? 'checked' : ''} /> I have checked this figure against its source. Investors will see it.</label>
      </div>`,
      `<button class="btn btn-quiet" data-close>Cancel</button><button class="btn btn-primary" data-save>Save</button>`)
    ed.querySelector('[data-save]').addEventListener('click', () => {
      m.value = Number(ed.querySelector('#mv').value) || m.value
      m.definition = ed.querySelector('#md').value
      m.status = ed.querySelector('#mok').checked ? 'Verified' : 'Draft'
      closeDrawer(); A.refresh(); toast(`${m.label} saved as ${m.status.toLowerCase()}`)
    })
  })

  /* The metrics investors see, with fixed definitions. Used when no month has been entered yet. */
  const LABELS = ['Completed bookings', 'Active vehicles', 'Vehicles listed', 'Gross booking value (KSh)', 'Company revenue (KSh)', 'Vehicle partners', 'Markets served']

  A.action('addMetric', () => {
    const ym = D.today.slice(0, 7)
    formDrawer('Add month', 'Enter each metric with its source. They stay as drafts until verified.', [
      ['Month', 'select', [addMonths(ym, -1), ym].map(month)],
      ...(D.metrics.length ? D.metrics.map((m) => m.label + (m.unit ? ' (' + m.unit + ')' : '')) : LABELS).map((l) => [l, 'input']),
    ], 'Save as draft', 'Metrics saved as draft')
  })
})()
