/* Investor: Use of funds. Budget against actual and recent payments. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, pct, date } = A.f
  const { sum, round } = A.q
  const { stats, panel, ph } = A.ui

  A.page('investor', 'funds', {
    title: 'Use of funds',
    render() {
      const spent = sum(D.budget.categories, (c) => c.actual)
      const r = round(D.budget.round)
      return ph('Use of funds', `How the ${kes(D.budget.total)} raised in ${r.name} is being spent, against the budget the board approved.`) +
        stats([
          ['Raised', kes(D.budget.total), r.name],
          ['Spent to date', kes(spent), pct(spent / D.budget.total) + ' of the round'],
          ['Remaining', kes(D.budget.total - spent), 'Held in a separate account'],
          ['Categories over plan', String(D.budget.categories.filter((c) => c.actual > c.planned).length), 'Explained in the monthly update'],
        ]) +
        `<div class="grid g2">
          ${panel('Budget against actual', A.charts.budget())}
          ${panel('Recent spending', `<ul class="rows">${D.transactions.slice(0, 7).map((t) => `<li><div><div class="t">${t.desc}</div><div class="s">${t.category} &middot; ${date(t.date)}</div></div><div class="r"><strong>${kes(t.amount)}</strong><div class="small">${t.receipt ? 'Receipt on file' : 'Receipt pending'}</div></div></li>`).join('')}</ul>`, { sub: 'Every payment from the round account, with its receipt.' })}
        </div>`
    },
  })
})()
