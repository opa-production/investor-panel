/* Investor: Documents. GET /aip/investor/documents. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo, DASH } = A.f

  A.page('investor', 'documents', {
    title: 'Documents',
    render() {
      const docs = D.documents || []
      const latest = docs[0]
      return A.ui.stats([
        ['Documents available', String(docs.length), 'Watermarked with your name'],
        ['Your personal documents', String(docs.filter((d) => d.scope === 'investor').length), 'Agreements and certificates'],
        ['Added in the last 30 days', String(docs.filter((d) => daysTo(d.created_at) >= -30).length), 'New since last month'],
        ['Latest', latest ? latest.name : DASH, latest ? date(latest.created_at) : ''],
      ]) + A.shared.documents(false)
    },
  })
})()
