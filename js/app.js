/*
 * Aip app: shell, hash router and event wiring. Loaded last.
 * Routes: #/i/<page>[/<param>] for investors, #/a/<page>[/<param>] for admins.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { date } = A.f
  const { me } = A.q
  const app = document.getElementById('app')

  function shell(role, route, param) {
    const admin = role === 'admin'
    const prefix = admin ? 'a' : 'i'
    const page = A.pages[role][route]
    const user = admin ? D.admins[0] : me()
    const nav = A.nav[role].map(([group, items]) => `<h4>${group}</h4>${items.map(([id, label, badge]) => {
      const k = badge ? badge() : 0
      return `<a href="#/${prefix}/${id}"${id === route ? ' aria-current="page"' : ''}><span>${label}</span>${k ? `<span class="count" aria-label="${k} waiting">${k}</span>` : ''}</a>`
    }).join('')}`).join('')

    return `<div class="shell">
      <aside class="side${S.menu ? ' open' : ''}" id="side">
        <div class="side-head"><div class="brand"><b>Aip</b><span>${admin ? 'Ardena admin' : 'Ardena investor portal'}</span></div></div>
        <nav class="nav" aria-label="Aip">${nav}</nav>
        <div class="side-foot"><div class="who">${user.name}<span>${admin ? user.role : user.type}</span></div><button class="btn btn-dark" data-action="signout">Sign out</button></div>
      </aside>
      <div class="main">
        <div class="mock"><strong>Mockup.</strong> Sample data only. Nothing here describes real investors or real company figures.</div>
        <div class="top">
          <button class="btn btn-quiet menu-btn" data-action="menu" aria-controls="side" aria-expanded="${S.menu}">Menu</button>
          <div class="crumb">${admin ? 'Admin' : 'Aip'} / <strong>${page.title}</strong></div>
          <div class="top-actions">${admin ? '<button class="btn btn-quiet" data-action="preview">View as investor</button>' : `<button class="btn btn-quiet" data-action="notifs">Notifications (${D.notifications.length})</button>`}</div>
        </div>
        <main class="page" id="main">${page.render(param)}</main>
      </div>
    </div>`
  }

  function render(opts = {}) {
    A.ctl.close()
    if (!S.role) { document.title = 'Sign in | Aip'; app.innerHTML = A.loginView(); return }
    const role = S.role === 'admin' ? 'admin' : 'investor'
    const want = role === 'admin' ? 'a' : 'i'
    const [, p, route, param] = (location.hash || '').split('/')
    if (p !== want || !A.pages[role][route]) { location.hash = `#/${want}/${want === 'a' ? 'dashboard' : 'overview'}`; return }
    app.innerHTML = shell(role, route, param)
    document.title = `${A.pages[role][route].title} | Aip`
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
  A.action('signout', () => {
    S.role = null; S.step = 'login'
    try { sessionStorage.removeItem('aip-role') } catch (e) { /* ignore */ }
    history.replaceState(null, '', location.pathname)
    render()
  })
  A.action('preview', () => {
    S.role = 'investor'
    try { sessionStorage.setItem('aip-role', 'investor') } catch (e) { /* ignore */ }
    location.hash = '#/i/overview'
    A.ui.toast('Viewing as Amina Wanjiru. Sign out to return.')
  })
  A.action('notifs', () => A.ui.drawer('Notifications', '', `<ul class="rows">${D.notifications.map((x) => `<li><div class="s" style="margin:0;color:var(--charcoal)">${x.text}</div><div class="r small">${date(x.date)}</div></li>`).join('')}</ul>`))

  render()
})()
