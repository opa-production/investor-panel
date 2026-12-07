/* Investor: Calendar, meetings and votes. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo } = A.f

  A.page('investor', 'meetings', {
    title: 'Meetings and votes',
    render() {
      const waiting = D.resolutions.filter((r) => r.status === 'Open' && !r.myVote)
      const next = D.meetings.filter((m) => m.status === 'Scheduled').sort((a, b) => a.date.localeCompare(b.date))[0]
      const openVote = D.resolutions.find((r) => r.status === 'Open')
      return A.ui.stats([
        ['Votes waiting for you', String(waiting.length), waiting.length ? 'Cast below' : 'You are up to date'],
        ['Next meeting', next ? date(next.date) : '-', next ? next.title : ''],
        ['Vote closes', openVote ? date(openVote.deadline) : '-', openVote ? `in ${daysTo(openVote.deadline)} days` : ''],
        ['Meetings this year', String(D.meetings.length), 'Calls and general meetings'],
      ]) + A.shared.meetings(false)
    },
  })
})()
