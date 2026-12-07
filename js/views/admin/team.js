/* Admin: Team and roles. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, DASH } = A.f
  const { stats, toolbar, panel, table, tag } = A.ui

  const ARDENA = { super_admin: 'Super admin', general_admin: 'General admin', manager: 'Manager', finance: 'Finance', customer_service: 'Customer service' }

  A.page('admin', 'team', {
    title: 'Team and roles',
    render() {
      const recent = D.admins.slice().sort((a, b) => (b.lastActive || '').localeCompare(a.lastActive || ''))[0]
      return toolbar('<button class="btn btn-quiet" data-action="toast" data-msg="Admin accounts are created and removed in the Ardena admin dashboard">Manage admin accounts</button>') +
        stats([
          ['Ardena admins', String(D.admins.length), 'Same logins as the Ardena admin dashboard'],
          ['With Aip access', String(D.admins.filter((a) => a.role !== 'No access').length), 'Derived from their Ardena role'],
          ['Two-step sign-in', `${D.admins.filter((a) => a.twoFactor).length} of ${D.admins.length}`, 'Email and SMS code, as in Ardena admin'],
          ['Last active', recent ? recent.name : DASH, recent ? date(recent.lastActive) : ''],
        ]) +
        panel('Admins', table(['Name', 'Ardena role', 'Aip access', 'Last active', ''], D.admins.map((a) => `<tr><td><strong>${a.name}</strong><span class="sub">${a.email}</span></td><td>${ARDENA[a.ardenaRole] || a.ardenaRole}</td><td>${tag(a.role)}</td><td>${date(a.lastActive)}</td><td class="num"><button class="link" data-action="editAdmin" data-email="${a.email}">Change access</button></td></tr>`),
          ['No admins loaded', 'Ardena admin accounts appear here with the Aip access their role gives them.', { icon: 'people' }]),
          { sub: 'Aip uses the existing Ardena admin accounts. There is no separate admin sign-up.' }) +
        panel('How Ardena roles map to Aip', table(['Aip role', 'Given to Ardena role', 'Can do'], D.roles.map((r) => `<tr><td><strong>${r.role}</strong></td><td>${r.from}</td><td class="wrap">${r.can}</td></tr>`)))
    },
  })

  A.action('editAdmin', (el, d) => {
    const a = D.admins.find((x) => x.email === d.email)
    if (!a) return
    const ed = A.ui.drawer(a.name, a.email, `<div class="panel-body form">${A.ui.field('Aip access', A.ctl.select({ id: 'role', options: D.roles.map((r) => r.role), value: a.role }), 'role-btn', 'Overrides the role derived from their Ardena role')}<p class="small">Their password and sign-in codes stay with their Ardena admin account.</p></div>`,
      `<button class="btn btn-danger" data-remove>Remove Aip access</button><button class="btn btn-primary" data-save>Save</button>`)
    ed.querySelector('[data-save]').addEventListener('click', () => { a.role = ed.querySelector('#role').value; A.ui.closeDrawer(); A.refresh(); A.ui.toast(`${a.name} is now ${a.role}`) })
    ed.querySelector('[data-remove]').addEventListener('click', () => { a.role = 'No access'; A.ui.closeDrawer(); A.refresh(); A.ui.toast(`${a.name} can no longer sign in to Aip`) })
  })
})()
