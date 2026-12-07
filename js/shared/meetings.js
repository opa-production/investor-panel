/* Shared by investor and admin: calendar, meetings and resolutions with voting. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date, month, addMonths, inDays, daysTo } = A.f
  const { tag, bar, panel, rows, empty } = A.ui
  const sh = A.shared = A.shared || {}

  const KIND = { meeting: 'Meeting', vote: 'Vote closes', update: 'Investor update', filing: 'Filing due' }

  sh.calendarEvents = (admin) => {
    const ev = []
    D.meetings.forEach((m) => ev.push({ date: m.date, title: m.title, kind: 'meeting', detail: `${m.time} · ${m.place}` }))
    D.resolutions.filter((r) => r.status === 'Open').forEach((r) => ev.push({ date: r.deadline, title: r.title, kind: 'vote', detail: r.kind }))
    if (D.company.nextUpdate) ev.push({ date: D.company.nextUpdate, title: 'Next investor update', kind: 'update', detail: 'Monthly update published' })
    if (admin) D.filings.filter((f) => f.status !== 'Done').forEach((f) => ev.push({ date: f.due, title: f.title, kind: 'filing', detail: f.authority }))
    return ev.sort((a, b) => a.date.localeCompare(b.date))
  }

  sh.calendar = (admin) => {
    const ev = sh.calendarEvents(admin)
    const ym = S.calMonth
    const inMonth = ev.filter((e) => e.date.startsWith(ym))
    const nav = `<button class="icon-btn" data-action="calNav" data-dir="-1" aria-label="Previous month">${A.ctl.arrow(-1)}</button><button class="btn btn-quiet" data-action="calToday">Today</button><button class="icon-btn" data-action="calNav" data-dir="1" aria-label="Next month">${A.ctl.arrow(1)}</button>`
    const legend = `<div class="legend cal-legend">${Object.keys(KIND).filter((k) => admin || k !== 'filing').map((k) => `<span><i class="sw k-${k}"></i>${KIND[k]}</span>`).join('')}</div>`
    return `<div class="grid g-21">
      ${panel(month(ym), A.ctl.calendar(ym, ev) + legend, { action: nav })}
      ${panel('This month', inMonth.length ? `<ul class="rows">${inMonth.map((e) => `<li><div><div class="t">${e.title}</div><div class="s">${KIND[e.kind]} &middot; ${e.detail}</div></div><div class="r"><strong>${date(e.date)}</strong>${daysTo(e.date) >= 0 ? `<div class="small">${inDays(e.date)}</div>` : ''}</div></li>`).join('')}</ul>` : empty('Nothing this month', 'Meetings, vote deadlines and updates for the month show here.', { icon: 'calendar', small: true }))}
    </div>`
  }

  sh.meetings = (admin) => {
    const vote = (r) => {
      const t = r.tally
      const total = t.for + t.against + t.abstain + t.pending || 1
      const tally = `<div class="mt-2">${bar(t.for, total, 'blue')}<p class="small mt-1">For ${t.for} &middot; Against ${t.against} &middot; Abstain ${t.abstain} &middot; Not yet voted ${t.pending}</p></div>`
      const mine = admin ? '' : r.status === 'Open'
        ? (r.myVote ? `<p class="small mt-2">You voted <strong>${r.myVote}</strong>. You can change your vote until ${date(r.deadline)}.</p>` : '') +
          `<div class="actions mt-2">${['For', 'Against', 'Abstain'].map((v) => `<button class="btn ${r.myVote === v ? 'btn-primary' : 'btn-quiet'}" data-action="vote" data-id="${r.id}" data-choice="${v}" aria-pressed="${r.myVote === v}">${v}</button>`).join('')}</div>`
        : `<p class="small mt-2">You voted <strong>${r.myVote || 'no vote'}</strong>.</p>`
      return `<li><div style="flex:1"><div class="t">${r.title}</div><div class="s">${r.kind} &middot; opened ${date(r.opened)} &middot; closes ${date(r.deadline)}</div><p class="s mt-1">${r.detail}</p>${tally}${mine}</div><div class="r">${tag(r.status)}</div></li>`
    }
    const meeting = (m) => `<li><div><div class="t">${m.title}</div><div class="s">${date(m.date)} at ${m.time} &middot; ${m.place}</div><ol class="s mt-1" style="list-style:decimal;padding-left:1.1rem">${(m.agenda || []).map((a) => `<li>${a}</li>`).join('')}</ol>${m.status === 'Scheduled' && !admin ? `<div class="actions mt-2"><button class="btn btn-quiet" data-action="toast" data-msg="Attendance confirmed. A calendar invitation is on its way.">Confirm attendance</button><button class="btn btn-quiet" data-action="toast" data-msg="Calendar file downloaded">Add to calendar</button></div>` : ''}</div><div class="r">${tag(m.status)}</div></li>`
    return sh.calendar(admin) + `<div class="grid g-12">
      ${panel('Meetings', rows(D.meetings.map(meeting), admin
        ? ['No meetings yet', 'Schedule a general meeting or investor call and notice goes to every shareholder.', { icon: 'calendar', action: '<button class="btn btn-quiet" data-action="newMeeting">Schedule meeting</button>' }]
        : ['No meetings scheduled', 'General meetings and investor calls will appear here with their agenda.', { icon: 'calendar' }]), {})}
      ${panel('Resolutions and votes', rows(D.resolutions.map(vote), admin
        ? ['No resolutions yet', 'Circulate a written resolution and track votes as they come in.', { icon: 'check', action: '<button class="btn btn-quiet" data-action="newResolution">New resolution</button>' }]
        : ['No resolutions to vote on', 'When a resolution needs your vote it will appear here.', { icon: 'check' }]), { sub: 'Written resolutions need the majority set by the Companies Act, 2015 and the articles.' })}
    </div>`
  }

  A.action('calNav', (el, d) => { S.calMonth = addMonths(S.calMonth, Number(d.dir)); A.refresh() })
  A.action('calToday', () => { S.calMonth = D.today.slice(0, 7); A.refresh() })
  A.action('vote', (el, d) => {
    const r = D.resolutions.find((x) => x.id === d.id)
    if (r.myVote) r.tally[r.myVote.toLowerCase()]--
    else r.tally.pending--
    r.tally[d.choice.toLowerCase()]++
    r.myVote = d.choice
    A.refresh()
    A.ui.toast(`Vote recorded: ${d.choice}`)
  })
})()
