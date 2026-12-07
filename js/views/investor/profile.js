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
      return toolbar('<button class="btn btn-quiet" data-action="editProfile">Request a change</button>') +
        stats([
          ['Identity checks', i.kyc, 'Completed before your investment'],
          ['Two-step sign-in', 'On', 'Required for every investor'],
          ['Last sign-in', date(i.lastLogin), 'This browser, Nairobi'],
          ['Investor since', date(i.holdings[0].date), A.q.round(i.holdings[0].round).name],
        ]) +
        `<div class="grid g2">
          ${panel('Your details', `<dl class="spec"><div><dt>Name on register</dt><dd>${i.name}</dd></div><div><dt>Email</dt><dd>${i.email}</dd></div><div><dt>Phone</dt><dd>${i.phone}</dd></div><div><dt>Country of residence</dt><dd>${i.country}</dd></div><div><dt>Investor category</dt><dd>${i.type}</dd></div><div><dt>Identity checks</dt><dd>${tag(i.kyc)}</dd></div></dl>`, { sub: 'Changes to the register need a signed request' })}
          ${panel('Security', toggle('Two-step sign-in', 'Required. A code from your authenticator app each time you sign in', true, 'disabled') +
            `<div class="toggle"><div>Active sessions<div class="s">This browser, Nairobi, signed in today</div></div><button class="btn btn-quiet" data-action="toast" data-msg="Other sessions signed out">Sign out others</button></div>
             <div class="toggle"><div>Password<div class="s">Last changed 12 March 2027</div></div><button class="btn btn-quiet" data-action="toast" data-msg="Password reset link sent">Change</button></div>`)}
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
