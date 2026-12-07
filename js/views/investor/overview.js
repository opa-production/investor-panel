/* Investor: Overview. KPIs, then the charts that explain how the company is doing. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kesShort, pct, date, inDays, DASH } = A.f
  const { sum, me, totalIssued, runway, lastTwo } = A.q
  const { stats, panel, delta, rows, empty } = A.ui
  const I = A.insights

  A.page('investor', 'overview', {
    title: 'Overview',
    render() {
      const i = me()
      const shares = sum(i.holdings, (h) => h.shares)
      const invested = sum(i.holdings, (h) => h.amount)
      const open = D.resolutions.filter((r) => r.status === 'Open' && !r.myVote)
      const latest = D.updates.find((u) => u.status === 'Published')
      const [rev, revPrev] = lastTwo(D.metricSeries.revenue)
      const [bk, bkPrev] = lastTwo(D.metricSeries.bookings)
      const r = runway()
      const price = D.company.lastPricePerShare
      const upcoming = [
        ...D.meetings.filter((m) => m.status === 'Scheduled').map((m) => `<li><div><div class="t">${m.title}</div><div class="s">${date(m.date)} at ${m.time}</div></div><div class="r small">${inDays(m.date)}</div></li>`),
        ...(D.company.nextUpdate ? [`<li><div><div class="t">Next investor update</div><div class="s">Monthly</div></div><div class="r small">${date(D.company.nextUpdate)}</div></li>`] : []),
      ]
      const mine = D.documents.filter((d) => i.id && d.scope === i.id)

      return stats([
          ['Your shares', n(shares), totalIssued() ? `${pct(shares / totalIssued(), 2)} of issued shares` : 'Shown once your holding is recorded'],
          ['Value at last round price', price ? kesShort(shares * price) : DASH, invested ? `You invested ${kesShort(invested)}. Not a market value.` : 'Not a market value'],
          ['Company revenue', kesShort(rev), delta(rev, revPrev, 'the month before')],
          ['Completed bookings', n(bk), delta(bk, bkPrev, 'the month before')],
          ['Cash runway', r ? r.toFixed(1) + ' months' : DASH, D.company.cash ? `${kesShort(D.company.cash)} in the bank` : ''],
        ]) +
        (open.length ? `<div class="notice blue"><strong>${open.length} vote${open.length > 1 ? 's' : ''} waiting for you.</strong> ${open[0].title}. Closes ${date(open[0].deadline)}. <a class="link" href="#/i/meetings">Vote now</a></div>` : '') +
        `<div class="grid g2">${I.revenueSpend()}${I.cash()}</div>
        <div class="grid g2">${I.bookings()}${I.spendParts()}</div>
        <div class="grid g3">
          ${panel('Latest update', latest
            ? `<div class="panel-body"><p class="small">${latest.period} &middot; ${date(latest.date)}</p><h3 style="font-size:1.1rem;font-weight:600;letter-spacing:-.02em;margin-top:.4rem">${latest.title}</h3><p class="small mt-1" style="font-size:.875rem">${latest.summary}</p><a class="btn btn-line mt-3" href="#/i/updates/${latest.id}">Read update</a></div>`
            : empty('No updates yet', 'The first investor update will show here.', { icon: 'doc', small: true }))}
          ${panel('Coming up', rows(upcoming, ['Nothing scheduled', 'Meetings and the next update date show here.', { icon: 'calendar', small: true }]), { action: '<a class="btn btn-quiet" href="#/i/meetings">Calendar</a>' })}
          ${panel('Your documents', rows(mine.map((d) => `<li><div><div class="t">${d.name}</div><div class="s">${date(d.date)}</div></div><div class="r"><button class="link" data-action="download" data-name="${A.f.esc(d.name)}">Download</button></div></li>`), ['No documents yet', 'Your agreement and share certificate will appear here.', { icon: 'doc', small: true }]), { action: '<a class="btn btn-quiet" href="#/i/documents">All</a>' })}
        </div>`
    },
  })
})()
