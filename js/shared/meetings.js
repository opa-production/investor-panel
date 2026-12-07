/* Shared by investor and admin: calendar, meetings and resolutions with voting. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date, time, month, addMonths, inDays, daysTo, esc, label, n } = A.f
  const { tag, bar, panel, rows, empty } = A.ui
  const sh = A.shared = A.shared || {}

  const KIND = { meeting: 'Meeting', vote: 'Vote closes', filing: 'Filing due' }
  const day = (s) => (s ? String(s).slice(0, 10) : null)
  sh.meetingStatus = (m) => (Date.parse(m.starts_at) >= Date.now() ? 'scheduled' : 'held')

  sh.calendarEvents = (admin) => {
    const ev = []
    ;(D.meetings || []).forEach((m) => ev.push({ date: day(m.starts_at), title: m.title, kind: 'meeting', detail: `${time(m.starts_at)}${m.location ? ' · ' + m.location : ''}` }))
    ;(D.resolutions || []).filter((r) => r.status === 'open').forEach((r) => ev.push({ date: day(r.closes_at), title: r.title, kind: 'vote', detail: label(r.kind) + ' resolution' }))
    if (admin) (D.filings || []).filter((f) => f.status !== 'filed' && f.due_on).forEach((f) => ev.push({ date: day(f.due_on), title: f.title, kind: 'filing', detail: f.authority || '' }))
    return ev.filter((e) => e.date).sort((a, b) => a.date.localeCompare(b.date))
  }

  sh.calendar = (admin) => {
    const ev = sh.calendarEvents(admin)
    const ym = S.calMonth
    const inMonth = ev.filter((e) => e.date.startsWith(ym))
    const nav = `<button class="icon-btn" data-action="calNav" data-dir="-1" aria-label="Previous month">${A.ctl.arrow(-1)}</button><button class="btn btn-quiet" data-action="calToday">Today</button><button class="icon-btn" data-action="calNav" data-dir="1" aria-label="Next month">${A.ctl.arrow(1)}</button>`
    const legend = `<div class="legend cal-legend">${Object.keys(KIND).filter((k) => admin || k !== 'filing').map((k) => `<span><i class="sw k-${k}"></i>${KIND[k]}</span>`).join('')}</div>`
    return `<div class="grid g-21">
      ${panel(month(ym), A.ctl.calendar(ym, ev) + legend, { action: nav })}
      ${panel('This month', inMonth.length ? `<ul class="rows">${inMonth.map((e) => `<li><div><div class="t">${esc(e.title)}</div><div class="s">${KIND[e.kind]}${e.detail ? ' &middot; ' + esc(e.detail) : ''}</div></div><div class="r"><strong>${date(e.date)}</strong>${daysTo(e.date) >= 0 ? `<div class="small">${inDays(e.date)}</div>` : ''}</div></li>`).join('')}</ul>` : empty('Nothing this month', 'Meetings, vote deadlines and filings for the month show here.', { icon: 'calendar', small: true }))}
    </div>`
  }

  const voteRow = (r, admin) => {
    let extra = ''
    if (admin && r.for !== undefined) {
      const cast = r.for + r.against + r.abstain
      const total = cast + (r.not_voted || 0) || 1
      extra = `<div class="mt-2">${bar(r.for, total, 'blue')}<p class="small mt-1">Shares for ${n(r.for)} &middot; against ${n(r.against)} &middot; abstain ${n(r.abstain)} &middot; not yet voted ${n(r.not_voted)}</p></div>` +
        (r.status === 'open' && A.q.isOwner() ? `<div class="actions mt-2"><button class="btn btn-quiet" data-action="closeResolution" data-id="${r.id}" data-title="${esc(r.title)}">Close voting and record result</button></div>` : '')
    } else if (!admin) {
      const mine = r.my_vote
      extra = mine
        ? `<p class="small mt-2">You voted <strong>${label(mine.choice)}</strong> with ${n(mine.shares)} shares on ${date(mine.voted_at)}.</p>`
        : r.status === 'open'
          ? `<div class="actions mt-2">${['for', 'against', 'abstain'].map((v) => `<button class="btn btn-quiet" data-action="vote" data-id="${r.id}" data-choice="${v}">${label(v)}</button>`).join('')}</div><p class="small mt-1">A vote can't be changed once cast.</p>`
          : '<p class="small mt-2">You did not vote.</p>'
    }
    return `<li><div style="flex:1"><div class="t">${esc(r.title)}</div><div class="s">${label(r.kind)} resolution &middot; opens ${date(r.opens_at)} &middot; closes ${date(r.closes_at)}</div>${r.body ? `<p class="s mt-1">${esc(r.body)}</p>` : ''}${extra}</div><div class="r">${tag(r.status)}</div></li>`
  }

  const meetingRow = (m, admin) => {
    const st = sh.meetingStatus(m)
    const actions = admin
      ? (st === 'scheduled' && A.q.isOwner() ? `<div class="actions mt-2"><button class="btn btn-quiet" data-action="sendNotice" data-id="${m.id}" data-title="${esc(m.title)}">${m.notice_sent_at ? 'Send notice again' : 'Send notice to investors'}</button></div>` : '')
      : (m.join_url && st === 'scheduled' ? `<div class="actions mt-2"><a class="btn btn-quiet" href="${esc(m.join_url)}" target="_blank" rel="noopener">Join link</a></div>` : '')
    const docs = [m.notice_document_id && !admin ? `<button class="link" data-action="download" data-id="${m.notice_document_id}" data-name="Notice: ${esc(m.title)}">Notice</button>` : '', m.minutes_document_id && !admin ? `<button class="link" data-action="download" data-id="${m.minutes_document_id}" data-name="Minutes: ${esc(m.title)}">Minutes</button>` : ''].filter(Boolean).join(' &nbsp;')
    return `<li><div><div class="t">${esc(m.title)}</div><div class="s">${label(m.kind)} &middot; ${date(m.starts_at)} at ${time(m.starts_at)}${m.location ? ' &middot; ' + esc(m.location) : ''}${admin && m.notice_sent_at ? ' &middot; notice sent ' + date(m.notice_sent_at) : ''}</div>${docs ? `<div class="small mt-1">${docs}</div>` : ''}${actions}</div><div class="r">${tag(st)}</div></li>`
  }

  sh.meetings = (admin) => sh.calendar(admin) + `<div class="grid g-12">
      ${panel('Meetings', rows((D.meetings || []).slice().sort((a, b) => b.starts_at.localeCompare(a.starts_at)).map((m) => meetingRow(m, admin)), admin
        ? ['No meetings yet', 'Schedule a general meeting or investor call, then send the notice to every investor.', { icon: 'calendar', action: A.q.can('meetings.write') ? '<button class="btn btn-quiet" data-action="newMeeting">Schedule meeting</button>' : '' }]
        : ['No meetings scheduled', 'General meetings and investor calls will appear here.', { icon: 'calendar' }]))}
      ${panel('Resolutions and votes', rows((D.resolutions || []).map((r) => voteRow(r, admin)), admin
        ? ['No resolutions yet', 'Circulate a written resolution and track share-weighted votes as they come in.', { icon: 'check', action: A.q.isOwner() ? '<button class="btn btn-quiet" data-action="newResolution">New resolution</button>' : '' }]
        : ['No resolutions to vote on', 'When a resolution needs your vote it will appear here.', { icon: 'check' }]), { sub: 'Votes are weighted by shares. Ordinary resolutions pass on more than half of the votes cast, special ones on 75%.' })}
    </div>`

  A.action('calNav', (el, d) => { S.calMonth = addMonths(S.calMonth, Number(d.dir)); A.refresh() })
  A.action('calToday', () => { S.calMonth = D.today.slice(0, 7); A.refresh() })
  A.action('vote', (el, d) => {
    A.run(el, () => A.api.post(`/aip/investor/resolutions/${d.id}/vote`, { choice: d.choice }), `Vote recorded: ${label(d.choice)}`)
      .then(() => A.reload()).catch(() => {})
  })
})()
