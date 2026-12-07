/* Admin: KYC and filings. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, daysTo, inDays, esc } = A.f
  const { stats, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'compliance', {
    title: 'KYC and filings',
    render() {
      const missing = D.kycChecks.filter((k) => k.status === 'Missing')
      const people = [...new Set(missing.map((k) => k.investor))]
      return stats([
          ['Open filings', String(D.filings.filter((f) => f.status !== 'Done').length), 'Confirm dates with the company secretary'],
          ['Due in 30 days', String(D.filings.filter((f) => f.status !== 'Done' && daysTo(f.due) <= 30).length), 'Shown on the dashboard'],
          ['KYC items missing', String(missing.length), 'Funds wait until complete'],
          ['Filed', String(D.filings.filter((f) => f.status === 'Done').length), 'BRS, KRA and members'],
        ]) +
        `<div class="grid g2">
          ${panel('KYC checklist', table(['Investor', 'Check', 'Status'], D.kycChecks.map((k) => `<tr><td>${k.investor}</td><td>${k.item}</td><td>${tag(k.status)}</td></tr>`),
            ['No KYC checks in progress', 'Checks for new investors appear here while they are being verified.', { icon: 'check' }]),
            { sub: 'Funds are only accepted once every check is complete.', action: people.length ? `<button class="btn btn-quiet" data-action="toast" data-msg="${esc(`Reminder sent to ${people.join(', ')}`)}">Send reminder</button>` : '' })}
          ${panel('Rules we follow', `<ul class="rows">
            <li><div><div class="t">Bank transfer only</div><div class="s">No cash and no payments to personal accounts. Each transfer must come from an account in the investor&rsquo;s own name.</div></div></li>
            <li><div><div class="t">Documents before money</div><div class="s">Signed agreement and board approval before funds are received.</div></div></li>
            <li><div><div class="t">Screen every investor</div><div class="s">Identity, source of funds, sanctions and politically exposed person checks.</div></div></li>
            <li><div><div class="t">Keep records</div><div class="s">KYC files are restricted to the Owner and Investor relations roles.</div></div></li></ul>`)}
        </div>
        ${panel('Filings calendar', table(['Filing', 'Authority', 'Due', 'Status', 'Note'], D.filings.slice().sort((a, b) => a.due.localeCompare(b.due)).map((f) => `<tr><td><strong>${f.title}</strong></td><td>${f.authority}</td><td>${date(f.due)}${f.status !== 'Done' ? `<span class="sub">${daysTo(f.due) < 0 ? 'overdue' : inDays(f.due)}</span>` : ''}</td><td>${tag(f.status)}</td><td class="wrap">${f.note || ''}</td></tr>`),
          ['No filings yet', 'Add statutory filings so they show on the calendar and in Needs attention before they fall due.', { icon: 'calendar', action: '<button class="btn btn-primary" data-action="addFiling">Add filing</button>' }]),
          { action: '<a class="btn btn-quiet" href="#/a/meetings">Calendar</a><button class="btn btn-quiet" data-action="addFiling">Add filing</button>' })}`
    },
  })

  A.action('addFiling', () => formDrawer('Add filing', 'Shown on the admin calendar and in Needs attention 30 days before it is due.', [
    ['Filing', 'input'],
    ['Authority', 'select', ['Business Registration Service', 'Kenya Revenue Authority', 'Office of the Data Protection Commissioner', 'Capital Markets Authority', 'Internal']],
    ['Due date', 'date'],
    ['Owner', 'select', ['Unassigned', ...D.admins.map((a) => a.name)]],
    ['Note', 'textarea'],
  ], 'Add filing', 'Filing added'))
})()
