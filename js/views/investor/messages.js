/* Investor: Messages with investor relations. */
;(() => {
  const A = window.Aip
  A.page('investor', 'messages', {
    title: 'Messages',
    render: () => A.ui.ph('Messages', 'Questions go straight to the investor relations team. We reply within two business days.') + A.shared.messages(false),
  })
})()
