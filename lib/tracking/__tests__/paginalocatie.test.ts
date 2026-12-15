import { describe, it, expect, beforeEach, vi } from 'vitest'

// Klik-ID's uit het paginaadres voor Google zolang er geen toestemming is
// (lib/tracking/paginalocatie.ts; besluit Rudy 15-12-2026).

type W = Window & { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[] }
function setUrl(p: string) { window.history.replaceState({}, '', p) }
function clearCookies() { for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (n) document.cookie = `${n}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/` } }
function installGtag() { const calls: unknown[][] = []; (window as W).dataLayer = []; (window as W).gtag = (...a: unknown[]) => { calls.push(a) }; return calls }
async function tracking() { vi.resetModules(); return await import('@/lib/tracking') }
const pl = (calls: unknown[][]) => calls.filter(c => c[0] === 'set' && c[1] === 'page_location').map(c => c[2] as string)

beforeEach(() => { localStorage.clear(); sessionStorage.clear(); clearCookies(); setUrl('/'); vi.spyOn(console, 'info').mockImplementation(() => {}) })

describe('zonderKlikIds', () => {
  it('haalt alleen gclid, gbraid en wbraid weg; de rest blijft', async () => {
    const { zonderKlikIds } = await import('@/lib/tracking/paginalocatie')
    expect(zonderKlikIds('https://snellio.nl/werkbon-software?gclid=G1&utm_source=google&gbraid=B&wbraid=W#x')).toBe('https://snellio.nl/werkbon-software?utm_source=google#x')
    expect(zonderKlikIds('https://snellio.nl/?pakket=pro')).toBe('https://snellio.nl/?pakket=pro')
    expect(zonderKlikIds('geen url')).toBe('geen url')
  })
})

describe('page_location', () => {
  it('zonder toestemming (denied en nog niet gekozen): zonder klik-ID, ook in de page_view', async () => {
    for (const c of ['denied', null]) {
      clearCookies(); if (c) document.cookie = `snellio_consent=${c}`
      setUrl('/software-voor-installatiebedrijven?gclid=G1&utm_source=google')
      const calls = installGtag()
      const t = await tracking(); t.initTracking(); t.trackPageView('/software-voor-installatiebedrijven')
      expect(pl(calls).length).toBeGreaterThan(0)
      for (const v of pl(calls)) expect(v).not.toContain('gclid')
      const pv = calls.find(x => x[0] === 'event' && x[1] === 'page_view')?.[2] as { page_location: string }
      expect(pv.page_location).toBe('http://localhost:3000/software-voor-installatiebedrijven?utm_source=google')
      // De adresbalk zelf blijft staan (eigen attributie en latere toestemming).
      expect(window.location.search).toContain('gclid=G1')
    }
  })

  it('met toestemming: volledig adres', async () => {
    document.cookie = 'snellio_consent=granted'
    setUrl('/?gclid=G1')
    const calls = installGtag()
    const t = await tracking(); t.initTracking(); t.trackPageView('/')
    expect(pl(calls).at(-1)).toContain('gclid=G1')
    const pv = calls.find(x => x[0] === 'event' && x[1] === 'page_view')?.[2] as { page_location: string }
    expect(pv.page_location).toContain('gclid=G1')
  })

  it('toestemming geven op de landingspagina: eerst het volledige adres, dán de consent-update', async () => {
    setUrl('/?gclid=G1')
    const calls = installGtag()
    const t = await tracking(); t.initTracking()
    expect(pl(calls).at(-1)).not.toContain('gclid')
    t.applyConsent('granted')
    const iSet = calls.findIndex((c, i) => i > 0 && c[0] === 'set' && c[1] === 'page_location' && String(c[2]).includes('gclid=G1'))
    const iUpd = calls.findIndex(c => c[0] === 'consent' && c[1] === 'update')
    expect(iSet).toBeGreaterThanOrEqual(0)
    expect(iSet).toBeLessThan(iUpd)
  })

  it('weigeren: adres zonder klik-ID vóór de consent-update', async () => {
    setUrl('/?gclid=G1')
    const calls = installGtag()
    const t = await tracking(); t.initTracking()
    t.applyConsent('denied')
    const iUpd = calls.findIndex(c => c[0] === 'consent' && c[1] === 'update')
    const voor = calls.slice(0, iUpd).filter(c => c[0] === 'set' && c[1] === 'page_location').at(-1)
    expect(String(voor?.[2])).not.toContain('gclid')
  })
})

describe('formulierdoel (GA4 form_destination)', () => {
  it('zonder toestemming krijgt een formulier zonder action het adres zonder klik-ID; met toestemming niets', async () => {
    setUrl('/checkout?pakket=pro&gclid=G1')
    installGtag()
    const t = await tracking(); t.initTracking()
    const form = document.createElement('form'); const inp = document.createElement('input'); form.appendChild(inp); document.body.appendChild(form)
    inp.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(form.getAttribute('action')).toBe('http://localhost:3000/checkout?pakket=pro')
    expect(form.action).not.toContain('gclid')

    document.cookie = 'snellio_consent=granted'
    const form2 = document.createElement('form'); const inp2 = document.createElement('input'); form2.appendChild(inp2); document.body.appendChild(form2)
    inp2.dispatchEvent(new FocusEvent('focusin', { bubbles: true }))
    expect(form2.hasAttribute('action')).toBe(false)

    clearCookies()
    const form3 = document.createElement('form'); form3.setAttribute('action', '/api/eigen'); document.body.appendChild(form3)
    form3.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    expect(form3.getAttribute('action')).toBe('/api/eigen')
  })
})
