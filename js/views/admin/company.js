/*
 * Admin: Company register. What the BRS holds for the company, the shareholders
 * registered at incorporation (shares or a percentage of the registered shares),
 * directors, and the BOF1 beneficial owners. A shareholder can be given an Aip
 * account so they see their holding and vote with these shares.
 * /aip/admin/company and /aip/admin/shareholders.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const { n, kes, pct, date, esc, label, DASH } = A.f
  const { stats, toolbar, panel, table, tag, formDrawer } = A.ui

  const yes = (v) => (v ? 'Yes' : 'No')
  const pc = (v) => (v === null || v === undefined ? DASH : pct(v / 100, 2))
  const blank = (v) => (v === '' || v === undefined ? null : v)
  const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v))

  A.page('admin', 'company', {
    title: 'Company register',
    render() {
      const r = D.register
      const co = r.company || {}
      const sm = r.summary || {}
      const list = r.shareholders || []
      const owner = A.q.isOwner()
      const people = list.filter((s) => s.kind !== 'esop_pool')
      const registered = sm.registered_shares
      const diff = sm.difference
      const add = owner ? '<button class="btn btn-primary" data-action="addShareholder">Add shareholder</button>' : ''
      const check = registered === null || registered === undefined
        ? 'Set the shares registered with the BRS'
        : diff === 0 ? 'Matches the BRS' : diff < 0 ? `${n(-diff)} shares not yet entered` : `${n(diff)} more than the BRS`

      const rows = list.map((s) => `<tr><td><strong>${esc(s.name)}</strong>${s.id_number ? `<span class="sub">${esc(s.id_number)}</span>` : ''}</td>
          <td>${s.kind === 'esop_pool' ? 'Option pool' : label(s.kind === 'investor' ? 'Early shareholder' : 'Founder')}${s.is_director ? '<span class="sub">Director</span>' : ''}</td>
          <td class="num">${n(s.shares)}</td><td class="num">${s.kind === 'esop_pool' ? DASH : pc(s.pct)}</td>
          <td>${esc(label(s.share_class))}${s.certificate_no ? `<span class="sub">Cert. ${esc(s.certificate_no)}</span>` : ''}</td>
          <td>${s.beneficial_owner ? tag('yes', 'Beneficial owner') : '<span class="muted">No</span>'}</td>
          <td>${s.kind === 'esop_pool' ? DASH : s.investor_id ? tag(s.investor_status || 'active') : '<span class="muted">No account</span>'}</td>
          <td class="num">${owner ? `<button class="link" data-action="editShareholder" data-id="${s.id}">Edit</button>${s.kind !== 'esop_pool' && !s.investor_id ? ` &nbsp;<button class="link" data-action="inviteShareholder" data-id="${s.id}" data-name="${esc(s.name)}">Give Aip access</button>` : ''} &nbsp;<button class="link" data-action="removeShareholder" data-id="${s.id}" data-name="${esc(s.name)}">Remove</button>` : ''}</td></tr>`)
      if (people.length) {
        rows.push(`<tr><td><strong>Total on the register</strong></td><td></td><td class="num"><strong>${n(sm.on_register)}</strong></td><td class="num">${registered ? pc((sm.on_register * 100) / registered) : ''}</td><td colspan="4">${registered ? `BRS: ${n(registered)}` : ''}</td></tr>`)
      }

      const bos = list.filter((s) => s.beneficial_owner)
      const directors = list.filter((s) => s.is_director)

      return toolbar(`${owner ? '<button class="btn btn-quiet" data-action="editCompany">Edit company details</button>' : ''}${add}`) +
        stats([
          ['Shares registered with the BRS', registered ? n(registered) : DASH, co.nominal_value ? `${kes(co.nominal_value)} each` : 'From the CR12 or incorporation documents'],
          ['On the register', n(sm.on_register), check],
          ['Directors', String(sm.directors || 0), 'Marked on the register'],
          ['Beneficial owners', String(sm.beneficial_owners || 0), 'For the BOF1 return'],
        ]) +
        (registered && diff ? `<div class="notice warn"><strong>The register doesn&rsquo;t match the BRS.</strong> The shareholders below add up to ${n(sm.on_register)} shares, but ${n(registered)} are registered. ${diff < 0 ? 'Add the missing holders or correct the shares.' : 'Check the shares entered or the registered total.'}</div>` : '') +
        `<div class="grid g-21">
          ${panel('Company details', `<dl class="spec">
            <div><dt>Company</dt><dd>${esc(co.company_name) || DASH}</dd></div>
            <div><dt>Registration number</dt><dd>${esc(co.registration_number) || DASH}</dd></div>
            <div><dt>Incorporated</dt><dd>${date(co.incorporated_on)}</dd></div>
            <div><dt>Registered office</dt><dd>${esc(co.registered_office) || DASH}</dd></div>
            <div><dt>KRA PIN</dt><dd>${esc(co.kra_pin) || DASH}</dd></div>
            <div><dt>Nominal value per share</dt><dd>${co.nominal_value === null || co.nominal_value === undefined ? DASH : kes(co.nominal_value)}</dd></div>
            <div><dt>Authorised shares</dt><dd>${n(co.authorised_shares)}</dd></div>
            <div><dt>Issued shares registered</dt><dd>${n(co.registered_shares)}</dd></div>
            <div><dt>CR12 dated</dt><dd>${date(co.cr12_date)}</dd></div>
            <div><dt>BOF1 filed</dt><dd>${date(co.bof1_filed_on)}</dd></div>
          </dl>`, { sub: 'As held by the Business Registration Service' })}
          ${A.insights.category(people.map((s, k) => ({ label: s.name, value: s.shares, slot: (k % 6) + 1 })), 'Ownership', 'Shares on the register', false)}
        </div>` +
        panel('Shareholders', table(['Name', 'Role', '#Shares', '#Of registered', 'Class', 'BOF1', 'Aip account', ''], rows,
          ['No shareholders yet', '', { icon: 'people' }]),
        { sub: 'Enter each holder by number of shares or by percentage of the registered shares. Give a holder Aip access so they can see their holding and vote.' }) +
        `<div class="grid g2">
          ${panel('Beneficial owners (BOF1)', table(['Name', 'ID or passport', 'KRA PIN', 'Nationality', '#Shares', '#Votes', 'Appoints directors', 'Influence'],
            bos.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.id_number) || DASH}</td><td>${esc(s.kra_pin) || DASH}</td><td>${esc(s.nationality) || DASH}</td><td class="num">${pc(s.effective_bo_shares_pct)}</td><td class="num">${pc(s.effective_bo_voting_pct)}</td><td>${yes(s.bo_appoints_directors)}</td><td>${yes(s.bo_significant_influence)}</td></tr>`),
            ['No beneficial owners yet', '', { icon: 'people' }]),
          { sub: `Anyone with ${sm.bo_threshold_pct || 10}% or more of the shares or votes, the right to appoint or remove a director, or significant influence. Lodge changes with the BRS.` })}
          ${panel('Directors', table(['Name', 'ID or passport', 'Shares'], directors.map((s) => `<tr><td><strong>${esc(s.name)}</strong></td><td>${esc(s.id_number) || DASH}</td><td>${n(s.shares)}</td></tr>`),
            ['No directors marked', '', { icon: 'people' }]),
          { sub: 'Directors run the portal with an Ardena admin login. A director who is also a shareholder can have an Aip account too, with a personal email.' })}
        </div>`
    },
  })

  A.action('editCompany', () => {
    const co = D.register.company || {}
    formDrawer('Company details', 'From the certificate of incorporation, the CR12 and the BOF1. The company name is set in Portal settings.', [
      ['Registration number', 'input', null, { name: 'registration_number', value: co.registration_number || '' }],
      ['Incorporated on', 'date', co.incorporated_on || '', { name: 'incorporated_on' }],
      ['Registered office', 'input', null, { name: 'registered_office', value: co.registered_office || '' }],
      ['Company KRA PIN', 'input', null, { name: 'kra_pin', value: co.kra_pin || '' }],
      ['Nominal value per share (KSh)', 'number', null, { name: 'nominal_value', value: co.nominal_value === null || co.nominal_value === undefined ? '' : co.nominal_value }],
      ['Authorised shares', 'number', null, { name: 'authorised_shares', value: co.authorised_shares || '' }],
      ['Issued shares registered with the BRS', 'number', null, { name: 'registered_shares', value: co.registered_shares || '', hint: 'Percentages are worked out from this' }],
      ['CR12 dated', 'date', co.cr12_date || '', { name: 'cr12_date' }],
      ['BOF1 filed on', 'date', co.bof1_filed_on || '', { name: 'bof1_filed_on' }],
    ], 'Save', async (v) => {
      await A.api.put('/aip/admin/company', {
        registration_number: blank(v.registration_number), incorporated_on: blank(v.incorporated_on), registered_office: blank(v.registered_office),
        kra_pin: blank(v.kra_pin), nominal_value: v.nominal_value === '' ? null : Math.round(Number(v.nominal_value) * 100),
        authorised_shares: num(v.authorised_shares), registered_shares: num(v.registered_shares),
        cr12_date: blank(v.cr12_date), bof1_filed_on: blank(v.bof1_filed_on),
      })
      A.reload()
      return 'Company details saved'
    })
  })

  const shareholderForm = (s) => {
    const edit = !!s
    s = s || { kind: 'founder', holder_type: 'individual', share_class: 'ordinary' }
    const registered = D.register.summary.registered_shares
    formDrawer(edit ? s.name : 'Add shareholder', registered
      ? `${n(registered)} shares are registered with the BRS. Enter shares, or a percentage and the shares are worked out.`
      : 'Set the shares registered with the BRS in Company details to enter percentages.', [
      ['Name', 'input', null, { name: 'name', value: s.name || '', required: true }],
      ['Holder', 'select', [{ value: 'founder', label: 'Founder' }, { value: 'investor', label: 'Early shareholder' }, { value: 'esop_pool', label: 'Option pool' }], { name: 'kind', value: s.kind }],
      ['Type', 'select', [{ value: 'individual', label: 'Individual' }, { value: 'company', label: 'Company' }], { name: 'holder_type', value: s.holder_type }],
      ['Director', 'select', [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], { name: 'is_director', value: s.is_director ? 'yes' : 'no' }],
      ['Enter ownership as', 'select', [{ value: 'shares', label: 'Number of shares' }, ...(registered ? [{ value: 'pct', label: 'Percentage of registered shares' }] : [])], { name: 'mode', value: 'shares' }],
      ['Shares or percentage', 'number', null, { name: 'amount', value: edit ? s.shares : '', required: true }],
      ['Share class', 'input', null, { name: 'share_class', value: s.share_class || 'ordinary' }],
      ['Certificate number', 'input', null, { name: 'certificate_no', value: s.certificate_no || '' }],
      ['On the register since', 'date', s.registered_on || '', { name: 'registered_on' }],
      ['Email', 'email', null, { name: 'email', value: s.email || '', hint: 'Needed to give them Aip access' }],
      ['Phone', 'input', null, { name: 'phone', value: s.phone || '' }],
      ['ID, passport or company number', 'input', null, { name: 'id_number', value: s.id_number || '' }],
      ['KRA PIN', 'input', null, { name: 'kra_pin', value: s.kra_pin || '' }],
      ['Nationality', 'input', null, { name: 'nationality', value: s.nationality || '' }],
      ['Address', 'input', null, { name: 'address', value: s.address || '' }],
      ['BOF1: % of shares held, directly or indirectly', 'number', null, { name: 'bo_shares_pct', value: s.bo_shares_pct === null || s.bo_shares_pct === undefined ? '' : s.bo_shares_pct, hint: 'Leave blank to use their shareholding' }],
      ['BOF1: % of voting rights', 'number', null, { name: 'bo_voting_pct', value: s.bo_voting_pct === null || s.bo_voting_pct === undefined ? '' : s.bo_voting_pct, hint: 'Leave blank to use their shareholding' }],
      ['BOF1: can appoint or remove a director', 'select', [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], { name: 'bo_appoints_directors', value: s.bo_appoints_directors ? 'yes' : 'no' }],
      ['BOF1: significant influence or control', 'select', [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], { name: 'bo_significant_influence', value: s.bo_significant_influence ? 'yes' : 'no' }],
      ['Note', 'textarea', null, { name: 'note', value: s.note || '' }],
    ], edit ? 'Save' : 'Add', async (v) => {
      const amount = Number(v.amount)
      if (!Number.isFinite(amount) || amount < 0) throw new Error('Enter the shares or the percentage.')
      if (v.mode === 'pct' && amount > 100) throw new Error('A percentage can’t be more than 100.')
      if (v.mode === 'shares' && !Number.isInteger(amount)) throw new Error('Shares must be a whole number.')
      const body = {
        name: v.name, kind: v.kind, holder_type: v.holder_type, is_director: v.is_director === 'yes',
        ...(v.mode === 'pct' ? { pct: amount, shares: null } : { shares: amount }),
        share_class: v.share_class || 'ordinary', certificate_no: blank(v.certificate_no), registered_on: blank(v.registered_on),
        email: blank(v.email), phone: blank(v.phone), id_number: blank(v.id_number), kra_pin: blank(v.kra_pin),
        nationality: blank(v.nationality), address: blank(v.address),
        bo_shares_pct: num(v.bo_shares_pct), bo_voting_pct: num(v.bo_voting_pct),
        bo_appoints_directors: v.bo_appoints_directors === 'yes', bo_significant_influence: v.bo_significant_influence === 'yes',
        note: blank(v.note),
      }
      if (edit) await A.api.patch(`/aip/admin/shareholders/${s.id}`, body)
      else await A.api.post('/aip/admin/shareholders', body)
      A.reload()
      return edit ? `${v.name} saved` : `${v.name} added to the register`
    })
  }

  A.action('addShareholder', () => shareholderForm(null))
  A.action('editShareholder', (el, d) => shareholderForm((D.register.shareholders || []).find((s) => String(s.id) === d.id)))

  A.action('inviteShareholder', (el, d) => A.run(el, () => A.api.post(`/aip/admin/shareholders/${d.id}/invite`))
    .then((r) => { A.ui.toast(r && r.action === 'linked' ? `${d.name} linked to their existing Aip account` : `Invitation sent to ${d.name}`); A.reload() })
    .catch(() => {}))

  A.action('removeShareholder', (el, d) => {
    if (el.dataset.confirm !== '1') { el.dataset.confirm = '1'; el.textContent = 'Confirm remove'; setTimeout(() => { if (el.isConnected) { el.dataset.confirm = ''; el.textContent = 'Remove' } }, 4000); return }
    A.run(el, () => A.api.del(`/aip/admin/shareholders/${d.id}`), `${d.name} removed from the register`).then(() => A.reload()).catch(() => {})
  })
})()
