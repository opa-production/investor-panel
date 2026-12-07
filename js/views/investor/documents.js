/* Investor: Documents. */
;(() => {
  const A = window.Aip
  A.page('investor', 'documents', {
    title: 'Documents',
    render: () => A.ui.ph('Documents', 'Your signed documents and everything the company shares with investors.') + A.shared.documents(false),
  })
})()
