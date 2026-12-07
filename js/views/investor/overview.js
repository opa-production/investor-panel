/* Investor: Overview. KPIs, then the charts that explain how the company is doing. GET /aip/investor/overview and charts. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kesShort, pct, date, time, inDays, esc, month, DASH } = A.f
  const { stats, panel, delta, rows, empty } = A.ui
  const I = A.insights

  A.page('investor', 'overview', {
    title: 'Overview',
    render() {
      const o = D.overview || { kpis: {}, open_votes: [], upcoming: [], recent_documents: [] }
      const k = o.kpis || {}
      const due = (o.open_votes || []).filter((v) => !v.my_vote_cast)
      const latest = o.latest_update
      const rev = k.revenue
      const bk = k.bookings
      const c = D.charts

      return stats([
          ['Your shares', n(k.shares), k.shares ? `${pct(k.pct_issued, 2)} of issued shares` : 'Shown once your holding is recorded'],
          ['Value at last round price', kesShort(k.value_at_last_price), k.invested ? `You invested ${kesShort(k.invested)}. Not a market value.` : 'Not a market value'],
          [rev ? `Company revenue, ${A.f.monthShort(rev.month)}` : 'Company revenue', kesShort(rev && rev.value), rev ? delta(rev.value, rev.prev, 'the month before') : ''],
          [bk ? `Completed bookings, ${A.f.monthShort(bk.month)}` : 'Completed bookings', n(bk && bk.value), bk ? delta(bk.value, bk.prev, 'the month before') : ''],
          ['Cash runway', k.runway_months ? k.runway_months.toFixed(1) + ' months' : DASH, k.cash ? `${kesShort(k.cash)} in the bank` : ''],
        ]) +
        (due.length ? `<div class="notice blue"><strong>${due.length} vote${due.length > 1 ? 's' : ''} waiting for you.</strong> ${esc(due[0].title)}. Closes ${date(due[0].closes_at)}. <a class="link" href="#/i/meetings">Vote now</a></div>` : '') +
        `<div class="grid g2">${I.revenueSpend(c.revenueSpend)}${I.cash(c.cash)}</div>
        <div class="grid g2">${I.metricLine('Completed bookings', 'Trips completed and paid each month', c.bookings && c.bookings.labels, c.bookings && c.bookings.values)}${I.spendParts(D.funds)}</div>
        <div class="grid g3">
          ${panel('Latest update', latest
            ? `<div class="panel-body"><p class="small">${month(latest.period)} &middot; ${date(latest.published_at)}</p><h3 style="font-size:1.1rem;font-weight:600;letter-spacing:-.02em;margin-top:.4rem">${esc(latest.title)}</h3>${latest.summary ? `<p class="small mt-1" style="font-size:.875rem">${esc(latest.summary)}</p>` : ''}<a class="btn btn-line mt-3" href="#/i/updates/${latest.id}">${latest.read_at ? 'Read again' : 'Read update'}</a></div>`
            : empty('No updates yet', 'The first investor update will show here.', { icon: 'doc', small: true }))}
          ${panel('Coming up', rows((o.upcoming || []).map((m) => `<li><div><div class="t">${esc(m.title)}</div><div class="s">${date(m.starts_at)} at ${time(m.starts_at)}</div></div><div class="r small">${inDays(m.starts_at)}</div></li>`), ['Nothing scheduled', 'Meetings and investor calls show here.', { icon: 'calendar', small: true }]), { action: '<a class="btn btn-quiet" href="#/i/meetings">Calendar</a>' })}
          ${panel('Recent documents', rows((o.recent_documents || []).map((d) => `<li><div><div class="t">${esc(d.name)}</div><div class="s">${date(d.created_at)}</div></div><div class="r"><button class="link" data-action="download" data-id="${d.id}" data-name="${esc(d.name)}">Download</button></div></li>`), ['No documents yet', 'Agreements, certificates and company documents will appear here.', { icon: 'doc', small: true }]), { action: '<a class="btn btn-quiet" href="#/i/documents">All</a>' })}
        </div>`
    },
  })
})()
