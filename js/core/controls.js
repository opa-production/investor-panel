/*
 * Aip custom controls, used instead of the browser's own select and date inputs.
 *
 *   Aip.ctl.select({ id, options, value })  dropdown; read the value from #id
 *   Aip.ctl.date({ id, value })             date picker; #id holds YYYY-MM-DD
 *   Aip.ctl.calendar(ym, events)            month calendar with events
 *
 * Both inputs keep their value in a hidden <input id="..."> and fire a
 * bubbling "change" event on it, so forms read them like normal fields.
 */
;(() => {
  const A = window.Aip
  const D = A.D
  const { esc, MONTHS_LONG, date: fmt } = A.f
  const ctl = A.ctl = {}

  const CHEV = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.25l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
  const CAL = '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="1.5" y="2.5" width="11" height="10" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M1.5 5.75h11M4.5 1v3M9.5 1v3" stroke="currentColor" stroke-width="1.2"/></svg>'
  ctl.arrow = (dir) => `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${dir < 0 ? 'M8 2L4 6l4 4' : 'M4 2l4 4-4 4'}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>`
  const iso = (y, m0, d) => new Date(Date.UTC(y, m0, d)).toISOString().slice(0, 10)
  const parts = (s) => s.split('-').map(Number)
  const DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

  /* ---------- Markup ---------- */
  ctl.select = ({ id, options, value, change = '', label = '' }) => {
    let opts = options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))
    if (!opts.length) opts = [{ value: '', label: 'None available' }]
    const cur = opts.find((o) => o.value === value) || opts[0]
    return `<div class="dd">
      ${label ? `<label class="sr" for="${id}-btn">${esc(label)}</label>` : ''}<button type="button" class="dd-btn" id="${id}-btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-list"><span class="dd-val">${esc(cur.label)}</span>${CHEV}</button>
      <ul class="dd-list" id="${id}-list" role="listbox" hidden>${opts.map((o) => `<li role="option" tabindex="-1" data-value="${esc(o.value)}" aria-selected="${o.value === cur.value}">${esc(o.label)}</li>`).join('')}</ul>
      <input type="hidden" id="${id}" value="${esc(cur.value)}"${change ? ` data-change="${change}"` : ''} />
    </div>`
  }

  ctl.date = ({ id, value = '' }) => `<div class="dp">
      <button type="button" class="dd-btn" id="${id}-btn" aria-haspopup="dialog" aria-expanded="false"><span class="dd-val${value ? '' : ' placeholder'}">${value ? fmt(value) : 'Select a date'}</span>${CAL}</button>
      <div class="dp-pop" role="dialog" aria-label="Choose a date" hidden></div>
      <input type="hidden" id="${id}" value="${esc(value)}" />
    </div>`

  /* Month grid, Monday first. events: [{ date, title, kind }] */
  ctl.calendar = (ym, events) => {
    const [y, m] = parts(ym)
    const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7
    const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate()
    const cells = Math.ceil((offset + daysIn) / 7) * 7
    const by = {}
    events.forEach((ev) => { (by[ev.date] = by[ev.date] || []).push(ev) })
    let html = DOW.map((d) => `<div class="cal-dow">${d}</div>`).join('')
    for (let i = 0; i < cells; i++) {
      const s = iso(y, m - 1, 1 - offset + i)
      const cls = ['cal-day', s.slice(0, 7) !== ym && 'out', s === D.today && 'today'].filter(Boolean).join(' ')
      const list = by[s] || []
      html += `<div class="${cls}"><span class="d">${+s.slice(8)}</span>${list.map((ev) => `<span class="ev k-${ev.kind}" title="${esc(ev.title)}">${esc(ev.title)}</span>`).join('')}</div>`
    }
    return `<div class="cal-grid" aria-label="${MONTHS_LONG[m - 1]} ${y}">${html}</div>`
  }

  /* ---------- Behaviour ---------- */
  let open = null // the .dd or .dp currently open

  function place(root, pop) {
    const r = root.querySelector('.dd-btn').getBoundingClientRect()
    pop.hidden = false
    if (root.classList.contains('dd')) pop.style.minWidth = r.width + 'px'
    const w = pop.offsetWidth
    const h = pop.offsetHeight
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px'
    pop.style.top = (innerHeight - r.bottom < h + 12 && r.top > h + 12 ? r.top - h - 4 : r.bottom + 4) + 'px'
  }

  function close(focusButton) {
    if (!open) return
    const root = open
    open = null
    root.classList.remove('open')
    root.querySelector('.dd-list, .dp-pop').hidden = true
    const btn = root.querySelector('.dd-btn')
    btn.setAttribute('aria-expanded', 'false')
    if (focusButton) btn.focus({ preventScroll: true })
  }
  ctl.close = close

  function openSelect(root) {
    close()
    open = root
    root.classList.add('open')
    root.querySelector('.dd-btn').setAttribute('aria-expanded', 'true')
    const list = root.querySelector('.dd-list')
    place(root, list)
    ;(list.querySelector('[aria-selected="true"]') || list.firstElementChild).focus({ preventScroll: true })
  }

  function choose(root, li) {
    root.querySelectorAll('[role="option"]').forEach((o) => o.setAttribute('aria-selected', String(o === li)))
    root.querySelector('.dd-val').textContent = li.textContent
    const input = root.querySelector('input[type="hidden"]')
    input.value = li.dataset.value
    input.dispatchEvent(new Event('change', { bubbles: true }))
    close(true)
  }

  function drawPicker(root, ym, focusDay) {
    const pop = root.querySelector('.dp-pop')
    const val = root.querySelector('input[type="hidden"]').value
    const [y, m] = parts(ym)
    const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7
    const target = focusDay || (val.startsWith(ym) ? val : D.today.startsWith(ym) ? D.today : ym + '-01')
    let days = ''
    for (let i = 0; i < 42; i++) {
      const s = iso(y, m - 1, 1 - offset + i)
      const cls = [s.slice(0, 7) !== ym && 'out', s === D.today && 'today', s === val && 'sel'].filter(Boolean).join(' ')
      days += `<button type="button" class="${cls}" data-dp-day="${s}" tabindex="${s === target ? 0 : -1}" aria-label="${fmt(s)}"${s === val ? ' aria-pressed="true"' : ''}>${+s.slice(8)}</button>`
    }
    pop.dataset.view = ym
    pop.innerHTML = `<div class="dp-head"><button type="button" class="icon-btn" data-dp-nav="-1" aria-label="Previous month">${ctl.arrow(-1)}</button><strong aria-live="polite">${MONTHS_LONG[m - 1]} ${y}</strong><button type="button" class="icon-btn" data-dp-nav="1" aria-label="Next month">${ctl.arrow(1)}</button></div>
      <div class="dp-grid">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d) => `<span class="dow" aria-hidden="true">${d}</span>`).join('')}${days}</div>
      <div class="dp-foot"><button type="button" class="link" data-dp-today>Today</button><button type="button" class="link" data-dp-clear>Clear</button></div>`
    return target
  }

  function openPicker(root) {
    close()
    open = root
    root.classList.add('open')
    root.querySelector('.dd-btn').setAttribute('aria-expanded', 'true')
    const val = root.querySelector('input[type="hidden"]').value
    const target = drawPicker(root, (val || D.today).slice(0, 7))
    const pop = root.querySelector('.dp-pop')
    place(root, pop)
    const day = pop.querySelector(`[data-dp-day="${target}"]`)
    if (day) day.focus({ preventScroll: true })
  }

  function setDate(root, s) {
    const input = root.querySelector('input[type="hidden"]')
    input.value = s
    const label = root.querySelector('.dd-val')
    label.textContent = s ? fmt(s) : 'Select a date'
    label.classList.toggle('placeholder', !s)
    input.dispatchEvent(new Event('change', { bubbles: true }))
    close(true)
  }

  document.addEventListener('click', (e) => {
    const t = e.target
    const btn = t.closest('.dd-btn')
    if (btn) {
      const root = btn.parentElement
      if (open === root) close()
      else if (root.classList.contains('dp')) openPicker(root)
      else openSelect(root)
      return
    }
    const li = t.closest('.dd-list [role="option"]')
    if (li) { choose(li.closest('.dd'), li); return }
    const nav = t.closest('[data-dp-nav]')
    if (nav) {
      const root = nav.closest('.dp')
      drawPicker(root, A.f.addMonths(root.querySelector('.dp-pop').dataset.view, Number(nav.dataset.dpNav)))
      root.querySelector(`[data-dp-nav="${nav.dataset.dpNav}"]`).focus()
      return
    }
    const day = t.closest('[data-dp-day]')
    if (day) { setDate(day.closest('.dp'), day.dataset.dpDay); return }
    if (t.closest('[data-dp-today]')) { setDate(t.closest('.dp'), D.today); return }
    if (t.closest('[data-dp-clear]')) { setDate(t.closest('.dp'), ''); return }
    if (open && !open.contains(t)) close()
  })

  /* Keyboard. Capture phase so Escape closes the popover before it reaches the drawer. */
  document.addEventListener('keydown', (e) => {
    if (!open) {
      if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && e.target.matches && e.target.matches('.dd .dd-btn')) { e.preventDefault(); openSelect(e.target.parentElement) }
      return
    }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); return }
    if (e.key === 'Tab') { close(); return }

    if (open.classList.contains('dd')) {
      const items = [...open.querySelectorAll('[role="option"]')]
      const i = items.indexOf(document.activeElement)
      const go = (k) => { e.preventDefault(); items[Math.max(0, Math.min(items.length - 1, k))].focus() }
      if (e.key === 'ArrowDown') go(i + 1)
      else if (e.key === 'ArrowUp') go(i - 1)
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(items.length - 1)
      else if ((e.key === 'Enter' || e.key === ' ') && i >= 0) { e.preventDefault(); choose(open, items[i]) }
      else if (e.key.length === 1) {
        const k = e.key.toLowerCase()
        const next = items.slice(i + 1).concat(items.slice(0, i + 1)).find((o) => o.textContent.trim().toLowerCase().startsWith(k))
        if (next) next.focus()
      }
      return
    }

    const day = document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-dp-day]')
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]
    if (day && step) {
      e.preventDefault()
      const [y, m, d] = parts(day.dataset.dpDay)
      const next = iso(y, m - 1, d + step)
      const root = open
      if (!root.querySelector(`[data-dp-day="${next}"]:not(.out)`)) drawPicker(root, next.slice(0, 7), next)
      root.querySelector(`[data-dp-day="${next}"]`).focus()
    }
  }, true)

  document.addEventListener('scroll', (e) => { if (open && !open.contains(e.target)) close() }, true)
  window.addEventListener('resize', () => close())

  /* File picker shows the chosen file name. */
  document.addEventListener('change', (e) => {
    if (e.target.matches && e.target.matches('.file input')) {
      e.target.closest('.file').querySelector('.file-name').textContent = e.target.files[0] ? e.target.files[0].name : 'No file chosen'
    }
  })
})()
