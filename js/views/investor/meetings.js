/* Investor: Calendar, meetings and votes. */
;(() => {
  const A = window.Aip
  A.page('investor', 'meetings', {
    title: 'Meetings and votes',
    render: () => A.ui.ph('Meetings and votes', 'Your calendar of meetings, vote deadlines and reporting dates, and resolutions that need your vote.') + A.shared.meetings(false),
  })
})()
