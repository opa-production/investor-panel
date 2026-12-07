/*
 * Sign in, and the two pages the emails link to.
 *
 * One form for everyone: opabackend looks the email up in admins first, then
 * investors. Ardena admins use their Ardena admin email and password; investors
 * use the account from their invitation. Both then enter the 6-digit code.
 *   POST /aip/auth/login -> otp_token; POST /aip/auth/verify-otp -> access token and role
 * #/invitation/<token>      set a password (GET then POST /aip/auth/invitations/<token>)
 * #/reset-password/<token>  choose a new password (POST /aip/auth/password/reset)
 */
;(() => {
  const A = window.Aip
  const S = A.S
  const { esc } = A.f

  const CH = { email: 'your email', sms: 'your phone' }
  const sentTo = () => {
    const ch = (S.channels || ['email']).map((c) => CH[c] || c)
    return ch.length > 1 ? `${ch.slice(0, -1).join(', ')} and ${ch[ch.length - 1]}` : ch[0]
  }

  const frame = (inner) => `<div class="login">
      <div class="login-brand">
        <div class="brand"><b>Aip</b><span>Ardena investor portal</span></div>
        <div><h1>Know where your investment stands.</h1><p>Updates, verified metrics, use of funds, financial statements, documents and votes, in one private place for Ardena shareholders.</p></div>
        <p class="fine">aip.ardena.co.ke &middot; Access is by invitation only. Aip is for existing shareholders and instrument holders. Nothing in it is an offer of securities.</p>
      </div>
      <div class="login-form">${A.themeButton('corner')}${inner}</div>
    </div>`

  A.loginView = () => {
    const code = S.step === 'code'
    const form = code
      ? `<div><h2>Enter your code</h2><p class="small mt-1">We sent a six-digit code to ${sentTo()} for <strong>${esc(S.loginEmail || '')}</strong>. It expires in ${Math.max(1, Math.round((S.expiresIn || 300) / 60))} minutes.</p></div>
        <div class="field"><label for="code">Six-digit code</label><input id="code" class="input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus /></div>
        <button class="btn btn-primary btn-lg btn-full" data-submit>Verify and sign in</button>
        <div style="display:flex;justify-content:space-between"><button type="button" class="link" data-action="loginBack">Use a different account</button><button type="button" class="link" data-action="resendCode">Resend code</button></div>`
      : `<div><h2>Sign in to Aip</h2><p class="small mt-1">Shareholders, note holders and Ardena admins</p></div>
        <div class="field"><label for="em">Email</label><input id="em" class="input" type="email" autocomplete="username" value="${esc(S.loginEmail || '')}" required /></div>
        <div class="field"><label for="pw">Password</label><input id="pw" class="input" type="password" autocomplete="current-password" required /></div>
        <button class="btn btn-primary btn-lg btn-full" data-submit>Continue</button>
        <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><button type="button" class="link" data-action="forgot">Forgot password</button><span class="small">Admins use their Ardena admin login</span></div>`
    return frame(`<form data-form="login" novalidate>${form}</form>`)
  }

  A.inviteView = (token) => {
    if (S.invite && S.invite.token === token) {
      const i = S.invite
      if (i.error) return frame(`<div class="form"><div><h2>Invitation link</h2><p class="small mt-1">${esc(i.error)}</p></div><a class="btn btn-primary btn-lg btn-full" href="#/">Go to sign in</a></div>`)
      return frame(`<form data-form="invite" data-token="${esc(token)}" novalidate>
        <div><h2>Welcome, ${esc(i.name)}</h2><p class="small mt-1">Choose a password for <strong>${esc(i.email)}</strong>. You&rsquo;ll use it with a six-digit code each time you sign in.</p></div>
        <div class="field"><label for="np">Password <span class="hint">at least 10 characters</span></label><input id="np" class="input" type="password" autocomplete="new-password" minlength="10" maxlength="72" required /></div>
        <div class="field"><label for="np2">Repeat password</label><input id="np2" class="input" type="password" autocomplete="new-password" minlength="10" maxlength="72" required /></div>
        <button class="btn btn-primary btn-lg btn-full" data-submit>Set password</button>
      </form>`)
    }
    A.api.get(`/aip/auth/invitations/${encodeURIComponent(token)}`)
      .then((r) => { S.invite = { token, ...r } })
      .catch((e) => { S.invite = { token, error: e.message } })
      .finally(() => A.render())
    return frame('<div class="loading"><span class="loader"></span></div>')
  }

  A.resetView = (token) => frame(`<form data-form="reset" data-token="${esc(token)}" novalidate>
      <div><h2>Choose a new password</h2><p class="small mt-1">This signs you out everywhere else.</p></div>
      <div class="field"><label for="np">New password <span class="hint">at least 10 characters</span></label><input id="np" class="input" type="password" autocomplete="new-password" minlength="10" maxlength="72" required /></div>
      <div class="field"><label for="np2">Repeat password</label><input id="np2" class="input" type="password" autocomplete="new-password" minlength="10" maxlength="72" required /></div>
      <button class="btn btn-primary btn-lg btn-full" data-submit>Save password</button>
      <div><a class="link" href="#/">Back to sign in</a></div>
    </form>`)

  const busy = (f, on) => { const b = f.querySelector('[data-submit]'); if (b) b.disabled = on }
  const pair = (f) => {
    const a = f.querySelector('#np'); const b = f.querySelector('#np2')
    b.setCustomValidity(a.value === b.value ? '' : 'The passwords don’t match.')
    if (!f.checkValidity()) { f.reportValidity(); return null }
    return a.value
  }
  const toLogin = (email) => { S.loginEmail = email || S.loginEmail; S.step = 'login'; history.replaceState(null, '', location.pathname); A.render() }

  A.action('loginBack', () => { S.step = 'login'; A.render() })
  A.action('resendCode', (el) => A.run(el, () => A.api.post('/aip/auth/resend-otp', { otp_token: S.otp }), 'A new code is on its way')
    .then((r) => { S.otp = r.otp_token; S.channels = r.channels || S.channels }).catch(() => {}))
  A.action('forgot', (el) => {
    const em = document.getElementById('em')
    const email = em ? em.value.trim() : ''
    if (!email) { A.ui.toast('Enter your email first, then choose Forgot password.'); if (em) em.focus(); return }
    A.run(el, () => A.api.post('/aip/auth/password/forgot', { email }), 'If an investor account exists for that email, a reset link is on its way. Admins reset on the Ardena admin dashboard.').catch(() => {})
  })

  A.onSubmit('login', async (f) => {
    if (S.step === 'login') {
      if (!f.checkValidity()) { f.reportValidity(); return }
      const email = f.querySelector('#em').value.trim()
      busy(f, true)
      try {
        const r = await A.api.post('/aip/auth/login', { email, password: f.querySelector('#pw').value })
        S.loginEmail = email; S.otp = r.otp_token; S.channels = r.channels; S.expiresIn = r.expires_in; S.step = 'code'
        A.render()
        const c = document.getElementById('code'); if (c) c.focus()
      } catch (e) { A.ui.toast(e.message); busy(f, false) }
      return
    }
    const c = f.querySelector('#code')
    if (!/^\d{6}$/.test(c.value)) { c.setCustomValidity('Enter the six digits we sent you.'); c.reportValidity(); c.setCustomValidity(''); return }
    busy(f, true)
    try {
      const r = await A.api.post('/aip/auth/verify-otp', { otp_token: S.otp, code: c.value })
      A.api.setToken(r.access_token)
      S.role = r.role === 'admin' ? 'admin' : 'investor'
      S.user = { name: r.user.name, email: r.user.email, aipRole: r.aip_role }
      S.step = 'login'; S.otp = null
      try { sessionStorage.setItem('aip-role', S.role); sessionStorage.setItem('aip-user', JSON.stringify(S.user)) } catch (e) { /* ignore */ }
      location.hash = S.role === 'admin' ? '#/a/dashboard' : '#/i/overview'
      A.render()
    } catch (e) { A.ui.toast(e.message); busy(f, false); c.select() }
  })

  A.onSubmit('invite', async (f) => {
    const pw = pair(f); if (!pw) return
    busy(f, true)
    try {
      await A.api.post(`/aip/auth/invitations/${encodeURIComponent(f.dataset.token)}/accept`, { password: pw })
      const email = S.invite && S.invite.email
      S.invite = null
      toLogin(email)
      A.ui.toast('Password set. Sign in to continue.')
    } catch (e) { A.ui.toast(e.message); busy(f, false) }
  })

  A.onSubmit('reset', async (f) => {
    const pw = pair(f); if (!pw) return
    busy(f, true)
    try {
      await A.api.post('/aip/auth/password/reset', { token: f.dataset.token, password: pw })
      toLogin()
      A.ui.toast('Password changed. Sign in with your new password.')
    } catch (e) { A.ui.toast(e.message); busy(f, false) }
  })
})()
