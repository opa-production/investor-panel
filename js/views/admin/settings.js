/* Admin: Portal settings. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { ph, panel, field, textarea } = A.ui

  const SECURITY = [
    ['Require two-step sign-in for investors', 'Recommended. Investors hold sensitive documents.', true],
    ['Watermark downloads', 'Adds the investor&rsquo;s name and date to every page.', true],
    ['Session timeout after 30 minutes', 'Signs people out when idle.', true],
    ['Allow downloads of financial statements', 'Turn off to allow viewing only.', true],
  ]

  A.page('admin', 'settings', {
    title: 'Portal settings',
    render: () => ph('Portal settings', 'Security and reporting defaults for the whole of Aip.') +
      `<div class="grid g2">
        ${panel('Security', SECURITY.map(([t, s, on]) => `<div class="toggle"><div>${t}<div class="s">${s}</div></div><label class="switch"><input type="checkbox" ${on ? 'checked' : ''} aria-label="${t}" data-change="settingToggled" data-label="${t}" /><span></span></label></div>`).join(''))}
        ${panel('Reporting', `<form class="form" onsubmit="return false">
          ${field('Update cadence', A.ctl.select({ id: 'cad', options: ['Monthly', 'Quarterly'] }), 'cad-btn')}
          ${field('Next update due', A.ctl.date({ id: 'nx', value: D.company.nextUpdate }), 'nx-btn')}
          ${field('Reply target for investor messages', A.ctl.select({ id: 'sla', options: ['1 business day', '2 business days', '5 business days'], value: '2 business days' }), 'sla-btn')}
          ${field('Footer on every update', textarea('ft', 'This update is confidential and for shareholders of Ardena Platforms Africa Ltd only. It is not an offer of securities.', 'style="min-height:5rem"'), 'ft')}
          <div><button type="button" class="btn btn-primary" data-action="toast" data-msg="Settings saved">Save</button></div>
        </form>`, { pad: true })}
      </div>`,
  })
})()
