/* Investor: Overview. KPIs, then the charts that explain how the company is doing. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, kesShort, pct, date, daysTo } = A.f
  const { sum, me, totalIssued } = A.q
  const { stats, panel, delta } = A.ui
  const I = A.insights

  A.page('investor', 'overview', {
    title: 'Overview',
    render() {
      const i = me()
      const shares = sum(i.holdings, (h) => h.shares)
      const invested = sum(i.holdings, (h) => h.amount)
      const open = D.resolutions.filter((r) => r.status === 'Open' && !r.myVote)
      const latest = D.updates.find((u) => u.status === 'Published')
      const rev = D.metricSeries.revenue
      const bk = D.metricSeries.bookings

      return stats([
          ['Your shares', n(shares), `${pct(shares / totalIssued(), 2)} of issued shares`],
          ['Value at last round price', kesShort(shares * D.company.lastPricePerShare), `You invested ${kesShort(invested)}. Not a market value.`],
          ['Company revenue, June', kesShort(rev[5]), delta(rev[5], rev[4], 'May')],
          ['Completed bookings, June', n(bk[5]), delta(bk[5], bk[4], 'May')],
          ['Cash runway', (D.company.cash / D.company.monthlyBurn).toFixed(1) + ' months', `${kesShort(D.company.cash)} in the bank`],
        ]) +
        (open.length ? `<div class="notice blue"><strong>${open.length} vote${open.length > 1 ? 's' : ''} waiting for you.</strong> ${open[0].title}. Closes ${date(open[0].deadline)}. <a class="link" href="#/i/meetings">Vote now</a></div>` : '') +
        `<div class="grid g2">${I.revenueSpend()}${I.cash()}</div>
        <div class="grid g2">${I.bookings()}${I.spendParts()}</div>
        <div class="grid g3">
          ${panel('Latest update', `<div class="panel-body"><p class="small">${latest.period} &middot; ${date(latest.date)}</p><h3 style="font-size:1.1rem;font-weight:600;letter-spacing:-.02em;margin-top:.4rem">${latest.title}</h3><p class="small mt-1" style="font-size:.875rem">${latest.summary}</p><a class="btn btn-line mt-3" href="#/i/updates/${latest.id}">Read update</a></div>`)}
          ${panel('Coming up', `<ul class="rows">${D.meetings.filter((m) => m.status === 'Scheduled').map((m) => `<li><div><div class="t">${m.title}</div><div class="s">${date(m.date)} at ${m.time}</div></div><div class="r small">in ${daysTo(m.date)} days</div></li>`).join('')}<li><div><div class="t">Next investor update</div><div class="s">Monthly</div></div><div class="r small">${date(D.company.nextUpdate)}</div></li></ul>`, { action: '<a class="btn btn-quiet" href="#/i/meetings">Calendar</a>' })}
          ${panel('Your documents', `<ul class="rows">${D.documents.filter((d) => d.scope === D.currentInvestorId).map((d) => `<li><div><div class="t">${d.name}</div><div class="s">${date(d.date)}</div></div><div class="r"><button class="link" data-action="download" data-name="${d.name}">Download</button></div></li>`).join('')}</ul>`, { action: '<a class="btn btn-quiet" href="#/i/documents">All</a>' })}
        </div>`
    },
  })
})()
