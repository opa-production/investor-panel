/* Investor: Use of funds. KPIs, budget against actual, where the money went, then each payment. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort, pct, date, DASH } = A.f
  const { sum, round } = A.q
  const { stats, panel, rows } = A.ui
  const I = A.insights

  A.page('investor', 'funds', {
    title: 'Use of funds',
    render() {
      const spent = sum(D.budget.categories, (c) => c.actual)
      const over = D.budget.categories.filter((c) => c.actual > c.planned)
      const r = round(D.budget.round)
      const total = D.budget.total
      return stats([
          [r ? 'Raised in ' + r.name : 'Raised in the round', kes(total || null), r && r.closed ? 'Closed ' + date(r.closed) : ''],
          ['Spent to date', kes(total ? spent : null), total ? pct(spent / total, 0) + ' of the round' : ''],
          ['Remaining', kes(total ? total - spent : null), total ? 'Held in a separate account' : ''],
          ['Over plan', !D.budget.categories.length ? DASH : over.length ? `${over.length} categor${over.length > 1 ? 'ies' : 'y'}` : 'None', over.length ? over.map((c) => c.name).join(', ') : D.budget.categories.length ? 'All within budget' : ''],
        ]) +
        `<div class="grid g-21">${I.budgetBars()}${I.spendParts('Share of spending')}</div>
        <div class="grid g2">
          ${I.roundSpend()}
          ${panel('Recent payments', rows(D.transactions.slice(0, 6).map((t) => `<li><div><div class="t">${t.desc}</div><div class="s">${t.category} &middot; ${date(t.date)}</div></div><div class="r"><strong>${kesShort(t.amount)}</strong><div class="small">${t.receipt ? 'Receipt on file' : 'Receipt pending'}</div></div></li>`),
            ['No payments yet', 'Every payment from the round account will be listed here with its category.', { icon: 'money' }]), { sub: 'Every payment from the round account, with its receipt' })}
        </div>`
    },
  })
})()
