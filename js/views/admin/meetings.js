/* Admin: Calendar, meetings and resolutions. */
;(() => {
  const A = window.Aip
  const { formDrawer } = A.ui

  A.page('admin', 'meetings', {
    title: 'Meetings and votes',
    render: () => {
      const D = A.D
      const { date, DASH } = A.f
      const r = D.resolutions.find((x) => x.status === 'Open')
      const cast = r ? r.tally.for + r.tally.against + r.tally.abstain : 0
      const next = D.meetings.filter((m) => m.status === 'Scheduled').map((m) => m.date).sort()[0]
      return A.ui.toolbar('<button class="btn btn-quiet" data-action="newMeeting">Schedule meeting</button><button class="btn btn-primary" data-action="newResolution">New resolution</button>') +
        A.ui.stats([
          ['Upcoming meetings', String(D.meetings.filter((m) => m.status === 'Scheduled').length), next ? 'Next: ' + date(next) : 'None scheduled'],
          ['Open resolutions', String(D.resolutions.filter((x) => x.status === 'Open').length), r ? 'Closes ' + date(r.deadline) : 'None open'],
          ['Votes cast', r ? `${cast} of ${cast + r.tally.pending}` : DASH, 'On the open resolution'],
          ['Filings this month', String(D.filings.filter((f) => f.status !== 'Done' && f.due.startsWith(A.S.calMonth)).length), 'Shown on the calendar'],
        ]) + A.shared.meetings(true)
    },
  })

  A.action('newMeeting', () => formDrawer('Schedule meeting', 'Notice periods for general meetings are set by the Companies Act, 2015 and the articles.', [
    ['Title', 'input'],
    ['Type', 'select', ['General meeting', 'Investor call', 'Board meeting']],
    ['Date', 'date'],
    ['Time', 'select', ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:30']],
    ['Place or link', 'input'],
    ['Agenda', 'textarea'],
  ], 'Send notice', 'Meeting notice sent'))

  A.action('newResolution', () => formDrawer('New resolution', 'Circulated to every shareholder with voting rights.', [
    ['Title', 'input'],
    ['Type', 'select', ['Written resolution (ordinary)', 'Written resolution (special)']],
    ['Explanation', 'textarea'],
    ['Voting closes', 'date'],
    ['Supporting document', 'file'],
  ], 'Circulate', 'Resolution circulated to shareholders'))
})()
