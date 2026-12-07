/* Investor: Use of funds. GET /aip/investor/funds and /funds/payments. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort, pct, date, esc, DASH } = A.f
  const { stats, panel, rows } = A.ui
  const I = A.insights

  A.page('investor', 'funds', {
    title: 'Use of funds',
    render() {
      const f = D.funds
      const over = f ? f.categories.filter((c) => c.over_by > 0 && c.budget) : []
      return stats([
          ['Raised in the round', kes(f && f.raised), f && f.round_id ? 'The current or most recent round' : 'No round yet'],
          ['Spent to date', kes(f && f.spent), f && f.raised ? pct(f.spent / f.raised, 0) + ' of the round' : ''],
          ['Remaining', kes(f && f.remaining), f ? 'Held in a separate account' : ''],
          ['Over plan', !f || !f.categories.length ? DASH : over.length ? `${over.length} categor${over.length > 1 ? 'ies' : 'y'}` : 'None', over.length ? over.map((c) => c.name).join(', ') : f && f.categories.length ? 'All within budget' : ''],
        ]) +
        `<div class="grid g-21">${I.budgetBars(f)}${I.spendParts(f, 'Share of spending')}</div>
        <div class="grid g2">
          ${I.roundSpend(f)}
          ${panel('Recent payments', rows((D.payments || []).map((t) => `<li><div><div class="t">${esc(t.description)}</div><div class="s">${esc(t.category || 'Uncategorised')} &middot; ${date(t.date)}</div></div><div class="r"><strong>${kesShort(t.amount)}</strong><div class="small">${t.has_receipt ? 'Receipt on file' : 'Receipt pending'}</div></div></li>`),
            ['No payments yet', 'Every payment from the round account will be listed here with its category.', { icon: 'money' }]), { sub: 'Payments from the round account' })}
        </div>`
    },
  })
})()
