/* Admin: Audit log. /aip/admin/audit and /audit.csv. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { when, esc, label, daysTo } = A.f
  const { stats, toolbar, panel, table, empty } = A.ui

  const who = (a) => `${label(a.actor_kind)}${a.actor_id ? ' #' + a.actor_id : ''}`
  const what = (a) => `${esc(label(a.action))}${a.target_type ? ` <span class="muted">${esc(label(a.target_type))}${a.target_id ? ' #' + esc(a.target_id) : ''}</span>` : ''}`

  A.page('admin', 'audit', {
    title: 'Audit log',
    render: () => {
      if (!A.S.loading && D.audit === null) return `<section class="panel">${empty('The audit log is restricted', 'Your Aip role can&rsquo;t read the audit log.', { icon: 'list' })}</section>`
      const list = D.audit || []
      return toolbar(list.length && A.q.can('audit.export') ? '<button class="btn btn-quiet" data-action="exportAudit">Export CSV</button>' : '') +
        stats([
          ['Events', String(D.auditTotal || list.length), 'Kept for seven years'],
          ['By investors', String(list.filter((a) => a.actor_kind === 'investor').length), 'In the latest 100'],
          ['By admins', String(list.filter((a) => a.actor_kind === 'admin').length), 'In the latest 100'],
          ['Last 24 hours', String(list.filter((a) => daysTo(a.at) >= -1).length), 'In the latest 100'],
        ]) +
        panel('Activity', table(['When', 'Who', 'What', 'IP'], list.map((a) => `<tr><td>${when(a.at)}</td><td>${who(a)}</td><td class="wrap">${what(a)}</td><td>${esc(a.ip) || A.f.DASH}</td></tr>`),
          ['No activity yet', 'Every change by an admin and every investor download is recorded here.', { icon: 'list' }]),
        { sub: D.auditTotal > list.length ? `Latest ${list.length} of ${D.auditTotal}. Export for the full log.` : '' })
    },
  })

  A.action('exportAudit', (el) => A.run(el, () => A.api.download('/aip/admin/audit.csv', 'aip-audit.csv')).catch(() => {}))
})()
