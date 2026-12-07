/* Admin: Metrics with the draft to verified workflow. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { ph, panel, field, input, textarea, drawer, closeDrawer, toast, formDrawer } = A.ui

  A.page('admin', 'metrics', {
    title: 'Metrics',
    render: () => ph('Metrics', 'Each metric has a fixed definition. Investors only see figures marked verified, after the Finance role has checked the source.', '<button class="btn btn-primary" data-action="addMetric">Add month</button>') +
      panel('June 2027', A.shared.metricsTable(true), { sub: 'Select a row to edit, attach the source or verify it.' }),
  })

  A.action('metric', (el, d) => {
    const m = D.metrics.find((x) => x.key === d.key)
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

  A.action('addMetric', () => formDrawer('Add month', 'Enter each metric with its source. They stay as drafts until verified.', [
    ['Month', 'select', ['July 2027', 'August 2027']],
    ...D.metrics.map((m) => [m.label + (m.unit ? ' (' + m.unit + ')' : ''), 'input']),
  ], 'Save as draft', 'Metrics saved as draft'))
})()
