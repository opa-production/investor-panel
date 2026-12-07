/* Admin: Messages from investors. */
;(() => {
  const A = window.Aip
  A.page('admin', 'messages', {
    title: 'Messages',
    render: () => A.ui.ph('Messages', 'Questions from investors. Aim to reply within two business days.') + A.shared.messages(true),
  })
})()
