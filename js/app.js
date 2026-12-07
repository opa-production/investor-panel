/*
 * Aip app: shell, hash router and event wiring. Loaded last.
 * Routes: #/i/<page>[/<param>] for investors, #/a/<page>[/<param>] for admins,
 * and, signed out, #/invitation/<token> and #/reset-password/<token> from the emails.
 * Official address: https://aip.ardena.co.ke
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date, esc, label } = A.f
  const { icon } = A.ui
  const app = document.getElementById('app')

  /* Links in notifications and emails that name a page differently. */
  const ALIAS = { kyc: 'compliance' }

  /* ---------- Theme ---------- */
  const theme = () => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light')
  A.themeButton = (cls = '') => {
    const dark = theme() === 'dark'
    return `<button class="icon-btn ${cls}" data-action="theme" aria-label="Switch to ${dark ? 'light' : 'dark'} mode" title="${dark ? 'Light' : 'Dark'} mode">${icon(dark ? 'sun' : 'moon')}</button>`
  }

  const allowed = (role, perm) => role !== 'admin' || !perm || !D.me || A.q.can(perm)

  function shell(role, route, param) {
    const admin = role === 'admin'
    const prefix = admin ? 'a' : 'i'
    const page = A.pages[role][route]
    const u = S.user || {}
    S.toolbar = ''
    const body = page.render(param)
    const nav = A.nav[role].map(([group, list]) => {
      const links = list.filter(([, , , perm]) => allowed(role, perm)).map(([id, text, key]) => {
        const k = key ? D.nav[key] || 0 : 0
        return `<a href="#/${prefix}/${id}"${id === route ? ' aria-current="page"' : ''}><span>${text}</span>${k ? `<span class="count" aria-label="${k} waiting">${k}</span>` : ''}</a>`
      }).join('')
      return links ? `<h4>${group}</h4>${links}` : ''
    }).join('')
    const unread = D.notifications.unread || 0

    return `<div class="shell">
      <aside class="side${S.menu ? ' open' : ''}" id="side">
        <div class="side-head"><div class="brand"><b>Aip</b><span>${admin ? 'Ardena admin' : 'Ardena investor portal'}</span></div></div>
        <nav class="nav" aria-label="Aip">${nav}</nav>
        <div class="side-foot"><div class="who">${esc(u.name || '')}<span>${admin ? label(u.aipRole || 'admin') : 'Investor'}</span></div><button class="signout" data-action="signout">${icon('logout')}Sign out</button></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn menu-btn" data-action="menu" aria-controls="side" aria-expanded="${S.menu}" aria-label="Menu">${icon('menu')}</button>
          <h1 class="top-title">${page.title}</h1>
          ${S.toolbar && !S.loading ? `<div class="top-actions">${S.toolbar}</div>` : ''}
          <div class="top-icons">
            ${A.themeButton()}
            <button class="icon-btn" data-action="notifs" aria-label="Notifications${unread ? `, ${unread} new` : ''}" title="Notifications">${icon('bell')}${unread ? '<span class="dot"></span>' : ''}</button>
          </div>
        </header>
        <main class="page" id="main">${body}</main>
      </div>
    </div>`
  }

  let loaded = null // the route whose data is in hand
  let pending = null // the route being fetched

  function render(opts = {}) {
    A.ctl.close()
    const parts = (location.hash || '').split('/')
    if (!S.role || !A.api.token) {
      loaded = pending = null
      if (S.role) signedOut()
      if (parts[1] === 'invitation' && parts[2]) { document.title = 'Set your password | Aip'; app.innerHTML = A.inviteView(parts[2]); return }
      if (parts[1] === 'reset-password' && parts[2]) { document.title = 'Reset password | Aip'; app.innerHTML = A.resetView(parts[2]); return }
      document.title = 'Sign in | Aip'
      app.innerHTML = A.loginView()
      return
    }
    const role = S.role === 'admin' ? 'admin' : 'investor'
    const want = role === 'admin' ? 'a' : 'i'
    let [, p, route, param] = parts
    if (ALIAS[route]) { location.hash = `#/${p}/${ALIAS[route]}${param ? '/' + param : ''}`; return }
    const home = want === 'a' ? 'dashboard' : 'overview'
    if (p !== want || !A.pages[role][route]) { location.hash = `#/${want}/${home}`; return }
    const key = `${role}/${route}/${param || ''}`
    if (loaded !== key && pending !== key) {
      pending = key
      S.loading = true
      A.load(role, route, param)
        .catch((err) => { if (err.status !== 401) { console.error(err); A.ui.toast(err.message || 'Could not load this page.') } })
        .finally(() => {
          if (pending !== key) return
          pending = null; loaded = key; S.loading = false
          if (S.role) render({ keep: true })
        })
    }
    app.innerHTML = shell(role, route, param)
    document.title = `${A.pages[role][route].title} | Aip`
    A.shared.scrollThread()
    if (!opts.keep) window.scrollTo(0, 0)
  }
  A.render = render
  A.refresh = () => render({ keep: true })
  /* Fetch the current page's data again (after a change) and redraw. */
  A.reload = () => new Promise((resolve) => {
    loaded = null
    const [, , route, param] = (location.hash || '').split('/')
    const role = S.role === 'admin' ? 'admin' : 'investor'
    const key = `${role}/${route}/${param || ''}`
    pending = key
    A.load(role, route, param)
      .catch((err) => { if (err.status !== 401) A.ui.toast(err.message || 'Could not refresh this page.') })
      .finally(() => { if (pending === key) { pending = null; loaded = key }; if (S.role) render({ keep: true }); resolve() })
  })

  function signedOut() {
    A.api.setToken(null)
    S.role = null; S.user = null; S.step = 'login'
    D.me = null; D.nav = {}; D.notifications = { items: [], unread: 0 }
    try { sessionStorage.removeItem('aip-role'); sessionStorage.removeItem('aip-user') } catch (e) { /* ignore */ }
  }
  /* Called by the API client on a 401. */
  A.expired = () => {
    signedOut()
    history.replaceState(null, '', location.pathname)
    render()
    A.ui.toast('Your session has ended. Please sign in again.')
  }

  window.addEventListener('hashchange', () => { S.menu = false; A.ui.closeDrawer(true); render() })

  /* Event wiring: [data-action] clicks, form[data-form] submits, [data-change] inputs. */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]')
    if (!el) return
    const fn = A.actions[el.dataset.action]
    if (fn && el.type !== 'checkbox') fn(el, el.dataset, e)
  })
  document.addEventListener('submit', (e) => {
    const fn = A.submits[e.target.dataset.form]
    if (fn) { e.preventDefault(); fn(e.target, e) }
  })
  document.addEventListener('change', (e) => {
    const t = e.target
    const fn = t.dataset && A.actions[t.dataset.change]
    if (fn) fn(t, t.dataset, e)
  })
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"][data-action]')) { e.preventDefault(); e.target.click() }
  })

  /* App-wide actions. */
  A.action('toast', (el, d) => A.ui.toast(d.msg))
  A.action('go', (el, d) => { location.hash = d.href })
  A.action('menu', () => { S.menu = !S.menu; A.refresh() })
  A.action('theme', () => {
    const next = theme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('aip-theme', next) } catch (e) { /* ignore */ }
    A.refresh()
    const btn = document.querySelector('[data-action="theme"]')
    if (btn) btn.focus()
  })
  A.action('signout', () => {
    A.api.post('/aip/auth/logout').catch(() => {})
    signedOut()
    history.replaceState(null, '', location.pathname)
    render()
  })
  A.action('notifs', () => {
    const list = D.notifications.items || []
    const unread = list.filter((x) => !x.read_at).length
    const el = A.ui.drawer('Notifications', unread ? `${unread} new` : '', A.ui.rows(list.map((x) => `<li${x.link ? ` class="click" data-action="notifGo" data-href="${esc(x.link)}" role="button" tabindex="0"` : ''}><div><div class="s" style="margin:0;color:var(--text);${x.read_at ? '' : 'font-weight:600'}">${esc(x.text)}</div></div><div class="r small">${date(x.created_at)}</div></li>`),
      ['You&rsquo;re all caught up', 'New updates, documents and votes will show up here.', { icon: 'check' }]),
      unread ? '<button class="btn btn-quiet" data-read-all>Mark all as read</button>' : '')
    const btn = el.querySelector('[data-read-all]')
    if (btn) {
      btn.addEventListener('click', () => A.run(btn, () => A.api.post('/aip/notifications/read', { all: true })).then(() => {
        list.forEach((x) => { x.read_at = x.read_at || new Date().toISOString() })
        D.notifications.unread = 0
        A.ui.closeDrawer(); A.refresh()
      }).catch(() => {}))
    }
  })
  A.action('notifGo', (el, d) => { A.ui.closeDrawer(true); location.hash = d.href })

  render()
})()
