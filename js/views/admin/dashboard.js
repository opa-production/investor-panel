/* Admin: Dashboard. KPIs, raising and pipeline charts, then what needs doing. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort, date, daysTo, DASH } = A.f
  const { sum, runway } = A.q
  const { stats, panel, table, tag, toolbar, rows } = A.ui
  const I = A.insights

  const item = (href, title, sub, status) => `<li class="click" data-action="go" data-href="${href}" role="button" tabindex="0"><div><div class="t">${title}</div><div class="s">${sub}</div></div><div class="r">${tag(status)}</div></li>`

  A.page('admin', 'dashboard', {
    title: 'Dashboard',
    render() {
      const raised = sum(D.rounds, (r) => r.raised)
      const active = D.investors.filter((i) => i.access === 'Active').length
      const fresh = D.enquiries.filter((e) => e.stage === 'New').length
      const due = D.filings.filter((f) => f.status !== 'Done' && daysTo(f.due) <= 30)
      const latest = D.updates.find((u) => u.status === 'Published')
      const r = runway()
      const attention = [
        fresh ? item('#/a/pipeline', `${fresh} new investor enquir${fresh === 1 ? 'y' : 'ies'}`, 'Assign an owner and reply within 2 business days.', 'New') : '',
        ...D.kycChecks.filter((k) => k.status === 'Missing').map((k) => item('#/a/compliance', `KYC incomplete: ${k.investor}`, `${k.item} missing. Do not accept funds until complete.`, 'Missing')),
        ...due.map((f) => item('#/a/compliance', f.title, `${f.authority} &middot; due ${date(f.due)}`, f.status)),
        ...D.transactions.filter((t) => !t.receipt).map((t) => item('#/a/funds', `Receipt missing: ${t.desc}`, `${kes(t.amount)} &middot; ${t.category}`, 'Missing')),
        ...D.metrics.filter((m) => m.status === 'Draft').map((m) => item('#/a/metrics', `Metric awaiting verification: ${m.label}`, 'Not shown to investors until verified.', 'Draft')),
        ...D.updates.filter((u) => u.status === 'Draft').map((u) => item('#/a/updates', `${u.title} is a draft`, `Scheduled for ${date(u.date)}.`, 'Draft')),
      ].filter(Boolean)

      return toolbar('<a class="btn btn-quiet" href="#/a/updates/new">Write update</a><a class="btn btn-primary" href="#/a/pipeline">Open pipeline</a>') +
        stats([
          ['Raised to date', kesShort(raised), D.rounds.length ? `Across ${D.rounds.length} round${D.rounds.length === 1 ? '' : 's'}` : 'No rounds yet'],
          ['Investors', String(D.investors.length), `${active} active on Aip`],
          ['New enquiries', String(fresh), 'From the Early Partners form'],
          ['Cash runway', r ? r.toFixed(1) + ' months' : DASH, D.company.cash ? kesShort(D.company.cash) + ' in the bank' : 'Waiting for cash figures'],
        ]) +
        `<div class="grid g3">${I.roundsProgress()}${I.pipelineStages()}${I.cash()}</div>
        <div class="grid g-21">
          ${panel('Needs attention', rows(attention, ['All clear', 'Enquiries, missing KYC, filings due and drafts waiting for you show here.', { icon: 'check' }]))}
          ${panel('Recent activity', rows(D.audit.slice(0, 6).map((a) => `<li><div><div class="t" style="font-weight:500">${a.what}</div><div class="s">${a.who}</div></div><div class="r small">${date(a.when)}</div></li>`), ['No activity yet', 'Changes by admins and investor downloads are logged here.', { icon: 'list' }]), { action: '<a class="btn btn-quiet" href="#/a/audit">Audit log</a>' })}
        </div>` +
        panel('Investor engagement', table(['Investor', 'Last sign-in', latest ? latest.title : 'Latest update', 'Access'], D.investors.map((i) => `<tr><td>${i.name}</td><td>${i.lastLogin ? date(i.lastLogin) : '<span class="muted">Never</span>'}</td><td>${tag(i.access === 'Active' ? 'Read' : 'Pending')}</td><td>${tag(i.access)}</td></tr>`),
          ['No investors yet', 'Invite investors on the register and see who signs in and reads each update.', { icon: 'people', action: '<a class="btn btn-quiet" href="#/a/investors">Investors</a>' }]))
    },
  })
})()
