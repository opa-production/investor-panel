/* Admin: Rounds and cap table. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, kesShort, pct, date } = A.f
  const { totalIssued, fullyDiluted, sum, round } = A.q
  const { stats, toolbar, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'rounds', {
    title: 'Rounds and cap table',
    render() {
      const terms = (r) => (r.price ? `KSh ${r.price}/share, pre-money ${kesShort(r.preMoney)}` : [r.discount && `${r.discount} discount`, r.cap && `cap ${r.cap}`].filter(Boolean).join(', ') || '-')
      const allotments = D.investors.flatMap((i) => i.holdings.filter((h) => h.shares).map((h) => ({ i, h })))
      const priced = D.rounds.find((r) => r.price)
      const newRound = '<button class="btn btn-primary" data-action="newRound">New round</button>'
      return toolbar(`${D.capTable.length ? '<button class="btn btn-quiet" data-action="toast" data-msg="Cap table exported">Export cap table</button>' : ''}${newRound}`) +
        stats([
          ['Raised to date', kesShort(sum(D.rounds, (r) => r.raised)), `${D.rounds.length} round${D.rounds.length === 1 ? '' : 's'}`],
          ['Issued shares', n(totalIssued()), 'Ordinary'],
          ['Fully diluted', n(fullyDiluted()), 'Including the option pool'],
          ['Last price per share', D.company.lastPricePerShare ? 'KSh ' + D.company.lastPricePerShare : A.f.DASH, priced ? priced.name : 'No priced round yet'],
        ]) +
        `<div class="grid g2">${A.insights.capTable()}${A.insights.roundsProgress()}</div>` +
        panel('Rounds', table(['Round', 'Instrument', 'Opened', 'Closed', '#Target', '#Raised', 'Terms', 'Status'], D.rounds.map((r) => `<tr><td><strong>${r.name}</strong><span class="sub">${r.investors} investor${r.investors === 1 ? '' : 's'}</span></td><td>${r.instrument}</td><td>${date(r.opened)}</td><td>${date(r.closed)}</td><td class="num">${kes(r.target)}</td><td class="num">${kes(r.raised)}</td><td>${terms(r)}</td><td>${tag(r.status)}</td></tr>`),
          ['No rounds yet', 'Record a round once the board approves it: shares, notes or other instruments.', { icon: 'money', action: newRound }])) +
        `<div class="grid g2">
          ${panel('Share capital', table(['Holder group', 'Class', '#Shares', '#Issued', '#Fully diluted'], D.capTable.length ? [
            ...D.capTable.map((c) => `<tr><td>${c.holder}</td><td>${c.klass}</td><td class="num">${n(c.shares)}</td><td class="num">${c.klass === 'Options' ? '-' : pct(c.shares / totalIssued())}</td><td class="num">${pct(c.shares / fullyDiluted())}</td></tr>`),
            `<tr><td><strong>Total</strong></td><td></td><td class="num"><strong>${n(fullyDiluted())}</strong></td><td class="num">${n(totalIssued())} issued</td><td class="num">100%</td></tr>`,
          ] : [], ['No share capital recorded', 'Holder groups and their shares appear here.', { icon: 'people' }]))}
          ${panel('Allotments', table(['Investor', 'Round', '#Shares', '#Paid', 'Allotted'], allotments.map(({ i, h }) => `<tr><td>${i.name}</td><td>${(round(h.round) || {}).name || '-'}</td><td class="num">${n(h.shares)}</td><td class="num">${kes(h.amount)}</td><td>${date(h.date)}</td></tr>`),
            ['No allotments yet', 'Shares allotted to investors are listed here.', { icon: 'list' }]))}
        </div>
        <div class="notice warn mt-2"><strong>Before changing the cap table:</strong> a board resolution, any shareholder approvals the articles require, a return of allotment to the Business Registration Service within the legal deadline, and updated registers of members and beneficial owners.</div>`
    },
  })

  A.action('newRound', () => formDrawer('New round', 'Rounds are recorded here after the board approves them.', [
    ['Name', 'input'],
    ['Instrument', 'select', ['Ordinary shares', 'Preference shares', 'Convertible note', 'Other']],
    ['Target (KSh)', 'input'],
    ['Price per share or conversion terms', 'input'],
    ['Opens', 'date', D.today],
    ['Closes', 'date'],
    ['Board resolution', 'file'],
  ], 'Create round', 'Round created as draft'))
})()
