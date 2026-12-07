/* Admin: Financials and statement uploads. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { ph, panel, formDrawer } = A.ui

  A.page('admin', 'financials', {
    title: 'Financials',
    render: () => ph('Financials', 'Quarterly management accounts and audited annual statements shared with investors.', '<button class="btn btn-primary" data-action="upload">Upload statements</button>') +
      panel('Cash, revenue and spend', A.charts.cash(), { sub: 'Monthly, from accounting' }) +
      panel('Periods', A.shared.financialsTable()),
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
