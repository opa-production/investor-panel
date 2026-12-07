/* Investor: Documents. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo } = A.f

  A.page('investor', 'documents', {
    title: 'Documents',
    render() {
      const mine = D.documents.filter((d) => d.scope === 'all' || d.scope === D.currentInvestorId)
      const latest = mine.slice().sort((a, b) => b.date.localeCompare(a.date))[0]
      return A.ui.stats([
        ['Documents available', String(mine.length), 'Watermarked with your name'],
        ['Your personal documents', String(mine.filter((d) => d.scope === D.currentInvestorId).length), 'Agreement and certificate'],
        ['Added in the last 30 days', String(mine.filter((d) => daysTo(d.date) >= -30).length), 'Since ' + date('2027-06-15')],
        ['Latest', latest.name, date(latest.date)],
      ]) + A.shared.documents(false)
    },
  })
})()
