/* Admin: Team and roles. Ardena admins and their Aip access. /aip/admin/team. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { date, esc, label, DASH } = A.f
  const { stats, panel, table, tag, formDrawer } = A.ui

  A.page('admin', 'team', {
    title: 'Team and roles',
    render() {
      const team = D.team || []
      const owner = A.q.isOwner()
      const recent = team.filter((a) => a.last_active).sort((a, b) => b.last_active.localeCompare(a.last_active))[0]
      return stats([
          ['Ardena admins', String(team.length), 'Same logins as the Ardena admin dashboard'],
          ['With Aip access', String(team.filter((a) => a.is_active && a.aip_role !== 'none').length), 'From their Ardena role or an override'],
          ['Overrides', String(team.filter((a) => a.overridden).length), 'Set by an Owner'],
          ['Last active', recent ? recent.name : DASH, recent ? date(recent.last_active) : ''],
        ]) +
        panel('Admins', table(['Name', 'Ardena role', 'Aip access', 'Last active', ''], team.map((a) => `<tr><td><strong>${esc(a.name)}</strong><span class="sub">${esc(a.email)}</span></td><td>${label(a.ardena_role)}${a.is_active ? '' : '<span class="sub">Account disabled</span>'}</td><td>${tag(a.aip_role === 'none' ? 'none' : 'active', label(a.aip_role))}${a.overridden ? '<span class="sub">Override</span>' : ''}</td><td>${a.last_active ? date(a.last_active) : '<span class="muted">Never</span>'}</td><td class="num">${owner ? `<button class="link" data-action="editAdmin" data-id="${a.admin_id}">Change access</button>` : ''}</td></tr>`),
          ['No admins found', 'Ardena admin accounts appear here with the Aip access their role gives them.', { icon: 'people' }]),
          { sub: 'Admin accounts are created and removed in the Ardena admin dashboard. There is no separate Aip admin sign-up.' }) +
        panel('How Ardena roles map to Aip', table(['Aip role', 'Given to Ardena role', 'Can do'], D.roles.map((r) => `<tr><td><strong>${label(r.role)}</strong></td><td>${r.from}</td><td class="wrap">${r.can}</td></tr>`)))
    },
  })

  A.action('editAdmin', (el, d) => {
    const a = (D.team || []).find((x) => String(x.admin_id) === d.id)
    if (!a) return
    formDrawer(a.name, `${a.email}. From their Ardena role they get ${label(a.default_aip_role)}.`, [
      ['Aip access', 'select', [{ value: '', label: `Default for their role (${label(a.default_aip_role)})` }, ...D.roles.map((r) => ({ value: r.role, label: label(r.role) }))], { name: 'role', value: a.overridden ? a.aip_role : '' }],
    ], 'Save', async (v) => {
      await A.api.put(`/aip/admin/team/${a.admin_id}`, { aip_role: v.role || null })
      A.reload()
      return `${a.name}: ${label(v.role || a.default_aip_role)}`
    })
  })
})()
