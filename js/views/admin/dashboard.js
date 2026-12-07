/* Admin: Dashboard. What needs doing today, rounds, engagement and activity. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, date, daysTo } = A.f
  const { sum } = A.q
  const { stats, panel, ph, table, tag, bar } = A.ui

  const item = (href, title, sub, status) => `<li class="click" data-action="go" data-href="${href}" role="button" tabindex="0"><div><div class="t">${title}</div><div class="s">${sub}</div></div><div class="r">${tag(status)}</div></li>`

  A.page('admin', 'dashboard', {
    title: 'Dashboard',
    render() {
      const raised = sum(D.rounds, (r) => r.raised)
      const active = D.investors.filter((i) => i.access === 'Active').length
      const fresh = D.enquiries.filter((e) => e.stage === 'New').length
      const due = D.filings.filter((f) => f.status !== 'Done' && daysTo(f.due) <= 30)
      const attention = [
        fresh ? item('#/a/pipeline', `${fresh} new investor enquiries`, 'Assign an owner and reply within 2 business days.', 'New') : '',
        ...D.kycChecks.filter((k) => k.status === 'Missing').map((k) => item('#/a/compliance', `KYC incomplete: ${k.investor}`, `${k.item} missing. Do not accept funds until complete.`, 'Missing')),
        ...due.map((f) => item('#/a/compliance', f.title, `${f.authority} &middot; due ${date(f.due)}`, f.status)),
        ...D.transactions.filter((t) => !t.receipt).map((t) => item('#/a/funds', `Receipt missing: ${t.desc}`, `${kes(t.amount)} &middot; ${t.category}`, 'Missing')),
        ...D.metrics.filter((m) => m.status === 'Draft').map((m) => item('#/a/metrics', `Metric awaiting verification: ${m.label}`, 'Not shown to investors until verified.', 'Draft')),
        ...D.updates.filter((u) => u.status === 'Draft').map((u) => item('#/a/updates', `${u.title} is a draft`, `Scheduled for ${date(u.date)}.`, 'Draft')),
      ].join('')

      return ph('Dashboard', `Investor relations at a glance, ${date(D.today)}.`, '<a class="btn btn-quiet" href="#/a/updates/new">Write update</a><a class="btn btn-primary" href="#/a/pipeline">Open pipeline</a>') +
        stats([
          ['Raised to date', kes(raised), `Across ${D.rounds.length} rounds`],
          ['Investors', String(D.investors.length), `${active} active on Aip`],
          ['New enquiries', String(fresh), 'From the Early Partners form'],
          ['Cash runway', (D.company.cash / D.company.monthlyBurn).toFixed(1) + ' months', kes(D.company.cash) + ' in the bank'],
        ]) +
        `<div class="grid g-21 mt-2">
          ${panel('Needs attention', `<ul class="rows">${attention}</ul>`)}
          ${panel('Rounds', `<ul class="rows">${D.rounds.map((r) => `<li><div style="flex:1"><div class="t">${r.name}</div><div class="s">${r.instrument} &middot; ${kes(r.raised)} of ${kes(r.target)}</div><div class="mt-1">${bar(r.raised, r.target, 'blue')}</div></div><div class="r">${tag(r.status)}</div></li>`).join('')}</ul>`, { action: '<a class="btn btn-quiet" href="#/a/rounds">Cap table</a>' })}
        </div>
        <div class="grid g2">
          ${panel('Portal engagement', table(['Investor', 'Last sign-in', 'June update'], D.investors.map((i) => `<tr><td>${i.name}</td><td>${i.lastLogin ? date(i.lastLogin) : '<span class="muted">Never</span>'}</td><td>${tag(i.access === 'Active' ? 'Read' : 'Pending')}</td></tr>`)))}
          ${panel('Recent activity', `<ul class="rows">${D.audit.slice(0, 6).map((a) => `<li><div><div class="t" style="font-weight:500">${a.what}</div><div class="s">${a.who}</div></div><div class="r small">${date(a.when)}</div></li>`).join('')}</ul>`, { action: '<a class="btn btn-quiet" href="#/a/audit">Audit log</a>' })}
        </div>`
    },
  })
})()
