/*
 * Aip charts. Plain SVG and HTML, styled by css/charts.css.
 *
 *   Aip.charts.line({ labels, series, money, height, label })     trend over time
 *   Aip.charts.columns({ labels, series, money, height, label })  compare per period
 *   Aip.charts.parts({ items, money, label })                      part to whole
 *   Aip.charts.bars({ rows })                                      value against a target
 *   Aip.charts.spark(values, slot)                                 tiny trend for tables
 *
 * series: [{ name, slot (1-6), values }]. A slot always means the same thing
 * on a page; colour is never the only cue (legends carry names and values).
 * Every mark has a hover tooltip via data-tip="Title|line|line".
 */
;(() => {
  const A = window.Aip
  const { esc, n, kes, kesShort, pct } = A.f
  const charts = A.charts = {}
  const W = 640

  /* Round the axis up to 4 tidy steps. */
  function nice(max) {
    if (!(max > 0)) return { max: 1, ticks: [0, 1] }
    const mag = Math.pow(10, Math.floor(Math.log10(max / 4)))
    const step = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((s) => s * 4 >= max)
    return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) }
  }
  const axisFmt = (v, money) => {
    if (money) return kesShort(v).replace('KSh ', '')
    return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k' : String(v)
  }
  const valFmt = (money) => (v) => (money ? kes(v) : n(v))
  const tip = (title, lines) => esc([title, ...lines].join('|'))
  const legend = (series) => (series.length < 2 ? '' : `<div class="legend">${series.map((s) => `<span class="s${s.slot}"><i class="sw"></i>${esc(s.name)}</span>`).join('')}</div>`)
  const yGrid = (ticks, y, L, R, money) => ticks.map((t) => `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(t)}" y2="${y(t)}"/><text class="axis" x="${L - 8}" y="${y(t) + 3.5}" text-anchor="end">${axisFmt(t, money)}</text>`).join('')

  /* Line: 2px lines, a 10% wash under a single series, end marker plus its value. */
  charts.line = ({ labels, series, money = true, height = 210, label = '' }) => {
    const H = height, L = 46, R = 22, T = 18, B = 26
    const { max, ticks } = nice(Math.max(...series.flatMap((s) => s.values)))
    const step = (W - L - R) / Math.max(1, labels.length - 1)
    const x = (i) => (labels.length === 1 ? (L + W - R) / 2 : L + i * step)
    const y = (v) => T + (1 - v / max) * (H - T - B)
    const fmt = valFmt(money)
    let g = yGrid(ticks, y, L, R, money)
    g += labels.map((l, i) => `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`).join('')
    series.forEach((s) => {
      const pts = s.values.map((v, i) => `${x(i)},${y(v)}`)
      if (series.length === 1) g += `<path class="area s${s.slot}" d="M${x(0)},${y(0)} L${pts.join(' L')} L${x(s.values.length - 1)},${y(0)} Z"/>`
      g += `<path class="line s${s.slot}" d="M${pts.join(' L')}"/>`
    })
    g += labels.map((l, i) => `<g class="col"><line class="guide" x1="${x(i)}" x2="${x(i)}" y1="${T}" y2="${H - B}"/>${series.map((s) => `<circle class="dot s${s.slot}" cx="${x(i)}" cy="${y(s.values[i])}" r="4.5"/>`).join('')}<rect class="hit" x="${x(i) - step / 2}" y="0" width="${step}" height="${H}" data-tip="${tip(l, series.map((s) => `${s.name}: ${fmt(s.values[i])}`))}"/></g>`).join('')
    series.forEach((s) => {
      const i = s.values.length - 1
      g += `<circle class="dot s${s.slot}" cx="${x(i)}" cy="${y(s.values[i])}" r="4.5" pointer-events="none"/>`
      if (series.length === 1) g += `<text class="val" x="${x(i) - 10}" y="${y(s.values[i]) - 12}" text-anchor="end" pointer-events="none">${money ? kesShort(s.values[i]) : n(s.values[i])}</text>`
    })
    return legend(series) + `<svg class="viz" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${g}</svg>`
  }

  /* Columns: <= 24px wide, 4px rounded top, square at the baseline, 2px gap inside a group. */
  const colPath = (x, top, w, base) => {
    const r = Math.min(4, base - top, w / 2)
    return `M${x},${base} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${base} Z`
  }
  charts.columns = ({ labels, series, money = true, height = 210, label = '' }) => {
    const H = height, L = 46, R = 8, T = 18, B = 26
    const { max, ticks } = nice(Math.max(...series.flatMap((s) => s.values)))
    const band = (W - L - R) / labels.length
    const k = series.length
    const bw = Math.min(24, (band * 0.62 - 2 * (k - 1)) / k)
    const gw = bw * k + 2 * (k - 1)
    const y = (v) => T + (1 - v / max) * (H - T - B)
    const base = y(0)
    const fmt = valFmt(money)
    let g = yGrid(ticks, y, L, R, money)
    labels.forEach((l, i) => {
      const x0 = L + band * i + (band - gw) / 2
      g += `<g class="band">${series.map((s, j) => `<path class="bar s${s.slot}" d="${colPath(x0 + j * (bw + 2), y(s.values[i]), bw, base)}"/>`).join('')}<rect class="hit" x="${L + band * i}" y="0" width="${band}" height="${H}" data-tip="${tip(l, series.map((s) => `${s.name}: ${fmt(s.values[i])}`))}"/></g>`
      g += `<text class="axis" x="${L + band * i + band / 2}" y="${H - 6}" text-anchor="middle">${esc(l)}</text>`
    })
    return legend(series) + `<svg class="viz" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${g}</svg>`
  }

  /* Part to whole: one segmented bar, then a legend that doubles as the table. */
  charts.parts = ({ items, money = true, label = '' }) => {
    const total = items.reduce((a, it) => a + it.value, 0)
    const fmt = valFmt(money)
    return `<div class="seg" role="img" aria-label="${esc(label)}">${items.filter((it) => it.value > 0).map((it) => `<i class="s${it.slot}" style="flex:${it.value}" data-tip="${tip(it.label, [fmt(it.value), pct(it.value / total) + ' of total'])}"></i>`).join('')}</div>
      <ul class="seg-legend">${items.map((it) => `<li class="s${it.slot}${it.you ? ' you' : ''}"><i class="sw"></i><span>${esc(it.label)}</span><span class="num">${fmt(it.value)}</span><span class="pc">${pct(it.value / total)}</span></li>`).join('')}</ul>`
  }

  /* Bars against a track. rows: [{ label, value, max, slot, display, note, over }] */
  charts.bars = ({ rows }) => `<ul class="hb">${rows.map((r) => `<li class="s${r.slot || 1}" data-tip="${tip(r.label, [r.display || String(r.value), ...(r.note ? [r.note] : [])])}">
      <div class="hb-top"><span>${esc(r.label)}</span><span>${r.display || n(r.value)}</span></div>
      <div class="hb-track"><i style="width:${Math.min(100, (r.value / (r.max || 1)) * 100).toFixed(1)}%"></i></div>
      ${r.note ? `<div class="hb-note${r.over ? ' over' : ''}">${r.note}</div>` : ''}</li>`).join('')}</ul>`

  /* Sparkline: one series, no axes. */
  charts.spark = (values, slot = 1) => {
    if (!values.length) return ''
    const w = 96, h = 26, max = Math.max(...values), min = Math.min(...values)
    const x = (i) => 2 + (i * (w - 8)) / Math.max(1, values.length - 1)
    const y = (v) => h - 4 - ((v - min) / (max - min || 1)) * (h - 8)
    const i = values.length - 1
    return `<svg class="spark viz" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path class="line s${slot}" d="M${values.map((v, k) => `${x(k)},${y(v)}`).join(' L')}"/><circle class="dot s${slot}" cx="${x(i)}" cy="${y(values[i])}" r="3.5"/></svg>`
  }

  /* Wrap a chart in a panel body with an optional note under it. */
  charts.box = (inner, note = '') => `<div class="chart">${inner}${note ? `<p class="note">${note}</p>` : ''}</div>`

  /* ---------- Tooltip ---------- */
  let tipEl = null
  const hide = () => { if (tipEl) tipEl.hidden = true }
  const place = (e) => {
    const r = tipEl.getBoundingClientRect()
    let left = e.clientX + 14
    let top = e.clientY + 14
    if (left + r.width > innerWidth - 8) left = e.clientX - r.width - 14
    if (top + r.height > innerHeight - 8) top = e.clientY - r.height - 14
    tipEl.style.left = left + 'px'
    tipEl.style.top = top + 'px'
  }
  document.addEventListener('pointermove', (e) => {
    const el = e.target.closest && e.target.closest('[data-tip]')
    if (!el) { hide(); return }
    if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl) }
    const key = el.dataset.tip
    if (tipEl.dataset.key !== key || tipEl.hidden) {
      const [title, ...lines] = key.split('|')
      tipEl.innerHTML = `<strong>${esc(title)}</strong>${lines.map((l) => `<span>${esc(l)}</span>`).join('')}`
      tipEl.dataset.key = key
      tipEl.hidden = false
    }
    place(e)
  })
  document.addEventListener('pointerleave', hide)
  document.addEventListener('scroll', hide, true)
})()
