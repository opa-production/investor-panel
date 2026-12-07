/* Investor: Updates list and a single update (#/i/updates/<id>). GET /aip/investor/updates[/<id>]. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, month, DASH } = A.f

  A.page('investor', 'updates', {
    title: 'Updates',
    render(id) {
      if (id) return A.shared.updateDetail(false)
      const list = D.updates || []
      return A.ui.stats([
        ['Updates published', String(list.length), 'From the Ardena team'],
        ['Latest', list[0] ? month(list[0].period) : DASH, list[0] ? date(list[0].published_at) : ''],
        ['Unread', String(list.filter((u) => !u.read_at).length), 'Marked read when opened'],
        ['Reporting', 'Monthly', 'Quarterly accounts, annual audit'],
      ]) + A.ui.panel('All updates', A.shared.updatesList(false))
    },
  })
})()
