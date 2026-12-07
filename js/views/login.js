/* Sign in: role choice, email and password, then a two-step code. */
;(() => {
  const A = window.Aip
  const S = A.S

  A.loginView = () => {
    const admin = S.loginRole === 'admin'
    const code = S.step === 'code'
    const form = code
      ? `<div><h2>Enter your code</h2><p class="small mt-1">Open your authenticator app and enter the six-digit code for Aip.</p></div>
        <div class="field"><label for="code">Six-digit code</label><input id="code" class="input" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus /></div>
        <button class="btn btn-primary btn-lg btn-full">Verify and sign in</button>
        <button type="button" class="link" data-action="loginBack" style="justify-self:start">Use a different account</button>`
      : `<div><h2>Sign in to Aip</h2><p class="small mt-1">${admin ? 'Company administrators' : 'Shareholders and note holders'}</p></div>
        <div class="seg-toggle" role="group" aria-label="Sign in as"><button type="button" aria-pressed="${!admin}" data-action="loginRole" data-role="investor">Investor</button><button type="button" aria-pressed="${admin}" data-action="loginRole" data-role="admin">Admin</button></div>
        <div class="field"><label for="em">Email</label><input id="em" class="input" type="email" autocomplete="username" value="${admin ? 'deon@ardena.co.ke' : 'amina.w@example.com'}" required /></div>
        <div class="field"><label for="pw">Password</label><input id="pw" class="input" type="password" autocomplete="current-password" value="sample-password" required /></div>
        <button class="btn btn-primary btn-lg btn-full">Continue</button>
        <div style="display:flex;justify-content:space-between"><button type="button" class="link" data-action="toast" data-msg="Reset link sent if the account exists">Forgot password</button><span class="small">Invitation only</span></div>`

    return `<div class="mock"><strong>Mockup.</strong> Sample data only. Any email and password work; any six digits pass the code step.</div>
    <div class="login">
      <div class="login-brand">
        <div class="brand"><b>Aip</b><span>Ardena investor portal</span></div>
        <div><h1>Know where your investment stands.</h1><p>Updates, verified metrics, use of funds, financial statements, documents and votes, in one private place for shareholders of Ardena Platforms Africa Ltd.</p></div>
        <p class="fine">aip.ardena.co.ke &middot; Access is by invitation only. Aip is for existing shareholders and instrument holders. Nothing in it is an offer of securities.</p>
      </div>
      <div class="login-form">${A.themeButton('corner')}<form data-form="login" novalidate>${form}</form></div>
    </div>`
  }

  A.action('loginRole', (el, d) => { S.loginRole = d.role; A.render() })
  A.action('loginBack', () => { S.step = 'login'; A.render() })

  A.onSubmit('login', (f) => {
    if (S.step === 'login') {
      if (!f.checkValidity()) { f.reportValidity(); return }
      S.step = 'code'
      A.render()
      document.getElementById('code').focus()
      return
    }
    const c = f.querySelector('#code')
    if (!/^\d{6}$/.test(c.value)) { c.setCustomValidity('Enter the six digits from your authenticator app.'); c.reportValidity(); c.setCustomValidity(''); return }
    S.role = S.loginRole
    S.step = 'login'
    try { sessionStorage.setItem('aip-role', S.role) } catch (e) { /* ignore */ }
    location.hash = S.role === 'admin' ? '#/a/dashboard' : '#/i/overview'
    A.render()
  })
})()
