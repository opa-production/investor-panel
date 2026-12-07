/* Admin: Calendar, meetings and resolutions. */
;(() => {
  const A = window.Aip
  const { formDrawer } = A.ui

  A.page('admin', 'meetings', {
    title: 'Meetings and votes',
    render: () => A.ui.ph('Meetings and votes', 'The company calendar: meetings, vote deadlines, reporting dates and filings. Schedule meetings and circulate written resolutions.') + A.shared.meetings(true),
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
