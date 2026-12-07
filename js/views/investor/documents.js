/* Investor: Documents. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo, DASH } = A.f
  const { me } = A.q

  A.page('investor', 'documents', {
    title: 'Documents',
    render() {
      const id = me().id
      const mine = D.documents.filter((d) => d.scope === 'all' || (id && d.scope === id))
      const latest = mine.slice().sort((a, b) => b.date.localeCompare(a.date))[0]
      return A.ui.stats([
        ['Documents available', String(mine.length), 'Watermarked with your name'],
        ['Your personal documents', String(mine.filter((d) => id && d.scope === id).length), 'Agreement and certificate'],
        ['Added in the last 30 days', String(mine.filter((d) => daysTo(d.date) >= -30).length), 'Since ' + date(new Date(Date.parse(D.today) - 30 * 864e5).toISOString())],
        ['Latest', latest ? latest.name : DASH, latest ? date(latest.date) : ''],
      ]) + A.shared.documents(false)
    },
  })
})()
