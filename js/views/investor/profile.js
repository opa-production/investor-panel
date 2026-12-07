/* Investor: Profile, security, notifications and data rights. */
;(() => {
  const A = window.Aip
  const { date } = A.f
  const { me } = A.q
  const { panel, tag, stats, toolbar } = A.ui

  const toggle = (title, sub, on, extra = '') => `<div class="toggle"><div>${title}<div class="s">${sub}</div></div><label class="switch"><input type="checkbox" ${on ? 'checked' : ''} ${extra} aria-label="${title}" data-change="settingToggled" data-label="${title}" /><span></span></label></div>`

  A.page('investor', 'profile', {
    title: 'Profile and security',
    render() {
      const i = me()
      const first = i.holdings.slice().sort((a, b) => a.date.localeCompare(b.date))[0]
      const v = (x) => x || '<span class="muted">Not on file</span>'
      return toolbar('<button class="btn btn-orange" data-action="editProfile">Request a change</button>') +
        stats([
          ['Identity checks', i.kyc || A.f.DASH, 'Completed before your investment'],
          ['Two-step sign-in', 'On', 'Required for every investor'],
          ['Last sign-in', date(i.lastLogin), i.lastLogin ? 'Most recent session' : ''],
          ['Investor since', first ? date(first.date) : A.f.DASH, first ? (A.q.round(first.round) || {}).name || '' : 'No holding recorded yet'],
        ]) +
        `<div class="grid g2">
          ${panel('Your details', `<dl class="spec"><div><dt>Name on register</dt><dd>${v(i.name)}</dd></div><div><dt>Email</dt><dd>${v(i.email)}</dd></div><div><dt>Phone</dt><dd>${v(i.phone)}</dd></div><div><dt>Country of residence</dt><dd>${v(i.country)}</dd></div><div><dt>Investor category</dt><dd>${v(i.type)}</dd></div><div><dt>Identity checks</dt><dd>${i.kyc ? tag(i.kyc) : v('')}</dd></div></dl>`, { sub: 'Changes to the register need a signed request' })}
          ${panel('Security', toggle('Two-step sign-in', 'Required. A six-digit code by email each time you sign in', true, 'disabled') +
            `<div class="toggle"><div>Active sessions<div class="s">This browser</div></div><button class="btn btn-quiet" data-action="toast" data-msg="Other sessions signed out">Sign out others</button></div>
             <div class="toggle"><div>Password<div class="s">Sends a reset link to your email</div></div><button class="btn btn-quiet" data-action="toast" data-msg="Password reset link sent">Change</button></div>`)}
        </div>
        <div class="grid g2">
          ${panel('Email notifications', ['New investor update', 'New document shared with you', 'Votes and meetings', 'Replies to your messages'].map((t) => toggle(t, 'By email', true)).join(''))}
          ${panel('Your data', `<p class="small" style="font-size:.84rem">We hold your details to keep the register of members and meet our legal duties, as described in our Privacy Notice. You can ask for a copy of your data or raise a concern with our Data Protection Officer.</p><div class="actions mt-2"><button class="btn btn-quiet" data-action="toast" data-msg="Data request sent to the Data Protection Officer">Request my data</button></div>`, { pad: true })}
        </div>`
    },
  })

  A.action('editProfile', () => A.ui.formDrawer('Request a change', 'Changes to the register need verification. We will contact you to confirm.',
    [['What should change', 'select', ['Email', 'Phone', 'Address', 'Name on register', 'Bank details']], ['New value', 'input'], ['Reason', 'textarea']], 'Send request', 'Change request sent'))
})()
