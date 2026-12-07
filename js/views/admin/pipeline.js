/* Admin: Enquiry pipeline from the Early Partners form, with the enquiry detail drawer. */
;(() => {
  const A = window.Aip
  const D = A.D
  const S = A.S
  const { esc, date, DASH } = A.f
  const { stats, toolbar, field, textarea, drawer, closeDrawer, toast, formDrawer, panel, empty } = A.ui

  A.page('admin', 'pipeline', {
    title: 'Enquiry pipeline',
    render() {
      const col = (st) => {
        const list = D.enquiries.filter((e) => e.stage === st)
        return `<div class="col"><h3>${st}<span>${list.length}</span></h3>${list.map((e) => `<div class="card" data-action="enquiry" data-id="${e.id}" tabindex="0" role="button"><div class="t">${e.name}</div><div class="s">${e.category} &middot; ${e.interest}</div><div class="s">${e.range}</div><div class="f"><span>${e.owner}</span><span>${date(e.date)}</span></div></div>`).join('') || '<p class="none">None</p>'}</div>`
      }
      const open = D.enquiries.filter((e) => !['Funds received', 'Declined'].includes(e.stage))
      const funded = D.enquiries.filter((e) => e.stage === 'Funds received').length
      const age = open.length ? Math.round(open.reduce((a, e) => a - A.f.daysTo(e.date), 0) / open.length) : null
      const board = S.loading
        ? panel('Enquiries', '')
        : D.enquiries.length
          ? `<div class="board">${D.stages.map(col).join('')}</div>`
          : `<section class="panel">${empty('No enquiries yet', 'Interest from the Early Partners form on the website lands here. You can also add enquiries received by phone or email.', { icon: 'people', action: '<button class="btn btn-primary" data-action="addEnquiry">Add enquiry</button>' })}</section>`
      return toolbar(`${D.enquiries.length ? '<button class="btn btn-quiet" data-action="toast" data-msg="Exported to CSV">Export</button>' : ''}<button class="btn btn-primary" data-action="addEnquiry">Add enquiry</button>`) +
        stats([
          ['Open enquiries', String(open.length), 'Not yet funded or declined'],
          ['New, unassigned', String(D.enquiries.filter((e) => e.stage === 'New').length), 'Reply within 2 business days'],
          ['Funds received', String(funded), D.enquiries.length ? `${Math.round((funded / D.enquiries.length) * 100)}% of all enquiries` : ''],
          ['Average age', age === null ? DASH : age + ' days', 'Of open enquiries'],
        ]) +
        `${board}
        <p class="small">An enquiry is not a commitment. Stages: New, Contacted, Due diligence (KYC, source of funds, sanctions screening), Documents sent, Funds received (by bank transfer only, after signing), Declined.</p>`
    },
  })

  A.action('enquiry', (el, d) => {
    const q = D.enquiries.find((x) => x.id === d.id)
    if (!q) return
    const ed = drawer(esc(q.name), `${q.category} &middot; received ${date(q.date)}`,
      `<div class="section-label">From the website form</div>
       <dl class="spec"><div><dt>Country</dt><dd>${q.country}</dd></div><div><dt>Discussion range</dt><dd>${q.range}</dd></div><div><dt>Interest</dt><dd>${q.interest}</dd></div><div><dt>Acknowledged non-binding</dt><dd>Yes</dd></div><div><dt>Privacy consent</dt><dd>Yes</dd></div></dl>
       <div class="section-label">Handling</div>
       <div class="panel-body form" style="padding-top:.25rem">
         ${field('Stage', A.ctl.select({ id: 'stg', options: D.stages, value: q.stage }), 'stg-btn')}
         ${field('Owner', A.ctl.select({ id: 'own', options: ['Unassigned', ...D.admins.map((a) => a.name)], value: q.owner }), 'own-btn')}
         ${field('Next follow-up', A.ctl.date({ id: 'fup', value: '' }), 'fup-btn')}
         ${field('Notes', textarea('nt', q.note), 'nt')}
         <p class="small">Move to Funds received only after KYC is complete, documents are signed and the transfer has cleared from an account in the investor&rsquo;s own name.</p>
       </div>`,
      `<button class="btn btn-quiet" data-reply>Email reply</button>${q.stage === 'Funds received' ? '<button class="btn btn-line" data-convert>Add to investors</button>' : ''}<button class="btn btn-primary" data-save>Save</button>`)
    ed.querySelector('[data-save]').addEventListener('click', () => {
      q.stage = ed.querySelector('#stg').value
      q.owner = ed.querySelector('#own').value
      q.note = ed.querySelector('#nt').value
      const fup = ed.querySelector('#fup').value
      closeDrawer(); A.refresh()
      toast(`${q.name} saved in ${q.stage}${fup ? ', follow up ' + date(fup) : ''}`)
    })
    ed.querySelector('[data-reply]').addEventListener('click', () => toast('Reply template opened: thank you, next steps, non-binding reminder'))
    const cv = ed.querySelector('[data-convert]')
    if (cv) cv.addEventListener('click', () => { closeDrawer(); toast('Investor record created. Send the portal invitation from Investors.') })
  })

  A.action('addEnquiry', () => formDrawer('Add enquiry', 'For interest received outside the website form.', [
    ['Name', 'input'],
    ['Category', 'select', ['Individual investor', 'Angel investor', 'Strategic investor', 'Institutional investor', 'Other']],
    ['Email', 'input'],
    ['Discussion range', 'select', ['Below KSh 100,000', 'KSh 100,000 to 250,000', 'KSh 250,000 to 500,000', 'KSh 500,000 to 1,000,000', 'Above KSh 1,000,000', 'Prefer not to disclose']],
    ['Date received', 'date', D.today],
    ['Notes', 'textarea'],
  ], 'Add to pipeline', 'Enquiry added'))
})()
