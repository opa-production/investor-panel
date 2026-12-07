/* Admin: Enquiry pipeline from the Early Partners form. /aip/admin/enquiries. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { esc, date, label, DASH } = A.f
  const { stats, toolbar, field, textarea, drawer, closeDrawer, panel, empty } = A.ui

  A.page('admin', 'pipeline', {
    title: 'Enquiry pipeline',
    render() {
      if (!S.loading && D.enquiries === null) return `<section class="panel">${empty('The pipeline is for investor relations', 'Your Aip role can&rsquo;t see enquiries. An Owner can change this in Team and roles.', { icon: 'people' })}</section>`
      const list = D.enquiries || []
      const col = (st) => {
        const here = list.filter((e) => e.stage === st)
        return `<div class="col"><h3>${label(st)}<span>${here.length}</span></h3>${here.map((e) => `<div class="card" data-action="enquiry" data-id="${e.id}" tabindex="0" role="button"><div class="t">${esc(e.name)}</div><div class="s">${esc([e.investor_type && label(e.investor_type), e.organisation].filter(Boolean).join(' · ') || e.email)}</div>${e.amount_band ? `<div class="s">${esc(e.amount_band)}</div>` : ''}<div class="f"><span>${esc(e.owner_name || 'Unassigned')}</span><span>${date(e.created_at)}</span></div></div>`).join('') || '<p class="none">None</p>'}</div>`
      }
      const open = list.filter((e) => !['funds_received', 'declined'].includes(e.stage))
      const funded = list.filter((e) => e.stage === 'funds_received').length
      const age = open.length ? Math.round(open.reduce((a, e) => a - A.f.daysTo(e.created_at), 0) / open.length) : null
      const board = S.loading ? panel('Enquiries', '')
        : list.length ? `<div class="board">${D.stages.map(col).join('')}</div>`
          : `<section class="panel">${empty('No enquiries yet', 'Interest from the Early Partners form on corp.ardena.co.ke lands here, and the team is emailed.', { icon: 'people' })}</section>`
      return toolbar('') +
        stats([
          ['Open enquiries', String(open.length), 'Not yet funded or declined'],
          ['New', String(list.filter((e) => e.stage === 'new').length), 'Reply within 2 business days'],
          ['Funds received', String(funded), list.length ? `${Math.round((funded / list.length) * 100)}% of all enquiries` : ''],
          ['Average age', age === null ? DASH : age + ' days', 'Of open enquiries'],
        ]) +
        `${board}
        <p class="small">An enquiry is not a commitment. Stages: New, Contacted, Due diligence (KYC, source of funds, sanctions screening), Documents sent, Funds received (by bank transfer only, after signing), Declined.</p>`
    },
  })

  A.action('enquiry', (el, d) => {
    const q = (D.enquiries || []).find((x) => String(x.id) === d.id)
    if (!q) return
    const owners = D.team.filter((a) => a.is_active && a.aip_role !== 'none')
    const ed = drawer(esc(q.name), `${q.investor_type ? label(q.investor_type) + ' &middot; ' : ''}received ${date(q.created_at)}`,
      `<div class="section-label">From the enquiry</div>
       <dl class="spec"><div><dt>Email</dt><dd>${esc(q.email)}</dd></div><div><dt>Phone</dt><dd>${esc(q.phone) || DASH}</dd></div><div><dt>Organisation</dt><dd>${esc(q.organisation) || DASH}</dd></div><div><dt>Amount</dt><dd>${esc(q.amount_band) || DASH}</dd></div><div><dt>Source</dt><dd>${label(q.source)}</dd></div></dl>
       ${q.message ? `<div class="section-label">Message</div><div class="panel-body" style="padding-top:0"><p class="small" style="white-space:pre-wrap;font-size:.84rem">${esc(q.message)}</p></div>` : ''}
       ${q.notes ? `<div class="section-label">Notes so far</div><div class="panel-body" style="padding-top:0"><p class="small" style="white-space:pre-wrap">${esc(q.notes)}</p></div>` : ''}
       <div class="section-label">Handling</div>
       <div class="panel-body form" style="padding-top:.25rem">
         ${field('Stage', A.ctl.select({ id: 'stg', options: D.stages.map((s) => ({ value: s, label: label(s) })), value: q.stage }), 'stg-btn')}
         ${field('Owner', A.ctl.select({ id: 'own', options: [{ value: '', label: 'Unassigned' }, ...owners.map((a) => ({ value: String(a.admin_id), label: a.name }))], value: q.owner_admin_id ? String(q.owner_admin_id) : '' }), 'own-btn')}
         ${field('Add a note', textarea('nt', '', 'style="min-height:5rem"'), 'nt', 'Added to the log with your name and the time')}
         <p class="small">Move to Funds received only after KYC is complete, documents are signed and the transfer has cleared from an account in the investor&rsquo;s own name.</p>
       </div>`,
      `<a class="btn btn-quiet" href="mailto:${esc(q.email)}">Email</a>${q.investor_id ? '' : '<button class="btn btn-line" data-convert>Invite as investor</button>'}<button class="btn btn-primary" data-save>Save</button>`)
    const save = ed.querySelector('[data-save]')
    save.addEventListener('click', () => {
      const body = { stage: ed.querySelector('#stg').value }
      const own = ed.querySelector('#own').value
      if (own) body.owner_admin_id = Number(own)
      const note = ed.querySelector('#nt').value.trim()
      if (note) body.note = note
      A.run(save, () => A.api.patch(`/aip/admin/enquiries/${q.id}`, body), `${q.name} saved in ${label(body.stage)}`)
        .then(() => { closeDrawer(); A.reload() }).catch(() => {})
    })
    const cv = ed.querySelector('[data-convert]')
    if (cv) cv.addEventListener('click', () => {
      A.run(cv, () => A.api.post(`/aip/admin/enquiries/${q.id}/convert`), `${q.name} added to investors and invited by email`)
        .then(() => { closeDrawer(); A.reload() }).catch(() => {})
    })
  })
})()
