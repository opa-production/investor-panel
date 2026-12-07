/* Admin: Updates list, a single update, and the composer (#/a/updates/new). */
;(() => {
  const A = window.Aip
  const D = A.D
  const { ph, panel, field, input, textarea } = A.ui

  const SECTIONS = ['Highlights', 'Key metrics', 'Money: cash, spend and runway', 'Use of funds against budget', 'Product and operations', 'What went wrong', 'Asks']
  const AUTO = [1, 3] // filled from verified data

  function composer() {
    return `<p style="margin-bottom:1.5rem"><a class="link" href="#/a/updates">Back to updates</a></p>` +
      ph('New update', 'Use the standard structure. Metrics and use-of-funds figures are pulled from the verified data, not typed by hand.') +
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
          <div class="actions mt-2"><button class="btn btn-quiet" data-action="toast" data-msg="Draft saved">Save draft</button><button class="btn btn-quiet" data-action="toast" data-msg="Preview sent to your email">Send preview</button><button class="btn btn-primary" data-action="publishUpdate">Submit for approval</button></div>
        </div>
      </div>`
  }

  A.page('admin', 'updates', {
    title: 'Updates',
    render(id) {
      if (id === 'new') return composer()
      if (id) return A.shared.updateDetail(id, true)
      return ph('Updates', 'Write, schedule and publish investor updates. Every update follows the same structure so they are easy to compare.', '<a class="btn btn-primary" href="#/a/updates/new">New update</a>') +
        panel('All updates', A.shared.updatesList(true))
    },
  })

  A.action('publishUpdate', () => {
    const when = document.getElementById('ud').value
    A.ui.toast(`Sent to the Owner for approval${when ? '. Publishes ' + A.f.date(when) : ''}`)
  })
})()
