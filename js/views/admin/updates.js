/*
 * Admin: Updates list (#/a/updates), the composer for a new update (#/a/updates/new),
 * and a single update (#/a/updates/<id>): editable while a draft or in review, read-only once published.
 * /aip/admin/updates: create, patch, submit (for approval), publish (Owner).
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, field, input, textarea, icon } = A.ui
  const { month, addMonths, label, pct, DASH } = A.f
  /* Show the saved update: a new id changes the route, the same id reloads it. */
  const show = (id) => { const h = '#/a/updates/' + id; if (location.hash !== h) location.hash = h; else A.reload() }

  const SECTIONS = ['Highlights', 'Key metrics', 'Money: cash, spend and runway', 'Use of funds against budget', 'Product and operations', 'What went wrong', 'Asks']

  function composer(u) {
    const ym = D.today.slice(0, 7)
    const periods = [addMonths(ym, -2), addMonths(ym, -1), ym]
    if (u && !periods.includes(u.period)) periods.unshift(u.period)
    const have = {}
    ;((u && u.body && u.body.sections) || []).forEach((s) => { have[s.title] = s.text })
    const can = A.q.can('updates.write')
    const owner = A.q.isOwner()
    const status = u ? u.status : 'draft'
    return toolbar(`<a class="btn btn-quiet" href="#/a/updates">${icon('back')} All updates</a>${can ? '<button class="btn btn-quiet" data-action="saveUpdate">Save draft</button>' : ''}${can && status === 'draft' ? '<button class="btn btn-line" data-action="submitUpdate">Submit for approval</button>' : ''}${owner && u ? '<button class="btn btn-primary" data-action="publishUpdate">Publish to investors</button>' : ''}`) +
      stats([
        ['Status', u ? label(u.status) : 'New', u ? 'Edits after submitting send it back to draft' : 'Saved as a draft first'],
        ['Period', month(u ? u.period : addMonths(ym, -1)), 'Shown on the update'],
        ['Approval', 'Owner', 'Only an Owner can publish'],
        ['Audience', 'All active investors', 'Email and a notification'],
      ]) +
      `<section class="panel"><div class="panel-body"><form class="form" id="upd" data-id="${u ? u.id : ''}" onsubmit="return false">
        <div class="two">${field('Title', input('ut', u ? u.title : '', 'text', `required maxlength="255" placeholder="${month(addMonths(ym, -1))} update"`), 'ut')}${field('Period', A.ctl.select({ id: 'up', options: periods.map((p) => ({ value: p, label: month(p) })), value: u ? u.period : addMonths(ym, -1) }), 'up-btn')}</div>
        ${field('Summary', textarea('us', u ? u.summary || '' : '', 'style="min-height:5rem" maxlength="5000"'), 'us', 'Two or three sentences, shown in the list and the email')}
        ${SECTIONS.map((s, k) => field(s, textarea('s' + k, have[s] || '', 'style="min-height:6rem"'), 's' + k, k === 0 ? 'Plain text. A blank line starts a new paragraph. Empty sections are left out.' : '')).join('')}
      </form></div></section>`
  }

  const read = () => {
    const f = document.getElementById('upd')
    const title = f.querySelector('#ut').value.trim()
    if (!title) { f.querySelector('#ut').reportValidity(); throw new Error('Add a title first.') }
    return {
      id: f.dataset.id,
      body: {
        title, period: f.querySelector('#up').value, summary: f.querySelector('#us').value.trim() || null,
        body_json: { sections: SECTIONS.map((s, k) => ({ title: s, text: f.querySelector('#s' + k).value.trim() })).filter((s) => s.text) },
      },
    }
  }
  /* Saves the form (creating the update if new) and returns its id. */
  const save = async () => {
    const { id, body } = read()
    if (id) { await A.api.patch(`/aip/admin/updates/${id}`, body); return id }
    const u = await A.api.post('/aip/admin/updates', body)
    return String(u.id)
  }

  A.page('admin', 'updates', {
    title: 'Updates',
    render(id) {
      if (id === 'new') return composer(null)
      if (id) return D.update && D.update.status !== 'published' ? composer(D.update) : A.shared.updateDetail(true)
      const list = D.updates || []
      const pub = list.filter((u) => u.status === 'published')
      const rates = pub.map((u) => u.read_rate).filter((r) => r !== null && r !== undefined)
      return toolbar(A.q.can('updates.write') ? '<a class="btn btn-primary" href="#/a/updates/new">New update</a>' : '') +
        stats([
          ['Published', String(pub.length), 'Same structure every month'],
          ['Drafts', String(list.filter((u) => u.status === 'draft').length), 'Not yet submitted'],
          ['Waiting for approval', String(list.filter((u) => u.status === 'in_review').length), 'An Owner publishes'],
          ['Average read rate', rates.length ? pct(rates.reduce((a, b) => a + b, 0) / rates.length, 0) : DASH, 'Active investors who opened each update'],
        ]) +
        panel('All updates', A.shared.updatesList(true))
    },
  })

  A.action('saveUpdate', (el) => A.run(el, save, 'Draft saved').then(show).catch(() => {}))
  A.action('submitUpdate', (el) => A.run(el, async () => {
    const id = await save()
    await A.api.post(`/aip/admin/updates/${id}/submit`)
    return id
  }, 'Sent to the Owners for approval').then(show).catch(() => {}))
  A.action('publishUpdate', (el) => A.run(el, async () => {
    const id = await save()
    await A.api.post(`/aip/admin/updates/${id}/publish`)
    return id
  }, 'Published. Investors are being notified.').then(show).catch(() => {}))
})()
