/* Admin: Audit log. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, table } = A.ui

  A.page('admin', 'audit', {
    title: 'Audit log',
    render: () => toolbar(D.audit.length ? '<button class="btn btn-quiet" data-action="toast" data-msg="Audit log exported">Export</button>' : '') +
      stats([
        ['Events', String(D.audit.length), 'Kept for seven years'],
        ['Investor downloads', String(D.audit.filter((a) => /Downloaded/.test(a.what)).length), 'Watermarked files'],
        ['Publications', String(D.audit.filter((a) => /Published|Uploaded/.test(a.what)).length), 'Updates and documents'],
        ['Changes by admins', String(D.audit.filter((a) => !/investor\)/.test(a.who)).length), 'Pipeline, data, access'],
      ]) +
      panel('Activity', table(['When', 'Who', 'What'], D.audit.map((a) => `<tr><td>${a.when}</td><td>${a.who}</td><td class="wrap">${a.what}</td></tr>`),
        ['No activity yet', 'Every change by an admin and every investor download is recorded here.', { icon: 'list' }])),
  })
})()
