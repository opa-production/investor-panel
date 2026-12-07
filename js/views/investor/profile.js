/* Investor: Profile, security, notifications and data rights. /aip/investor/profile, preferences, change and data requests. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, when, esc, label, DASH } = A.f
  const { panel, tag, stats, toolbar, rows } = A.ui

  const PREFS = [['updates', 'New investor update'], ['documents', 'New document shared with you'], ['votes', 'Votes and meetings'], ['messages', 'Replies to your messages']]
  const toggle = (title, sub, on, attrs = '') => `<div class="toggle"><div>${title}<div class="s">${sub}</div></div><label class="switch"><input type="checkbox" ${on ? 'checked' : ''} ${attrs} aria-label="${title}" /><span></span></label></div>`

  A.page('investor', 'profile', {
    title: 'Profile and security',
    render() {
      const p = D.profile || { kyc_checks: [], preferences: { email: {} }, change_requests: [] }
      const v = (x) => (x ? esc(x) : '<span class="muted">Not on file</span>')
      const prefs = (p.preferences && p.preferences.email) || {}
      return toolbar('<button class="btn btn-orange" data-action="editProfile">Request a change</button>') +
        stats([
          ['Identity checks', p.kyc_status ? label(p.kyc_status) : DASH, 'Completed before funds are accepted'],
          ['Two-step sign-in', 'On', 'A code by email each time'],
          ['Last sign-in', p.last_login_at ? date(p.last_login_at) : DASH, p.last_login_at ? A.f.time(p.last_login_at) : ''],
          ['Account', p.status ? label(p.status) : DASH, 'On the register'],
        ]) +
        `<div class="grid g2">
          ${panel('Your details', `<dl class="spec"><div><dt>Name on register</dt><dd>${v(p.name)}</dd></div><div><dt>Email</dt><dd>${v(p.email)}</dd></div><div><dt>Phone</dt><dd>${v(p.phone)}${p.phone && !p.phone_verified ? ' <span class="small">(not verified)</span>' : ''}</dd></div><div><dt>Country of residence</dt><dd>${v(p.country)}</dd></div><div><dt>Investor category</dt><dd>${p.type ? label(p.type) : v('')}</dd></div><div><dt>Identity checks</dt><dd>${tag(p.kyc_status)}</dd></div></dl>`, { sub: 'Changes to the register need a request and verification' })}
          ${panel('Security', toggle('Two-step sign-in', 'Required. A six-digit code each time you sign in', true, 'disabled') +
            `<div class="toggle"><div>Sessions<div class="s">Signs you out on every device, including this one</div></div><button class="btn btn-quiet" data-action="logoutOthers">Sign out everywhere</button></div>
             <div class="toggle"><div>Password<div class="s">Sends a reset link to your email</div></div><button class="btn btn-quiet" data-action="resetMine">Change</button></div>`)}
        </div>
        <div class="grid g2">
          ${panel('Email notifications', PREFS.map(([k, t]) => toggle(t, 'By email', prefs[k] !== false, `data-change="pref" data-key="${k}"`)).join(''))}
          ${panel('Your data', `<p class="small" style="font-size:.84rem">We hold your details to keep the register of members and meet our legal duties, as described in our Privacy Notice. You can ask for a copy of your data or raise a concern with our Data Protection Officer.</p><div class="actions mt-2"><button class="btn btn-quiet" data-action="dataRequest">Make a data request</button></div>`, { pad: true })}
        </div>` +
        ((p.change_requests || []).length ? panel('Your change requests', rows(p.change_requests.map((c) => `<li><div><div class="t">${label(c.field)}: ${esc(c.new_value)}</div><div class="s">Requested ${when(c.created_at)}</div></div><div class="r">${tag(c.status)}</div></li>`))) : '')
    },
  })

  A.action('editProfile', () => A.ui.formDrawer('Request a change', 'Changes to the register need verification. We will contact you to confirm.', [
    ['What should change', 'select', ['Email', 'Phone', 'Address', 'Name on register', 'Bank details'].map((x) => ({ value: x.toLowerCase(), label: x })), { name: 'field' }],
    ['New value', 'input', null, { name: 'new_value', required: true }],
    ['Reason', 'textarea', null, { name: 'reason' }],
  ], 'Send request', async (v) => {
    await A.api.post('/aip/investor/profile/change-requests', { field: v.field, new_value: v.new_value, reason: v.reason || null })
    A.reload()
    return 'Change request sent'
  }))

  A.action('pref', (el, d) => {
    el.disabled = true
    A.api.put('/aip/investor/preferences', { email: { [d.key]: el.checked } })
      .then(() => A.ui.toast(`Emails ${el.checked ? 'on' : 'off'}`))
      .catch((e) => { el.checked = !el.checked; A.ui.toast(e.message) })
      .finally(() => { el.disabled = false })
  })

  A.action('logoutOthers', (el) => {
    A.run(el, () => A.api.post('/aip/auth/logout-others')).then(() => A.expired()).catch(() => {})
  })

  A.action('resetMine', (el) => {
    const email = D.profile && D.profile.email
    if (!email) return
    A.run(el, () => A.api.post('/aip/auth/password/forgot', { email }), 'A reset link is on its way to your email').catch(() => {})
  })

  A.action('dataRequest', () => A.ui.formDrawer('Data request', 'Goes to our Data Protection Officer.', [
    ['Request', 'select', [['access', 'A copy of my data'], ['correction', 'Correct my data'], ['deletion', 'Delete my data'], ['objection', 'Object to how it is used'], ['other', 'Something else']].map(([value, l]) => ({ value, label: l })), { name: 'kind' }],
    ['Details', 'textarea', null, { name: 'details' }],
  ], 'Send', async (v) => {
    await A.api.post('/aip/investor/data-requests', { kind: v.kind, details: v.details || null })
    return 'Request sent to the Data Protection Officer'
  }))
})()
