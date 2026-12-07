/* Admin: Audit log. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { ph, panel, table } = A.ui

  A.page('admin', 'audit', {
    title: 'Audit log',
    render: () => ph('Audit log', 'Every sign-in, download, change and publication, kept for seven years.', '<button class="btn btn-quiet" data-action="toast" data-msg="Audit log exported">Export</button>') +
      panel('Activity', table(['When', 'Who', 'What'], D.audit.map((a) => `<tr><td>${a.when}</td><td>${a.who}</td><td class="wrap">${a.what}</td></tr>`))),
  })
})()
