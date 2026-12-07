/* Admin: KYC and filings. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo } = A.f
  const { ph, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'compliance', {
    title: 'KYC and filings',
    render: () => ph('KYC and filings', 'Investor due diligence and the company filings that follow investment. Dates are examples; confirm each with the company secretary.') +
      `<div class="grid g2">
        ${panel('KYC checklist: Peter Mwangi', table(['Check', 'Status'], D.kycChecks.map((k) => `<tr><td>${k.item}</td><td>${tag(k.status)}</td></tr>`)), { sub: 'Funds are only accepted once every check is complete.', action: '<button class="btn btn-quiet" data-action="toast" data-msg="Reminder sent to Peter Mwangi">Send reminder</button>' })}
        ${panel('Rules we follow', `<ul class="rows">
          <li><div><div class="t">Bank transfer only</div><div class="s">No cash and no payments to personal accounts. Each transfer must come from an account in the investor&rsquo;s own name.</div></div></li>
          <li><div><div class="t">Documents before money</div><div class="s">Signed agreement and board approval before funds are received.</div></div></li>
          <li><div><div class="t">Screen every investor</div><div class="s">Identity, source of funds, sanctions and politically exposed person checks.</div></div></li>
          <li><div><div class="t">Keep records</div><div class="s">KYC files are restricted to the Owner and Investor relations roles.</div></div></li></ul>`)}
      </div>
      ${panel('Filings calendar', table(['Filing', 'Authority', 'Due', 'Status', 'Note'], D.filings.slice().sort((a, b) => a.due.localeCompare(b.due)).map((f) => `<tr><td><strong>${f.title}</strong></td><td>${f.authority}</td><td>${date(f.due)}${f.status !== 'Done' ? `<span class="sub">${daysTo(f.due) < 0 ? 'overdue' : 'in ' + daysTo(f.due) + ' days'}</span>` : ''}</td><td>${tag(f.status)}</td><td class="wrap">${f.note}</td></tr>`)),
        { action: '<a class="btn btn-quiet" href="#/a/meetings">Calendar</a><button class="btn btn-quiet" data-action="addFiling">Add filing</button>' })}`,
  })

  A.action('addFiling', () => formDrawer('Add filing', 'Shown on the admin calendar and in Needs attention 30 days before it is due.', [
    ['Filing', 'input'],
    ['Authority', 'select', ['Business Registration Service', 'Kenya Revenue Authority', 'Office of the Data Protection Commissioner', 'Capital Markets Authority', 'Internal']],
    ['Due date', 'date'],
    ['Owner', 'select', D.admins.map((a) => a.name)],
    ['Note', 'textarea'],
  ], 'Add filing', 'Filing added'))
})()
