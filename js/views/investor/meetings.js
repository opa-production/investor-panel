/* Investor: Calendar, meetings and votes. GET /aip/investor/meetings and /resolutions. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, inDays, DASH } = A.f

  A.page('investor', 'meetings', {
    title: 'Meetings and votes',
    render() {
      const open = (D.resolutions || []).filter((r) => r.status === 'open')
      const waiting = open.filter((r) => !r.my_vote)
      const next = (D.meetings || []).filter((m) => A.shared.meetingStatus(m) === 'scheduled').sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0]
      const closing = open.slice().sort((a, b) => a.closes_at.localeCompare(b.closes_at))[0]
      return A.ui.stats([
        ['Votes waiting for you', String(waiting.length), waiting.length ? 'Cast below' : 'You are up to date'],
        ['Next meeting', next ? date(next.starts_at) : DASH, next ? next.title : 'None scheduled'],
        ['Vote closes', closing ? date(closing.closes_at) : DASH, closing ? inDays(closing.closes_at) : 'No open votes'],
        ['Meetings', String((D.meetings || []).length), 'Calls and general meetings'],
      ]) + A.shared.meetings(false)
    },
  })
})()
