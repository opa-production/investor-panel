/* Admin: Investors register, with the investor detail drawer and invitations. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, esc, date } = A.f
  const { sum, round } = A.q
  const { stats, toolbar, panel, table, tag, drawer, closeDrawer, toast, formDrawer } = A.ui

  const invested = (i) => sum(i.holdings, (h) => h.amount)

  A.page('admin', 'investors', {
    title: 'Investors',
    render: () => {
      const total = sum(D.investors, invested)
      const count = D.investors.length
      const types = ['Individual investor', 'Angel investor', 'Strategic investor', 'Institutional investor']
      return toolbar(`${count ? '<button class="btn btn-quiet" data-action="toast" data-msg="Exported to CSV">Export register</button>' : ''}<button class="btn btn-primary" data-action="invite">Invite investor</button>`) +
      stats([
        ['Investors', String(count), 'On the register or holding a note'],
        ['Total invested', kes(total), 'Shares and notes'],
        ['KYC verified', `${D.investors.filter((i) => i.kyc === 'Verified').length} of ${count}`, 'Before funds are accepted'],
        ['Active on Aip', `${D.investors.filter((i) => i.access === 'Active').length} of ${count}`, 'Signed in at least once'],
      ]) +
      `<div class="grid g2">${A.insights.category(types.map((t, k) => ({ label: t, value: sum(D.investors.filter((i) => i.type === t), invested), slot: k + 1 })), 'Invested by investor type', 'Share of all money invested')}
      ${A.insights.category(D.rounds.map((r, k) => ({ label: r.name, value: r.raised, slot: Math.min(6, k + 1) })), 'Invested by round', 'Shares and convertible notes')}</div>` +
      panel(count ? `${count} investor${count === 1 ? '' : 's'}` : 'Register', table(['Name', 'Category', 'Country', '#Invested', '#Shares', 'KYC', 'Documents', 'Access'],
        D.investors.map((i) => `<tr class="click" data-action="investor" data-id="${i.id}"><td><strong>${i.name}</strong><span class="sub">${i.email}</span></td><td>${i.type}</td><td>${i.country}</td><td class="num">${kes(invested(i))}</td><td class="num">${n(sum(i.holdings, (h) => h.shares))}</td><td>${tag(i.kyc)}</td><td>${tag(i.agreements)}</td><td>${tag(i.access)}</td></tr>`),
        ['No investors yet', 'Invite shareholders and note holders. Each gets a one-time link to set a password and two-step sign-in.', { icon: 'people', action: '<button class="btn btn-primary" data-action="invite">Invite investor</button>' }]))
    },
  })

  A.action('investor', (el, d) => {
    const i = D.investors.find((x) => x.id === d.id)
    if (!i) return
    const ed = drawer(esc(i.name), `${i.type} &middot; ${i.country}`,
      `<div class="section-label">Contact</div><dl class="spec"><div><dt>Email</dt><dd>${i.email}</dd></div><div><dt>Phone</dt><dd>${i.phone || '-'}</dd></div>${i.org ? `<div><dt>Organisation</dt><dd>${i.org}</dd></div>` : ''}</dl>
       <div class="section-label">Holdings</div>${table(['Round', '#Shares', '#Amount', 'Date'], i.holdings.map((h) => `<tr><td>${(round(h.round) || {}).name || '-'}</td><td class="num">${h.shares ? n(h.shares) : 'Note'}</td><td class="num">${kes(h.amount)}</td><td>${date(h.date)}</td></tr>`), ['No holdings recorded', '', { icon: 'money', small: true }])}
       <div class="section-label">Status</div><dl class="spec"><div><dt>KYC</dt><dd>${tag(i.kyc)}</dd></div><div><dt>Agreements</dt><dd>${tag(i.agreements)}</dd></div><div><dt>Share certificate</dt><dd>${tag(i.certificate)}</dd></div><div><dt>Access</dt><dd>${tag(i.access)}</dd></div><div><dt>Last sign-in</dt><dd>${i.lastLogin ? date(i.lastLogin) : 'Never'}</dd></div></dl>`,
      `<button class="btn btn-danger" data-suspend>Suspend access</button><button class="btn btn-quiet" data-resend>Resend invitation</button><button class="btn btn-primary" data-msg>Message</button>`)
    ed.querySelector('[data-suspend]').addEventListener('click', () => { i.access = 'Suspended'; closeDrawer(); A.refresh(); toast(`Access suspended for ${i.name}`) })
    ed.querySelector('[data-resend]').addEventListener('click', () => toast('Invitation sent again'))
    ed.querySelector('[data-msg]').addEventListener('click', () => { closeDrawer(); location.hash = '#/a/messages' })
  })

  A.action('invite', () => formDrawer('Invite investor', 'Sends a one-time link to set a password and two-step sign-in. Only invite people on the register or holding an instrument.', [
    ['Full name', 'input'],
    ['Email', 'input'],
    ['Linked holding', 'select', D.rounds.map((r) => r.name)],
    ['Document access', 'select', ['All investor documents', 'Own documents only']],
    ['Invitation expires', 'date'],
  ], 'Send invitation', 'Invitation sent'))
})()
