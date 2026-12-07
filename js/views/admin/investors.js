/* Admin: Investors register, the investor drawer, invitations and change requests. /aip/admin/investors. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { n, kes, esc, date, label, when, DASH } = A.f
  const { sum } = A.q
  const { stats, toolbar, panel, table, tag, drawer, closeDrawer, formDrawer, loader, rows } = A.ui

  A.page('admin', 'investors', {
    title: 'Investors',
    render: () => {
      const list = D.investors || []
      const count = list.length
      const canWrite = A.q.can('investors.write')
      const invite = canWrite ? '<button class="btn btn-primary" data-action="invite">Invite investor</button>' : ''
      const pending = (D.changeRequests || []).filter((c) => c.status === 'pending')
      return toolbar(invite) +
      stats([
        ['Investors', String(count), 'Invited, active, suspended or exited'],
        ['Total invested', kes(sum(list, (i) => i.invested)), 'Shares and notes issued'],
        ['KYC approved', `${list.filter((i) => i.kyc_status === 'approved').length} of ${count}`, 'Before funds are accepted'],
        ['Active on Aip', `${list.filter((i) => i.status === 'active').length} of ${count}`, 'Accepted their invitation'],
      ]) +
      `<div class="grid g2">${A.insights.category((D.investorCharts.by_type || []).map((t, k) => ({ label: label(t.type), value: t.count, slot: k + 1 })), 'Investors by type', 'Invited and active investors', false)}
      ${A.insights.category((D.investorCharts.by_round || []).map((r, k) => ({ label: r.round, value: r.amount, slot: (k % 6) + 1 })), 'Invested by round', 'Shares and notes issued')}</div>` +
      (pending.length ? panel('Change requests', rows(pending.map((c) => `<li><div><div class="t">${esc(c.investor_name)}: ${label(c.field)}</div><div class="s">New value: ${esc(c.new_value)}${c.reason ? ' &middot; ' + esc(c.reason) : ''} &middot; ${when(c.created_at)}</div></div><div class="r">${A.q.isOwner() ? `<button class="link" data-action="decideChange" data-id="${c.id}" data-status="approved">Approve</button> &nbsp;<button class="link" data-action="decideChange" data-id="${c.id}" data-status="rejected">Reject</button>` : tag('pending')}</div></li>`)), { sub: 'Approving records the decision. Edit the register on the investor afterwards.' }) : '') +
      panel(count ? `${count} investor${count === 1 ? '' : 's'}` : 'Register', table(['Name', 'Type', 'Country', '#Invested', '#Shares', 'KYC', 'Status', 'Last sign-in'],
        list.map((i) => `<tr class="click" data-action="investor" data-id="${i.id}"><td><strong>${esc(i.name)}</strong><span class="sub">${esc(i.email)}</span></td><td>${label(i.type)}</td><td>${esc(i.country) || DASH}</td><td class="num">${kes(i.invested)}</td><td class="num">${n(i.shares)}</td><td>${tag(i.kyc_status)}</td><td>${tag(i.status)}</td><td>${i.last_login_at ? date(i.last_login_at) : '<span class="muted">Never</span>'}</td></tr>`),
        ['No investors yet', 'Invite shareholders and note holders. Each gets a one-time link to set a password and two-step sign-in.', { icon: 'people', action: invite }]))
    },
  })

  A.action('investor', (el, d) => {
    const ed = drawer('Investor', 'Loading', loader(), '<button class="btn btn-quiet" data-close>Close</button>')
    A.api.get(`/aip/admin/investors/${d.id}`).then((raw) => {
      const i = A.adapt.position(raw)
      const canWrite = A.q.can('investors.write')
      ed.querySelector('.drawer-head h2').textContent = i.name
      ed.querySelector('.drawer-head p').textContent = `${label(i.type)}${i.country ? ' · ' + i.country : ''}`
      ed.querySelector('.drawer-body').innerHTML = `<div class="section-label">Contact</div><dl class="spec"><div><dt>Email</dt><dd>${esc(i.email)}</dd></div><div><dt>Phone</dt><dd>${esc(i.phone) || DASH}</dd></div><div><dt>Status</dt><dd>${tag(i.status)}</dd></div><div><dt>Last sign-in</dt><dd>${i.last_login_at ? when(i.last_login_at) : 'Never'}</dd></div></dl>
       <div class="section-label">Holdings</div>${table(['Round', '#Shares', '#Amount', 'Certificate', 'Issued'], i.holdings.map((h) => `<tr><td>${esc(h.round)}</td><td class="num">${h.shares ? n(h.shares) : 'Note'}</td><td class="num">${kes(h.amount)}</td><td>${esc(h.certificate_no) || DASH}</td><td>${date(h.issued_on)}</td></tr>`), ['No holdings recorded', 'Record an investment from Rounds and cap table.', { icon: 'money', small: true }])}
       <div class="section-label">KYC</div>${table(['Check', 'Status', 'File'], (raw.kyc || []).map((k) => `<tr><td>${label(k.check)}</td><td>${tag(k.status)}</td><td>${k.has_file ? 'On file' : DASH}</td></tr>`), ['No checks', '', { icon: 'check', small: true }])}
       <div class="section-label">Recent activity</div>${rows((raw.activity || []).slice(0, 8).map((a) => `<li><div class="s" style="margin:0">${esc(label(a.action))}</div><div class="r small">${when(a.at)}</div></li>`), ['No activity yet', '', { icon: 'list', small: true }])}`
      const foot = ed.querySelector('.drawer-foot')
      foot.innerHTML = canWrite ? [
        i.status === 'invited' ? '<button class="btn btn-quiet" data-resend>Resend invitation</button>' : '',
        i.status === 'active' ? '<button class="btn btn-danger" data-status="suspended">Suspend access</button>' : '',
        i.status === 'suspended' ? '<button class="btn btn-quiet" data-status="active">Restore access</button>' : '',
        '<button class="btn btn-quiet" data-edit>Edit details</button>',
        A.q.can('messages.write') ? '<button class="btn btn-primary" data-msg>Message</button>' : '',
      ].join('') : '<button class="btn btn-quiet" data-close>Close</button>'
      foot.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => closeDrawer()))
      const rs = foot.querySelector('[data-resend]')
      if (rs) rs.addEventListener('click', () => A.run(rs, () => A.api.post(`/aip/admin/investors/${i.id}/invite`), 'Invitation sent again').catch(() => {}))
      foot.querySelectorAll('[data-status]').forEach((b) => b.addEventListener('click', () => A.run(b, () => A.api.patch(`/aip/admin/investors/${i.id}`, { status: b.dataset.status }), b.dataset.status === 'suspended' ? `Access suspended for ${i.name}` : `Access restored for ${i.name}`)
        .then(() => { closeDrawer(); A.reload() }).catch(() => {})))
      const ms = foot.querySelector('[data-msg]')
      if (ms) ms.addEventListener('click', () => { S.composeTo = String(i.id); A.actions.newThread() })
      const edt = foot.querySelector('[data-edit]')
      if (edt) edt.addEventListener('click', () => formDrawer('Edit investor', 'Changes to the register are audited.', [
        ['Full name', 'input', null, { name: 'name', value: i.name, required: true }],
        ['Email', 'email', null, { name: 'email', value: i.email, required: true }],
        ['Phone', 'input', null, { name: 'phone', value: i.phone || '' }],
        ['Country', 'input', null, { name: 'country', value: i.country || '' }],
        ['Type', 'select', D.investorTypes.map((t) => ({ value: t, label: label(t) })), { name: 'type', value: i.type }],
      ], 'Save', async (v) => {
        await A.api.patch(`/aip/admin/investors/${i.id}`, { name: v.name, email: v.email, phone: v.phone || null, country: v.country || null, type: v.type })
        A.reload()
        return 'Investor saved'
      }))
    }).catch((e) => { closeDrawer(); A.ui.toast(e.message) })
  })

  A.action('invite', () => formDrawer('Invite investor', 'Creates the investor and emails a one-time link to set a password. Only invite people on the register or holding an instrument.', [
    ['Full name', 'input', null, { name: 'name', required: true }],
    ['Email', 'email', null, { name: 'email', required: true }],
    ['Phone', 'input', null, { name: 'phone' }],
    ['Country', 'input', null, { name: 'country', value: 'Kenya' }],
    ['Type', 'select', D.investorTypes.map((t) => ({ value: t, label: label(t) })), { name: 'type' }],
  ], 'Send invitation', async (v) => {
    await A.api.post('/aip/admin/investors', { name: v.name, email: v.email, phone: v.phone || null, country: v.country || null, type: v.type })
    A.reload()
    return `Invitation sent to ${v.email}`
  }))

  A.action('decideChange', (el, d) => A.run(el, () => A.api.patch(`/aip/admin/change-requests/${d.id}`, { status: d.status }), `Request ${d.status}`)
    .then(() => A.reload()).catch(() => {}))
})()
