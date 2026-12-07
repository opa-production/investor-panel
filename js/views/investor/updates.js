/* Investor: Updates list and a single update (#/i/updates/<id>). */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo } = A.f

  A.page('investor', 'updates', {
    title: 'Updates',
    render(id) {
      if (id) return A.shared.updateDetail(id, false)
      const pub = D.updates.filter((u) => u.status === 'Published')
      return A.ui.stats([
        ['Updates published', String(pub.length), 'Since Round 1 closed'],
        ['Latest', pub[0].period, date(pub[0].date)],
        ['Next update', date(D.company.nextUpdate), `in ${daysTo(D.company.nextUpdate)} days`],
        ['Reporting', 'Monthly', 'Quarterly accounts, annual audit'],
      ]) + A.ui.panel('All updates', A.shared.updatesList(false))
    },
  })
})()
