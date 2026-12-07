/*
 * Aip API client for opabackend (docs/API.md).
 *
 *   Aip.api.get(path, { soft })      JSON; soft: true returns null on 403/404 instead of throwing
 *   Aip.api.post(path, body)         JSON body; also put, patch, del
 *   Aip.api.upload(path, formData)   multipart
 *   Aip.api.download(path)           saves the returned file
 *
 * The base URL defaults to production. Set window.AIP_API_BASE before this
 * file loads to point somewhere else, for example a local opabackend.
 * The bearer token lives in sessionStorage, so closing the tab signs out.
 */
;(() => {
  const A = window.Aip
  const BASE = (window.AIP_API_BASE || 'https://api.ardena.xyz/api/v1').replace(/\/$/, '')
  const KEY = 'aip-token'

  let token = null
  try { token = sessionStorage.getItem(KEY) } catch (e) { /* storage blocked */ }

  class ApiError extends Error {
    constructor(status, message) { super(message); this.status = status }
  }

  const detail = async (res) => {
    try {
      const j = await res.json()
      if (typeof j.detail === 'string') return j.detail
      if (Array.isArray(j.detail) && j.detail[0]) return j.detail[0].msg || 'Please check the form and try again.'
    } catch (e) { /* not JSON */ }
    if (res.status === 429) return 'Too many attempts. Please wait a few minutes and try again.'
    if (res.status >= 500) return 'Something went wrong on our side. Please try again.'
    return `Request failed (${res.status}).`
  }

  async function request(method, path, { body, form, soft = false, raw = false } = {}) {
    const headers = {}
    if (token) headers.Authorization = `Bearer ${token}`
    if (body !== undefined) headers['Content-Type'] = 'application/json'
    let res
    try {
      res = await fetch(BASE + path, { method, headers, body: form || (body !== undefined ? JSON.stringify(body) : undefined) })
    } catch (e) {
      throw new ApiError(0, 'Could not reach the server. Check your connection and try again.')
    }
    if (res.status === 401 && token && !path.startsWith('/aip/auth/')) {
      api.setToken(null)
      if (A.expired) A.expired()
      throw new ApiError(401, 'Your session has ended. Please sign in again.')
    }
    if (!res.ok) {
      if (soft && (res.status === 403 || res.status === 404)) return null
      throw new ApiError(res.status, await detail(res))
    }
    if (raw) return res
    if (res.status === 204) return null
    const type = res.headers.get('content-type') || ''
    return type.includes('application/json') ? res.json() : res.text()
  }

  const api = A.api = {
    base: BASE,
    ApiError,
    get token() { return token },
    setToken(t) {
      token = t
      try { if (t) sessionStorage.setItem(KEY, t); else sessionStorage.removeItem(KEY) } catch (e) { /* ignore */ }
    },
    get: (path, opts) => request('GET', path, opts),
    post: (path, body, opts) => request('POST', path, { ...opts, body: body === undefined ? {} : body }),
    put: (path, body, opts) => request('PUT', path, { ...opts, body }),
    patch: (path, body, opts) => request('PATCH', path, { ...opts, body }),
    del: (path, opts) => request('DELETE', path, opts),
    upload: (path, form, opts) => request('POST', path, { ...opts, form }),
    /* Fetch a file with the token and hand it to the browser as a download. */
    async download(path, fallbackName = 'download') {
      const res = await request('GET', path, { raw: true })
      const cd = res.headers.get('content-disposition') || ''
      const m = /filename="?([^";]+)"?/i.exec(cd)
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = m ? m[1] : fallbackName
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 2000)
    },
  }

  /* Run an API call from a button: disables it while pending and shows errors as a toast. */
  A.run = async (btn, fn, done) => {
    if (btn) btn.disabled = true
    try {
      const out = await fn()
      if (done) A.ui.toast(typeof done === 'function' ? done(out) : done)
      return out
    } catch (e) {
      A.ui.toast(e.message || 'Something went wrong.')
      throw e
    } finally {
      if (btn && btn.isConnected) btn.disabled = false
    }
  }
})()
