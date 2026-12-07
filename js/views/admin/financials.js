/* Admin: Financials. Statements, cash and runway. /aip/admin/financials, /statements, /cash. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { stats, toolbar, panel, table, delta, formDrawer } = A.ui
  const { kes, kesShort, month, addMonths, DASH } = A.f

  const cents = (v) => (v === '' || v === null || v === undefined ? null : Math.round(Number(v) * 100))

  A.page('admin', 'financials', {
    title: 'Financials',
    render() {
      const st = D.statements || []
      const q = st.filter((s) => /Q\d/.test(s.period))
      const [a, b] = [q[0], q[1]]
      const r = D.runway || {}
      const canWrite = A.q.can('financials.write')
      return toolbar(canWrite ? '<button class="btn btn-quiet" data-action="setCash">Record cash</button><button class="btn btn-primary" data-action="addStatement">Add statement</button>' : '') +
        stats([
          [a ? `Revenue, ${a.period}` : 'Revenue, latest quarter', kesShort(a && a.revenue), a && b ? delta(a.revenue, b.revenue, b.period) : ''],
          [a ? `Net result, ${a.period}` : 'Net result, latest quarter', kes(a && a.net), b ? `${b.period}: ${kes(b.net)}` : ''],
          ['Cash', kesShort(r.cash), r.month ? 'At the end of ' + month(r.month) : 'No cash figures yet'],
          ['Runway', r.runway_months ? r.runway_months.toFixed(1) + ' months' : DASH, r.monthly_burn ? `At ${kesShort(r.monthly_burn)} a month` : ''],
        ]) +
        `<div class="grid g2">${A.insights.quarters(st)}${A.insights.cash(D.charts.cash)}</div>` +
        panel('Statements', A.shared.financialsTable(st, true), { sub: 'Drafts are hidden from investors until an Owner publishes them' }) +
        panel('Cash by month', table(['Month', '#Balance', '#Monthly spend'], (D.cash || []).map((c) => `<tr><td>${month(c.month)}</td><td class="num">${kes(c.balance)}</td><td class="num">${kes(c.monthly_burn)}</td></tr>`),
          ['No cash figures yet', 'Record the month-end balance and monthly spend. They drive the cash chart and runway.', { icon: 'money', action: canWrite ? '<button class="btn btn-quiet" data-action="setCash">Record cash</button>' : '' }]))
    },
  })

  A.action('addStatement', () => {
    const y = +D.today.slice(0, 4)
    const periods = []
    for (let yy = y; yy >= y - 1; yy--) for (let k = 4; k >= 1; k--) periods.push(`${yy}-Q${k}`)
    periods.push(`FY${y - 1}`)
    formDrawer('Add statement', 'Saved as a draft. An Owner publishes it, which shares the PDF and notifies investors.', [
      ['Period', 'select', periods, { name: 'period' }],
      ['Kind', 'select', [{ value: 'management', label: 'Management accounts' }, { value: 'audited', label: 'Audited' }], { name: 'kind' }],
      ['Revenue (KSh)', 'number', null, { name: 'revenue', required: true }],
      ['Cost of sales (KSh)', 'number', null, { name: 'cos' }],
      ['Operating costs (KSh)', 'number', null, { name: 'opex' }],
      ['Statement PDF', 'file', null, { name: 'file' }],
    ], 'Save draft', async (v) => {
      const fd = new FormData()
      fd.append('period', v.period)
      fd.append('kind', v.kind)
      fd.append('revenue', String(cents(v.revenue)))
      fd.append('cost_of_sales', String(cents(v.cos) || 0))
      fd.append('operating_costs', String(cents(v.opex) || 0))
      if (v.file) fd.append('file', v.file)
      await A.api.upload('/aip/admin/statements', fd)
      A.reload()
      return `${v.period} saved as a draft`
    })
  })

  A.action('publishStatement', (el, d) => A.run(el, () => A.api.post(`/aip/admin/statements/${d.id}/publish`), `${d.period} published to investors`).then(() => A.reload()).catch(() => {}))

  A.action('setCash', () => {
    const last = addMonths(D.today.slice(0, 7), -1)
    const months = [0, -1, -2, -3, -4, -5].map((k) => addMonths(last, k))
    formDrawer('Record cash', 'Month-end balance across all accounts, and what the company spent that month.', [
      ['Month', 'select', months.map((m) => ({ value: m, label: month(m) })), { name: 'month' }],
      ['Balance (KSh)', 'number', null, { name: 'balance', required: true }],
      ['Monthly spend (KSh)', 'number', null, { name: 'burn', required: true }],
    ], 'Save', async (v) => {
      await A.api.put(`/aip/admin/cash/${v.month}`, { balance: cents(v.balance), monthly_burn: cents(v.burn) })
      A.reload()
      return `Cash for ${month(v.month)} saved`
    })
  })
})()
