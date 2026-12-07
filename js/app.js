/*
 * Aip app: shell, hash router and event wiring. Loaded last.
 * Routes: #/i/<page>[/<param>] for investors, #/a/<page>[/<param>] for admins.
 * Official address: https://aip.ardena.co.ke
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date } = A.f
  const { me } = A.q
  const { icon } = A.ui
  const app = document.getElementById('app')

  /* ---------- Theme ---------- */
  const theme = () => document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  A.themeButton = (cls = '') => {
    const dark = theme() === 'dark'
    return `<button class="icon-btn ${cls}" data-action="theme" aria-label="Switch to ${dark ? 'light' : 'dark'} mode" title="${dark ? 'Light' : 'Dark'} mode">${icon(dark ? 'sun' : 'moon')}</button>`
  }

  const notifications = () => (S.role === 'admin' ? D.adminNotifications : D.notifications)

  function shell(role, route, param) {
    const admin = role === 'admin'
    const prefix = admin ? 'a' : 'i'
    const page = A.pages[role][route]
    const u = S.user || {}
    const user = admin ? { name: u.name || 'Admin', role: u.aipRole || 'Ardena admin' } : { name: me().name || u.name || 'Investor', type: me().type || 'Investor' }
    S.toolbar = ''
    const body = page.render(param)
    const nav = A.nav[role].map(([group, items]) => `<h4>${group}</h4>${items.map(([id, label, badge]) => {
      const k = badge ? badge() : 0
      return `<a href="#/${prefix}/${id}"${id === route ? ' aria-current="page"' : ''}><span>${label}</span>${k ? `<span class="count" aria-label="${k} waiting">${k}</span>` : ''}</a>`
    }).join('')}`).join('')
    const unread = S.notifsSeen ? 0 : notifications().length

    return `<div class="shell">
      <aside class="side${S.menu ? ' open' : ''}" id="side">
        <div class="side-head"><div class="brand"><b>Aip</b><span>${admin ? 'Ardena admin' : 'Ardena investor portal'}</span></div></div>
        <nav class="nav" aria-label="Aip">${nav}</nav>
        <div class="side-foot"><div class="who">${user.name}<span>${admin ? user.role : user.type}</span></div><button class="signout" data-action="signout">${icon('logout')}Sign out</button></div>
      </aside>
      <div class="main">
        <header class="top">
          <button class="icon-btn menu-btn" data-action="menu" aria-controls="side" aria-expanded="${S.menu}" aria-label="Menu">${icon('menu')}</button>
          <h1 class="top-title">${page.title}</h1>
          ${S.toolbar ? `<div class="top-actions">${S.toolbar}</div>` : ''}
          <div class="top-icons">
            ${admin ? '<button class="btn btn-quiet" data-action="preview">View as investor</button>' : ''}
            ${A.themeButton()}
            <button class="icon-btn" data-action="notifs" aria-label="Notifications${unread ? `, ${unread} new` : ''}" title="Notifications">${icon('bell')}${unread ? '<span class="dot"></span>' : ''}</button>
          </div>
        </header>
        <main class="page" id="main">${body}</main>
      </div>
    </div>`
  }

  /*
   * Fetch the data a page needs and put it in Aip.D. Replace this with calls to
   * the endpoints in docs/API.md. While the promise is pending every panel on
   * the page shows the loader; when it settles the page renders again.
   */
  A.load = A.load || (() => Promise.resolve())
  let loaded = null // the route whose data is in hand
  let pending = null // the route being fetched

  function render(opts = {}) {
    A.ctl.close()
    if (!S.role) { loaded = pending = null; document.title = 'Sign in | Aip'; app.innerHTML = A.loginView(); return }
    const role = S.role === 'admin' ? 'admin' : 'investor'
    const want = role === 'admin' ? 'a' : 'i'
    const [, p, route, param] = (location.hash || '').split('/')
    if (p !== want || !A.pages[role][route]) { location.hash = `#/${want}/${want === 'a' ? 'dashboard' : 'overview'}`; return }
    const key = `${role}/${route}/${param || ''}`
    if (loaded !== key && pending !== key) {
      pending = key
      S.loading = true
      A.load(role, route, param)
        .catch((err) => { console.error(err); A.ui.toast('Could not load this page. Please try again.') })
        .finally(() => {
          if (pending !== key) return
          pending = null; loaded = key; S.loading = false
          render({ keep: true })
        })
    }
    app.innerHTML = shell(role, route, param)
    document.title = `${A.pages[role][route].title} | Aip`
    A.shared.scrollThread()
    if (!opts.keep) window.scrollTo(0, 0)
  }
  A.render = render
  A.refresh = () => render({ keep: true })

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
  A.action('settingToggled', (el, d) => A.ui.toast(`${d.label}: ${el.checked ? 'on' : 'off'}`))
  A.action('theme', () => {
    const next = theme() === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = next
    try { localStorage.setItem('aip-theme', next) } catch (e) { /* ignore */ }
    A.refresh()
    const btn = document.querySelector('[data-action="theme"]')
    if (btn) btn.focus()
  })
  A.action('signout', () => {
    S.role = null; S.user = null; S.step = 'login'; S.notifsSeen = false
    try { sessionStorage.removeItem('aip-role'); sessionStorage.removeItem('aip-user') } catch (e) { /* ignore */ }
    history.replaceState(null, '', location.pathname)
    render()
  })
  A.action('preview', () => {
    S.role = 'investor'; S.notifsSeen = false
    try { sessionStorage.setItem('aip-role', 'investor') } catch (e) { /* ignore */ }
    location.hash = '#/i/overview'
    A.ui.toast('Viewing the investor side. Sign out to return.')
  })
  A.action('notifs', () => {
    S.notifsSeen = true
    A.refresh()
    const list = notifications()
    A.ui.drawer('Notifications', list.length ? `${list.length} new` : '', A.ui.rows(list.map((x) => `<li><div class="s" style="margin:0;color:var(--text)">${x.text}</div><div class="r small">${date(x.date)}</div></li>`),
      ['You&rsquo;re all caught up', 'New updates, documents and votes will show up here.', { icon: 'check' }]))
  })

  render()
})()
