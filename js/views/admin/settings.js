/* Admin: Portal settings. GET/PUT /aip/admin/settings. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, panel, field, input } = A.ui

  A.page('admin', 'settings', {
    title: 'Portal settings',
    render: () => {
      const s = D.settings || {}
      const can = A.q.isOwner()
      const dis = can ? '' : ' disabled'
      return stats([
          ['Company', s.company_name || A.f.DASH, 'Shown on updates and watermarks'],
          ['Reply target', s.reply_target_days ? `${s.reply_target_days} business days` : A.f.DASH, 'For investor messages'],
          ['Monthly update due', s.update_day ? `Day ${s.update_day}` : A.f.DASH, 'Of each month'],
          ['Watermarked downloads', s.watermark_downloads === false ? 'Off' : 'On', 'Investor name and date on every page'],
        ]) +
        `<div class="grid g2">
          ${panel('Settings', `<form class="form" data-form="settings">
            ${field('Company name', input('cn', s.company_name || '', 'text', 'required maxlength="255"' + dis), 'cn')}
            ${field('Reply target for investor messages (business days)', input('rt', s.reply_target_days || 2, 'number', 'required min="1" max="30" step="1"' + dis), 'rt')}
            ${field('Monthly update due on day', input('ud', s.update_day || 15, 'number', 'required min="1" max="28" step="1"' + dis), 'ud', 'A reminder shows on the dashboard when the update is late')}
            <div class="toggle"><div>Watermark downloads<div class="s">Adds the investor&rsquo;s name and the date to every page.</div></div><label class="switch"><input type="checkbox" id="wm" ${s.watermark_downloads === false ? '' : 'checked'}${dis} aria-label="Watermark downloads" /><span></span></label></div>
            ${can ? '<div><button class="btn btn-primary">Save</button></div>' : '<p class="small">Only an Owner can change these.</p>'}
          </form>`, { pad: true })}
          ${panel('Security', `<ul class="rows">
            <li><div><div class="t">Two-step sign-in</div><div class="s">Always on. Everyone enters a six-digit code after their password.</div></div></li>
            <li><div><div class="t">Invitation only</div><div class="s">Investors can only join from an invitation link, which expires.</div></div></li>
            <li><div><div class="t">Admins use Ardena accounts</div><div class="s">Access comes from the Ardena admin role, with Owner overrides in Team and roles.</div></div></li>
            <li><div><div class="t">Everything is logged</div><div class="s">Changes and downloads are in the audit log.</div></div></li></ul>`)}
        </div>`
    },
  })

  A.onSubmit('settings', (f) => {
    if (!f.checkValidity()) { f.reportValidity(); return }
    const body = { company_name: f.querySelector('#cn').value.trim(), reply_target_days: Number(f.querySelector('#rt').value), update_day: Number(f.querySelector('#ud').value), watermark_downloads: f.querySelector('#wm').checked }
    A.run(f.querySelector('button'), () => A.api.put('/aip/admin/settings', body), 'Settings saved').then(() => A.reload()).catch(() => {})
  })
})()
