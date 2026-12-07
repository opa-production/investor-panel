/*
 * Sign in. One form for everyone: the account decides the role.
 * Ardena admins use their existing Ardena admin email and password; investors
 * use the account created from their invitation. Both then enter a 6-digit
 * code sent by email (and SMS where a verified number is on file).
 * Real build: POST /api/v1/aip/auth/login, then /api/v1/aip/auth/verify-otp (docs/API.md).
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { esc } = A.f

  /* Until the API is wired: the backend decides this by looking the email up in admins first, then investors. */
  const roleFor = (email) => {
    const e = email.trim().toLowerCase()
    return D.admins.some((a) => a.email === e) || /@ardena\.co\.ke$/.test(e) ? 'admin' : 'investor'
  }

  A.loginView = () => {
    const code = S.step === 'code'
    const form = code
      ? `<div><h2>Enter your code</h2><p class="small mt-1">We sent a six-digit code to <strong>${esc(S.loginEmail || 'your email')}</strong>${S.loginRole === 'admin' ? ' and your verified phone' : ''}. It expires in 5 minutes.</p></div>
        <div class="field"><label for="code">Six-digit code</label><input id="code" class="input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus /></div>
        <button class="btn btn-primary btn-lg btn-full">Verify and sign in</button>
        <div style="display:flex;justify-content:space-between"><button type="button" class="link" data-action="loginBack">Use a different account</button><button type="button" class="link" data-action="toast" data-msg="A new code is on its way">Resend code</button></div>`
      : `<div><h2>Sign in to Aip</h2><p class="small mt-1">Shareholders, note holders and Ardena admins</p></div>
        <div class="field"><label for="em">Email</label><input id="em" class="input" type="email" autocomplete="username" value="${esc(S.loginEmail || '')}" required /></div>
        <div class="field"><label for="pw">Password</label><input id="pw" class="input" type="password" autocomplete="current-password" required /></div>
        <button class="btn btn-primary btn-lg btn-full">Continue</button>
        <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><button type="button" class="link" data-action="toast" data-msg="If the account exists, a reset link is on its way">Forgot password</button><span class="small">Admins use their Ardena admin login</span></div>`

    return `<div class="mock"><strong>Not connected yet.</strong> Sign-in is not wired to the backend: any password and any six digits pass. An @ardena.co.ke email opens the admin side.</div>
    <div class="login">
      <div class="login-brand">
        <div class="brand"><b>Aip</b><span>Ardena investor portal</span></div>
        <div><h1>Know where your investment stands.</h1><p>Updates, verified metrics, use of funds, financial statements, documents and votes, in one private place for shareholders of Ardena Platforms Africa Ltd.</p></div>
        <p class="fine">aip.ardena.co.ke &middot; Access is by invitation only. Aip is for existing shareholders and instrument holders. Nothing in it is an offer of securities.</p>
      </div>
      <div class="login-form">${A.themeButton('corner')}<form data-form="login" novalidate>${form}</form></div>
    </div>`
  }

  A.action('loginBack', () => { S.step = 'login'; A.render() })

  A.onSubmit('login', (f) => {
    if (S.step === 'login') {
      if (!f.checkValidity()) { f.reportValidity(); return }
      S.loginEmail = f.querySelector('#em').value.trim()
      S.loginRole = roleFor(S.loginEmail)
      S.step = 'code'
      A.render()
      document.getElementById('code').focus()
      return
    }
    const c = f.querySelector('#code')
    if (!/^\d{6}$/.test(c.value)) { c.setCustomValidity('Enter the six digits we sent you.'); c.reportValidity(); c.setCustomValidity(''); return }
    S.role = S.loginRole
    S.step = 'login'
    /* The real build takes the user from /aip/auth/verify-otp. */
    const local = (S.loginEmail || '').split('@')[0].replace(/[._-]+/g, ' ').replace(/(^| )\w/g, (c) => c.toUpperCase())
    S.user = { name: local || 'Signed in', email: S.loginEmail, aipRole: S.role === 'admin' ? 'Ardena admin' : null }
    try { sessionStorage.setItem('aip-role', S.role); sessionStorage.setItem('aip-user', JSON.stringify(S.user)) } catch (e) { /* ignore */ }
    location.hash = S.role === 'admin' ? '#/a/dashboard' : '#/i/overview'
    A.render()
  })
})()
