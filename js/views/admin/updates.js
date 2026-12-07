/* Admin: Updates list, a single update, and the composer (#/a/updates/new). */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, field, input, textarea, icon } = A.ui
  const { date, inDays, month, addMonths, DASH } = A.f

  const SECTIONS = ['Highlights', 'Key metrics', 'Money: cash, spend and runway', 'Use of funds against budget', 'Product and operations', 'What went wrong', 'Asks']
  const AUTO = [1, 3] // filled from verified data

  function composer() {
    const verified = D.metrics.filter((m) => m.status === 'Verified').length
    const ym = D.today.slice(0, 7)
    const periods = [addMonths(ym, -1), ym].map(month)
    const audience = D.investors.filter((i) => i.access === 'Active').length
    const tagged = D.transactions.filter((t) => t.category).length
    return toolbar(`<a class="btn btn-quiet" href="#/a/updates">${icon('back')} All updates</a><button class="btn btn-quiet" data-action="toast" data-msg="Draft saved">Save draft</button><button class="btn btn-primary" data-action="publishUpdate">Submit for approval</button>`) +
      stats([
        ['Verified metrics ready', `${verified} of ${D.metrics.length}`, 'Inserted automatically'],
        ['Transactions tagged', `${tagged} of ${D.transactions.length}`, D.transactions.length ? 'Use of funds' : 'No transactions yet'],
        ['Audience', `${audience} investor${audience === 1 ? '' : 's'}`, 'All investors on Aip'],
        ['Scheduled for', date(D.company.nextUpdate), inDays(D.company.nextUpdate) || 'Set in Portal settings'],
      ]) +
      `<div class="grid g-21">
        <section class="panel"><div class="panel-body"><form class="form" onsubmit="return false">
          <div class="two">${field('Title', input('ut', '', 'text', `placeholder="${periods[0]} update"`), 'ut')}${field('Period', A.ctl.select({ id: 'up', options: periods }), 'up-btn')}</div>
          ${field('Summary', textarea('us', '', 'style="min-height:5rem"'), 'us', 'Two or three sentences shown in the list and the email')}
          ${SECTIONS.map((s, k) => field(s, AUTO.includes(k) ? textarea('s' + k, '', 'style="min-height:3.5rem" placeholder="Inserted automatically from verified data" readonly') : textarea('s' + k, '', 'style="min-height:6rem"'), 's' + k)).join('')}
        </form></div></section>
        <div>
          ${panel('Publishing', `<div class="form">
            ${field('Audience', A.ctl.select({ id: 'ua', options: ['All investors', ...D.rounds.map((r) => r.name + ' investors')] }), 'ua-btn')}
            ${field('Send on', A.ctl.date({ id: 'ud', value: D.company.nextUpdate || '' }), 'ud-btn')}
            <label class="check"><input type="checkbox" checked /> Email investors when published</label>
            <label class="check"><input type="checkbox" checked /> Require Owner approval before publishing</label></div>`, { pad: true })}
          ${panel('Attachments', A.ui.file('att'), { pad: true, sub: 'Management accounts or other files sent with the update' })}
          <div class="actions mt-2"><button class="btn btn-quiet" data-action="toast" data-msg="Preview sent to your email">Send preview to myself</button></div>
        </div>
      </div>`
  }

  A.page('admin', 'updates', {
    title: 'Updates',
    render(id) {
      if (id === 'new') return composer()
      if (id) return A.shared.updateDetail(id, true)
      const pub = D.updates.filter((u) => u.status === 'Published')
      const active = D.investors.filter((i) => i.access === 'Active').length
      const reads = pub.length && active ? pub.reduce((a, u) => a + (u.reads || 0), 0) / (pub.length * active) : null
      return toolbar('<a class="btn btn-primary" href="#/a/updates/new">New update</a>') +
        stats([
          ['Published', String(pub.length), 'Same structure every month'],
          ['Drafts', String(D.updates.filter((u) => u.status === 'Draft').length), 'Need Owner approval'],
          ['Read rate', reads === null ? DASH : Math.round(reads * 100) + '%', 'Active investors who opened each update'],
          ['Next due', date(D.company.nextUpdate), inDays(D.company.nextUpdate) || 'Set in Portal settings'],
        ]) +
        panel('All updates', A.shared.updatesList(true))
    },
  })

  A.action('publishUpdate', () => {
    const when = document.getElementById('ud').value
    A.ui.toast(`Sent to the Owner for approval${when ? '. Publishes ' + A.f.date(when) : ''}`)
  })
})()
