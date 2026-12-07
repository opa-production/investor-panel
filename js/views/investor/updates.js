/* Investor: Updates list and a single update (#/i/updates/<id>). */
;(() => {
  const A = window.Aip
  const D = A.D
  A.page('investor', 'updates', {
    title: 'Updates',
    render(id) {
      if (id) return A.shared.updateDetail(id, false)
      return A.ui.ph('Updates', `The company reports on a set schedule: ${D.company.reportingCadence.toLowerCase()}.`) + A.ui.panel('All updates', A.shared.updatesList(false))
    },
  })
})()
