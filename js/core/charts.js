/* Aip charts: cash, revenue and spend over time, and budget against actual. */
;(() => {
  const A = window.Aip
  const D = A.D
  const { kes, kesShort } = A.f
  const { bar } = A.ui
  const charts = A.charts = {}

  charts.cash = () => {
    const W = 640, H = 220, P = 28, data = D.cashSeries
    const max = Math.max(...data.map((d) => Math.max(d.cash, d.burn, d.revenue))) * 1.1
    const x = (i) => P + (i * (W - P * 2)) / (data.length - 1)
    const y = (v) => H - P - (v / max) * (H - P * 2)
    const bw = 16
    const grid = [0, 0.25, 0.5, 0.75, 1].map((t) => `<line x1="${P}" x2="${W - P}" y1="${y(max * t)}" y2="${y(max * t)}" stroke="rgba(29,29,31,.08)"/><text x="0" y="${y(max * t) + 4}" font-size="10" fill="rgba(29,29,31,.45)">${kesShort(max * t).replace('KSh ', '')}</text>`).join('')
    const bars = data.map((d, i) => `<rect x="${x(i) - bw - 1}" y="${y(d.revenue)}" width="${bw}" height="${H - P - y(d.revenue)}" fill="#007aff"><title>${d.m} revenue ${kes(d.revenue)}</title></rect><rect x="${x(i) + 1}" y="${y(d.burn)}" width="${bw}" height="${H - P - y(d.burn)}" fill="rgba(29,29,31,.22)"><title>${d.m} spend ${kes(d.burn)}</title></rect><text x="${x(i)}" y="${H - 8}" font-size="11" text-anchor="middle" fill="rgba(29,29,31,.55)">${d.m}</text>`).join('')
    const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.cash)}`).join(' ')
    const dots = data.map((d, i) => `<rect x="${x(i) - 3}" y="${y(d.cash) - 3}" width="6" height="6" fill="#2f2455"><title>${d.m} cash ${kes(d.cash)}</title></rect>`).join('')
    return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly cash balance, spend and revenue">${grid}${bars}<path d="${line}" fill="none" stroke="#2f2455" stroke-width="2"/>${dots}</svg></div>
      <div class="legend"><span><i style="background:#2f2455"></i>Cash at month end</span><span><i style="background:#007aff"></i>Company revenue</span><span><i style="background:rgba(29,29,31,.22)"></i>Monthly spend</span></div>`
  }

  charts.budget = () => `<ul class="budget">${D.budget.categories.map((c) => {
    const over = c.actual > c.planned
    return `<li><div class="top-line"><span><strong>${c.name}</strong></span><span>${kes(c.actual)} of ${kes(c.planned)}${over ? ` &middot; <strong style="color:var(--red)">over by ${kes(c.actual - c.planned)}</strong>` : ''}</span></div>${bar(c.actual, c.planned, over ? 'over' : '')}<p class="small mt-1">${c.note}</p></li>`
  }).join('')}</ul>`
})()
