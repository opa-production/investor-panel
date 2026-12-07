/* Admin: Rounds and cap table. /aip/admin/rounds, /cap-table, /rounds/<id>/holdings. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, kesShort, pct, date, esc, label } = A.f
  const { sum } = A.q
  const { stats, toolbar, panel, table, tag, formDrawer } = A.ui

  const cents = (v) => (v === '' || v === null || v === undefined ? null : Math.round(Number(v) * 100))

  A.page('admin', 'rounds', {
    title: 'Rounds and cap table',
    render() {
      const rounds = D.rounds || []
      const cap = D.capTable
      const owner = A.q.isOwner()
      const terms = (r) => (r.price_per_share ? `${kes(r.price_per_share)}/share${r.pre_money ? ', pre-money ' + kesShort(r.pre_money) : ''}` : r.pre_money ? `Cap ${kesShort(r.pre_money)}` : A.f.DASH)
      const priced = rounds.find((r) => r.price_per_share)
      const newRound = owner ? '<button class="btn btn-primary" data-action="newRound">New round</button>' : ''
      return toolbar(`${A.q.can('captable.export') && cap.rows.length ? '<button class="btn btn-quiet" data-action="exportCap">Export cap table</button>' : ''}${owner && rounds.length ? '<button class="btn btn-quiet" data-action="addHolding">Record investment</button>' : ''}${newRound}`) +
        stats([
          ['Raised to date', kesShort(sum(rounds, (r) => r.raised)), `${rounds.length} round${rounds.length === 1 ? '' : 's'}`],
          ['Issued shares', n(cap.total_issued), 'Founders, early holders and investors'],
          ['Fully diluted', n(cap.fully_diluted), 'Including the option pool'],
          ['Last price per share', priced ? kes(priced.price_per_share) : A.f.DASH, priced ? priced.name : 'No priced round yet'],
        ]) +
        `<div class="grid g2">${A.insights.capTable(cap)}${A.insights.roundsProgress(rounds)}</div>` +
        panel('Rounds', table(['Round', 'Instrument', 'Opened', 'Closed', '#Target', '#Raised', 'Terms', 'Status', ''], rounds.map((r) => `<tr><td><strong>${esc(r.name)}</strong></td><td>${label(r.instrument)}</td><td>${date(r.opened_on)}</td><td>${date(r.closed_on)}</td><td class="num">${kes(r.target)}</td><td class="num">${kes(r.raised)}</td><td>${terms(r)}</td><td>${tag(r.status)}</td><td class="num">${owner && r.status === 'open' ? `<button class="link" data-action="closeRound" data-id="${r.id}" data-name="${esc(r.name)}">Close</button>` : ''}</td></tr>`),
          ['No rounds yet', 'Record a round once the board approves it: shares, notes or SAFEs.', { icon: 'money', action: newRound }])) +
        panel('Share register', table(['Holder', 'Kind', '#Shares', '#Of issued', '#Fully diluted'], cap.rows.map((c) => `<tr><td>${esc(c.name)}</td><td>${label(c.kind === 'founder' ? 'Founder' : c.kind)}</td><td class="num">${n(c.shares)}</td><td class="num">${c.kind === 'esop_pool' ? '-' : pct(c.pct)}</td><td class="num">${pct(c.pct_fully_diluted)}</td></tr>`).concat(cap.rows.length ? [`<tr><td><strong>Total</strong></td><td></td><td class="num"><strong>${n(cap.fully_diluted)}</strong></td><td class="num">${n(cap.total_issued)} issued</td><td class="num">100%</td></tr>`] : []),
          ['No shares recorded', '', { icon: 'people' }]), { sub: 'Founders and other registered holders are added in the Company register.', action: '<a class="btn btn-quiet" href="#/a/company">Company register</a>' }) +
        `<div class="notice warn mt-2"><strong>Before changing the cap table:</strong> a board resolution, any shareholder approvals the articles require, a return of allotment to the Business Registration Service within the legal deadline, and updated registers of members and beneficial owners.</div>`
    },
  })

  A.action('newRound', () => formDrawer('New round', 'Record a round after the board approves it.', [
    ['Name', 'input', null, { name: 'name', required: true }],
    ['Instrument', 'select', ['ordinary', 'preference', 'convertible_note', 'safe'].map((v) => ({ value: v, label: label(v) })), { name: 'instrument' }],
    ['Target (KSh)', 'number', null, { name: 'target', required: true }],
    ['Price per share (KSh)', 'number', null, { name: 'price', hint: 'Priced rounds only' }],
    ['Pre-money valuation or cap (KSh)', 'number', null, { name: 'pre' }],
    ['Opens', 'date', D.today, { name: 'opened_on' }],
  ], 'Create round', async (v) => {
    await A.api.post('/aip/admin/rounds', { name: v.name, instrument: v.instrument, status: 'open', target: cents(v.target) || 0, price_per_share: cents(v.price), pre_money: cents(v.pre), opened_on: v.opened_on || null })
    A.reload()
    return 'Round created'
  }))

  A.action('addHolding', () => {
    const investors = (D.investors || []).filter((i) => i.status !== 'exited')
    if (!investors.length) { A.ui.toast('Invite the investor first, from Investors.'); return }
    formDrawer('Record investment', 'Adds an issued holding. Shares are required for share rounds; leave them blank for notes and SAFEs.', [
      ['Round', 'select', D.rounds.map((r) => ({ value: String(r.id), label: r.name })), { name: 'round' }],
      ['Investor', 'select', investors.map((i) => ({ value: String(i.id), label: i.name })), { name: 'investor' }],
      ['Amount paid (KSh)', 'number', null, { name: 'amount', required: true }],
      ['Shares', 'number', null, { name: 'shares' }],
      ['Certificate number', 'input', null, { name: 'cert' }],
      ['Issued on', 'date', D.today, { name: 'issued_on' }],
    ], 'Record', async (v) => {
      await A.api.post(`/aip/admin/rounds/${v.round}/holdings`, { investor_id: Number(v.investor), amount: cents(v.amount), shares: v.shares === '' ? null : Math.round(Number(v.shares)), certificate_no: v.cert || null, issued_on: v.issued_on || null })
      A.reload()
      return 'Investment recorded'
    })
  })

  A.action('closeRound', (el, d) => A.run(el, () => A.api.patch(`/aip/admin/rounds/${d.id}`, { status: 'closed' }), `${d.name} closed`).then(() => A.reload()).catch(() => {}))
  A.action('exportCap', (el) => A.run(el, () => A.api.download('/aip/admin/cap-table.csv', 'cap-table.csv'), 'Cap table downloaded').catch(() => {}))
})()
