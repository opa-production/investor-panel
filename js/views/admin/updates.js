/* Admin: Updates list, a single update, and the composer (#/a/updates/new). */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, field, input, textarea, icon } = A.ui
  const { date, daysTo } = A.f

  const SECTIONS = ['Highlights', 'Key metrics', 'Money: cash, spend and runway', 'Use of funds against budget', 'Product and operations', 'What went wrong', 'Asks']
  const AUTO = [1, 3] // filled from verified data

  function composer() {
    const verified = D.metrics.filter((m) => m.status === 'Verified').length
    return toolbar(`<a class="btn btn-quiet" href="#/a/updates">${icon('back')} All updates</a><button class="btn btn-quiet" data-action="toast" data-msg="Draft saved">Save draft</button><button class="btn btn-primary" data-action="publishUpdate">Submit for approval</button>`) +
      stats([
        ['Verified metrics ready', `${verified} of ${D.metrics.length}`, 'Inserted automatically'],
        ['Transactions tagged', `${D.transactions.length} of ${D.transactions.length}`, 'Use of funds is current'],
        ['Audience', D.investors.filter((i) => i.access === 'Active').length + ' investors', 'All investors on Aip'],
        ['Scheduled for', date(D.company.nextUpdate), `in ${daysTo(D.company.nextUpdate)} days`],
      ]) +
      `<div class="grid g-21">
        <section class="panel"><div class="panel-body"><form class="form" onsubmit="return false">
          <div class="two">${field('Title', input('ut', 'July 2027 update'), 'ut')}${field('Period', A.ctl.select({ id: 'up', options: ['July 2027', 'Q3 2027'] }), 'up-btn')}</div>
          ${field('Summary', textarea('us', '', 'style="min-height:5rem"'), 'us', 'Two or three sentences shown in the list and the email')}
          ${SECTIONS.map((s, k) => field(s, AUTO.includes(k) ? textarea('s' + k, '', 'style="min-height:3.5rem" placeholder="Inserted automatically from verified data" readonly') : textarea('s' + k, '', 'style="min-height:6rem"'), 's' + k)).join('')}
        </form></div></section>
        <div>
          ${panel('Publishing', `<div class="form">
            ${field('Audience', A.ctl.select({ id: 'ua', options: ['All investors', 'Round 1 investors', 'Note holders'] }), 'ua-btn')}
            ${field('Send on', A.ctl.date({ id: 'ud', value: D.company.nextUpdate }), 'ud-btn')}
            <label class="check"><input type="checkbox" checked /> Email investors when published</label>
            <label class="check"><input type="checkbox" checked /> Require Owner approval before publishing</label></div>`, { pad: true })}
          ${panel('Attachments', `<ul class="rows"><li><div class="t" style="font-weight:500">Management accounts July 2027</div><div class="r"><button class="link" data-action="toast" data-msg="Attachment removed">Remove</button></div></li></ul><div class="panel-body" style="padding-top:0">${A.ui.file('att')}</div>`)}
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
      const reads = pub.reduce((a, u) => a + u.reads, 0) / (pub.length * D.investors.filter((i) => i.access === 'Active').length)
      return toolbar('<a class="btn btn-primary" href="#/a/updates/new">New update</a>') +
        stats([
          ['Published', String(pub.length), 'Same structure every month'],
          ['Drafts', String(D.updates.filter((u) => u.status === 'Draft').length), 'Need Owner approval'],
          ['Read rate', Math.round(reads * 100) + '%', 'Active investors who opened each update'],
          ['Next due', date(D.company.nextUpdate), `in ${daysTo(D.company.nextUpdate)} days`],
        ]) +
        panel('All updates', A.shared.updatesList(true))
    },
  })

  A.action('publishUpdate', () => {
    const when = document.getElementById('ud').value
    A.ui.toast(`Sent to the Owner for approval${when ? '. Publishes ' + A.f.date(when) : ''}`)
  })
})()
