/* Admin: Documents (data room). Upload action lives in financials.js. */
;(() => {
  const A = window.Aip
  A.page('admin', 'documents', {
    title: 'Documents',
    render: () => A.ui.ph('Documents', 'The investor data room. Choose who can see each file; downloads are watermarked and logged.', '<button class="btn btn-primary" data-action="upload">Upload document</button>') + A.shared.documents(true),
  })
})()
