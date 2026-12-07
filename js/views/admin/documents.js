/* Admin: Documents (data room). Upload action lives in financials.js. */
;(() => {
  const A = window.Aip
  A.page('admin', 'documents', {
    title: 'Documents',
    render: () => {
      const D = A.D
      return A.ui.toolbar('<button class="btn btn-primary" data-action="upload">Upload document</button>') +
        A.ui.stats([
          ['Documents', String(D.documents.length), 'In the data room'],
          ['Shared with all investors', String(D.documents.filter((d) => d.scope === 'all').length), 'Watermarked per investor'],
          ['Personal documents', String(D.documents.filter((d) => d.scope !== 'all').length), 'Visible to one investor'],
          ['Downloads this week', String(D.audit.filter((a) => /Downloaded/.test(a.what)).length), 'Every download is logged'],
        ]) + A.shared.documents(true)
    },
  })
})()
