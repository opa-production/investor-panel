/* Investor: Updates list and a single update (#/i/updates/<id>). */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, inDays, DASH } = A.f

  A.page('investor', 'updates', {
    title: 'Updates',
    render(id) {
      if (id) return A.shared.updateDetail(id, false)
      const pub = D.updates.filter((u) => u.status === 'Published')
      return A.ui.stats([
        ['Updates published', String(pub.length), 'From the Ardena team'],
        ['Latest', pub[0] ? pub[0].period : DASH, pub[0] ? date(pub[0].date) : ''],
        ['Next update', date(D.company.nextUpdate), inDays(D.company.nextUpdate)],
        ['Reporting', 'Monthly', 'Quarterly accounts, annual audit'],
      ]) + A.ui.panel('All updates', A.shared.updatesList(false))
    },
  })
})()
