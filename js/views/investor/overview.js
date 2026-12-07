/* Investor: Overview. The first screen after sign-in. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, kesShort, pct, date, daysTo } = A.f
  const { sum, me, totalIssued } = A.q
  const { stats, panel, ph } = A.ui

  A.page('investor', 'overview', {
    title: 'Overview',
    render() {
      const i = me()
      const shares = sum(i.holdings, (h) => h.shares)
      const invested = sum(i.holdings, (h) => h.amount)
      const open = D.resolutions.filter((r) => r.status === 'Open' && !r.myVote)
      const latest = D.updates.find((u) => u.status === 'Published')
      const runway = D.company.cash / D.company.monthlyBurn
      const value = (m, v) => (m.unit === 'KSh' ? kes(v) : n(v))

      return ph(`Good morning, ${i.name.split(' ')[0]}.`, `Here is where Ardena stands as of ${date(D.today)}. Figures marked verified have been approved by the company.`) +
        stats([
          ['Your shares', n(shares), `${pct(shares / totalIssued(), 2)} of issued shares`],
          ['Amount invested', kes(invested), `${i.holdings.length} investment${i.holdings.length > 1 ? 's' : ''}`],
          ['Value at last round price', kes(shares * D.company.lastPricePerShare), `KSh ${D.company.lastPricePerShare} per share. Not a market value.`],
          ['Company runway', runway.toFixed(1) + ' months', `Cash ${kesShort(D.company.cash)}, spend ${kesShort(D.company.monthlyBurn)} a month`],
        ]) +
        (open.length ? `<div class="notice blue mt-2"><strong>${open.length} vote${open.length > 1 ? 's' : ''} waiting for you.</strong> ${open[0].title}. Closes ${date(open[0].deadline)}. <a class="link" href="#/i/meetings">Vote now</a></div>` : '') +
        `<div class="grid g-21 mt-2">
          ${panel('Cash, revenue and spend', A.charts.cash(), { sub: 'Monthly, January to June 2027' })}
          ${panel('Latest update', `<div class="panel-body"><p class="small">${latest.period} &middot; ${date(latest.date)}</p><h3 style="font-size:1.15rem;font-weight:600;letter-spacing:-.02em;margin-top:.4rem">${latest.title}</h3><p class="small mt-1" style="font-size:.875rem">${latest.summary}</p><a class="btn btn-line mt-3" href="#/i/updates/${latest.id}">Read update</a></div>
            <div class="section-label">Recent activity</div><ul class="rows">${D.notifications.map((x) => `<li><div class="s" style="margin:0">${x.text}</div><div class="r small">${date(x.date)}</div></li>`).join('')}</ul>`)}
        </div>
        <div class="grid g2">
          ${panel('Key metrics, June 2027', `<ul class="rows">${D.metrics.filter((m) => m.status === 'Verified').slice(0, 5).map((m) => `<li><div><div class="t">${m.label}</div><div class="s">${m.definition}</div></div><div class="r"><strong>${value(m, m.value)}</strong><div class="small">was ${value(m, m.prev)}</div></div></li>`).join('')}</ul>`, { action: '<a class="btn btn-quiet" href="#/i/metrics">All metrics</a>' })}
          ${panel('Use of Round 1 funds', A.charts.budget(), { sub: `${kes(sum(D.budget.categories, (c) => c.actual))} spent of ${kes(D.budget.total)}`, action: '<a class="btn btn-quiet" href="#/i/funds">Details</a>' })}
        </div>
        <div class="grid g2">
          ${panel('Coming up', `<ul class="rows">${D.meetings.filter((m) => m.status === 'Scheduled').map((m) => `<li><div><div class="t">${m.title}</div><div class="s">${date(m.date)} at ${m.time} &middot; ${m.place}</div></div><div class="r small">in ${daysTo(m.date)} days</div></li>`).join('')}<li><div><div class="t">Next investor update</div><div class="s">${D.company.reportingCadence}</div></div><div class="r small">${date(D.company.nextUpdate)}</div></li></ul>`, { action: '<a class="btn btn-quiet" href="#/i/meetings">Calendar</a>' })}
          ${panel('Your documents', `<ul class="rows">${D.documents.filter((d) => d.scope === D.currentInvestorId).map((d) => `<li><div><div class="t">${d.name}</div><div class="s">${date(d.date)} &middot; ${d.version}</div></div><div class="r"><button class="link" data-action="download" data-name="${d.name}">Download</button></div></li>`).join('')}</ul>`, { action: '<a class="btn btn-quiet" href="#/i/documents">All documents</a>' })}
        </div>`
    },
  })
})()
