/* Admin: Financials and statement uploads. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, delta, formDrawer } = A.ui
  const { kes, kesShort } = A.f
  const [q2, q1] = D.financials

  A.page('admin', 'financials', {
    title: 'Financials',
    render: () => toolbar('<button class="btn btn-primary" data-action="upload">Upload statements</button>') +
      stats([
        ['Revenue, Q2 2027', kesShort(q2.revenue), delta(q2.revenue, q1.revenue, 'Q1')],
        ['Net result, Q2 2027', kes(q2.net), 'Loss narrowed from ' + kes(-q1.net)],
        ['Cash at 30 June', kesShort(q2.cashEnd), 'From accounting'],
        ['Monthly spend', kesShort(D.company.monthlyBurn), 'June 2027'],
      ]) +
      `<div class="grid g2">${A.insights.quarters()}${A.insights.cash()}</div>` +
      panel('Periods', A.shared.financialsTable(), { sub: 'Shared with investors once uploaded' }),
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
