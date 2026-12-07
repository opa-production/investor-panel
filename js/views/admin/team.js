/* Admin: Team and roles. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date } = A.f
  const { ph, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'team', {
    title: 'Team and roles',
    render: () => ph('Team and roles', 'Who can manage Aip, and what each role can do. Two-step sign-in is required for every admin.', '<button class="btn btn-primary" data-action="inviteAdmin">Invite admin</button>') +
      panel('Admins', table(['Name', 'Role', 'Two-step sign-in', 'Last active', ''], D.admins.map((a) => `<tr><td><strong>${a.name}</strong><span class="sub">${a.email}</span></td><td>${a.role}</td><td>${tag(a.twoFactor ? 'Active' : 'Missing')}</td><td>${date(a.lastActive)}</td><td class="num"><button class="link" data-action="editAdmin" data-email="${a.email}">Edit</button></td></tr>`))) +
      panel('Roles', `<dl class="spec">${D.roles.map((r) => `<div><dt><strong style="color:var(--charcoal)">${r.role}</strong></dt><dd style="font-weight:500;text-align:left">${r.can}</dd></div>`).join('')}</dl>`),
  })

  A.action('inviteAdmin', () => formDrawer('Invite admin', 'They must set up two-step sign-in before first use.', [
    ['Name', 'input'], ['Email', 'input'], ['Role', 'select', D.roles.map((r) => r.role)],
  ], 'Send invitation', 'Admin invited'))

  A.action('editAdmin', (el, d) => {
    const a = D.admins.find((x) => x.email === d.email)
    const ed = A.ui.drawer(a.name, a.email, `<div class="panel-body form">${A.ui.field('Role', A.ctl.select({ id: 'role', options: D.roles.map((r) => r.role), value: a.role }), 'role-btn')}</div>`,
      `<button class="btn btn-danger" data-remove>Remove access</button><button class="btn btn-primary" data-save>Save</button>`)
    ed.querySelector('[data-save]').addEventListener('click', () => { a.role = ed.querySelector('#role').value; A.ui.closeDrawer(); A.refresh(); A.ui.toast(`${a.name} is now ${a.role}`) })
    ed.querySelector('[data-remove]').addEventListener('click', () => A.ui.toast('Removal needs a second Owner to confirm'))
  })
})()
