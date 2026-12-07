/* Admin: Calendar, meetings and resolutions. /aip/admin/meetings and /aip/admin/resolutions. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, label, DASH } = A.f
  const { formDrawer } = A.ui

  /* A date (YYYY-MM-DD) and time (HH:MM) in Nairobi time, as ISO. */
  const at = (d, t) => `${d}T${t || '00:00'}:00+03:00`

  A.page('admin', 'meetings', {
    title: 'Meetings and votes',
    render: () => {
      const res = D.resolutions || []
      const open = res.filter((x) => x.status === 'open')
      const r = open[0]
      const cast = r && r.for !== undefined ? r.for + r.against + r.abstain : null
      const upcoming = (D.meetings || []).filter((m) => A.shared.meetingStatus(m) === 'scheduled').sort((a, b) => a.starts_at.localeCompare(b.starts_at))
      const tools = [A.q.can('meetings.write') ? '<button class="btn btn-quiet" data-action="newMeeting">Schedule meeting</button>' : '', A.q.isOwner() ? '<button class="btn btn-primary" data-action="newResolution">New resolution</button>' : ''].join('')
      return A.ui.toolbar(tools) +
        A.ui.stats([
          ['Upcoming meetings', String(upcoming.length), upcoming[0] ? 'Next: ' + date(upcoming[0].starts_at) : 'None scheduled'],
          ['Open resolutions', String(open.length), r ? 'Closes ' + date(r.closes_at) : 'None open'],
          ['Shares voted', cast === null ? DASH : A.f.n(cast), r && r.eligible_shares ? `Of ${A.f.n(r.eligible_shares)} eligible` : 'On the open resolution'],
          ['Filings this month', String((D.filings || []).filter((f) => f.status !== 'filed' && f.due_on && f.due_on.startsWith(A.S.calMonth)).length), 'Shown on the calendar'],
        ]) + A.shared.meetings(true)
    },
  })

  A.action('newMeeting', () => formDrawer('Schedule meeting', 'Notice periods for general meetings are set by the Companies Act, 2015 and the articles. Send the notice from the meeting once it is saved.', [
    ['Title', 'input', null, { name: 'title', required: true }],
    ['Type', 'select', ['agm', 'egm', 'investor_call'].map((v) => ({ value: v, label: label(v) })), { name: 'kind' }],
    ['Date', 'date', '', { name: 'date' }],
    ['Time (Nairobi)', 'select', ['08:00', '09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '17:30', '18:00'], { name: 'time', value: '10:00' }],
    ['Place', 'input', null, { name: 'location' }],
    ['Video link', 'input', null, { name: 'join_url', hint: 'Shown to investors before the meeting' }],
  ], 'Save meeting', async (v) => {
    if (!v.date) throw new Error('Choose the meeting date.')
    await A.api.post('/aip/admin/meetings', { title: v.title, kind: v.kind, starts_at: at(v.date, v.time), location: v.location || null, join_url: v.join_url || null })
    A.reload()
    return 'Meeting saved'
  }))

  A.action('sendNotice', (el, d) => A.run(el, () => A.api.post(`/aip/admin/meetings/${d.id}/notice`), `Notice for ${d.title} sent to investors`).then(() => A.reload()).catch(() => {}))

  A.action('newResolution', () => formDrawer('New resolution', 'Circulated to every shareholder with voting rights. Votes are weighted by shares.', [
    ['Title', 'input', null, { name: 'title', required: true }],
    ['Type', 'select', [{ value: 'ordinary', label: 'Ordinary (more than half)' }, { value: 'special', label: 'Special (75%)' }], { name: 'kind' }],
    ['Explanation', 'textarea', null, { name: 'body', required: true }],
    ['Voting opens', 'date', D.today, { name: 'opens' }],
    ['Voting closes', 'date', '', { name: 'closes' }],
    ...((D.meetings || []).length ? [['At meeting', 'select', [{ value: '', label: 'Written resolution, no meeting' }, ...D.meetings.map((m) => ({ value: String(m.id), label: `${m.title}, ${date(m.starts_at)}` }))], { name: 'meeting' }]] : []),
  ], 'Circulate', async (v) => {
    if (!v.opens || !v.closes) throw new Error('Choose when voting opens and closes.')
    if (v.closes < v.opens) throw new Error('Voting must close after it opens.')
    await A.api.post('/aip/admin/resolutions', { title: v.title, kind: v.kind, body: v.body, opens_at: at(v.opens, '00:00'), closes_at: at(v.closes, '23:59'), meeting_id: v.meeting ? Number(v.meeting) : null })
    A.reload()
    return 'Resolution circulated to shareholders'
  }))

  A.action('closeResolution', (el, d) => {
    if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = 'Confirm: close voting now'; return }
    A.run(el, () => A.api.post(`/aip/admin/resolutions/${d.id}/close`), `Voting closed on ${d.title}`).then(() => A.reload()).catch(() => {})
  })
})()
