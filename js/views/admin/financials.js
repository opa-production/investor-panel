/* Admin: Financials and statement uploads. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, delta, formDrawer } = A.ui
  const { kes, kesShort } = A.f

  A.page('admin', 'financials', {
    title: 'Financials',
    render() {
      const [q, p] = A.q.lastQuarters()
      return toolbar('<button class="btn btn-primary" data-action="upload">Upload statements</button>') +
        stats([
          [q ? `Revenue, ${q.period}` : 'Revenue, latest quarter', kesShort(q && q.revenue), q && p ? delta(q.revenue, p.revenue, p.period) : ''],
          [q ? `Net result, ${q.period}` : 'Net result, latest quarter', kes(q && q.net), p ? 'Previous quarter ' + kes(p.net) : ''],
          ['Cash at quarter end', kesShort(q && q.cashEnd), 'From accounting'],
          ['Monthly spend', kesShort(D.company.monthlyBurn), D.company.monthlyBurn ? 'Latest month' : ''],
        ]) +
        `<div class="grid g2">${A.insights.quarters()}${A.insights.cash()}</div>` +
        panel('Periods', A.shared.financialsTable(), { sub: 'Shared with investors once uploaded' })
    },
  })

  /* Used by Financials and Documents. */
  A.action('upload', () => formDrawer('Upload document', 'Choose carefully who can see it. Personal documents should go to one investor only.', [
    ['File', 'file'],
    ['Name', 'input'],
    ['Category', 'select', ['Legal', 'Financial statements', 'Board and shareholder', 'Your documents']],
    ['Visible to', 'select', ['All investors', ...D.investors.map((i) => i.name)]],
    ['Document date', 'date', D.today],
    ['Notify by email', 'select', ['Yes', 'No']],
  ], 'Upload', 'Document uploaded'))
})()
