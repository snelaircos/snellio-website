import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createHash } from 'node:crypto'

// Enhanced conversions (gehasht, alleen met toestemming) en de WhatsApp-knop als
// secundaire demo-conversie (lib/tracking/index.ts, ./enhanced.ts).

type W = Window & { gtag?: (...a: unknown[]) => void; dataLayer?: unknown[]; google_tag_manager?: unknown }
type Params = { event_callback?: () => void; send_to?: string; transaction_id?: string }

function installGtag() {
  const w = window as W
  const calls: unknown[][] = []
  w.dataLayer = []
  w.gtag = (...args: unknown[]) => {
    calls.push(args)
    const params = args[2] as Params | undefined
    if (args[0] === 'event' && args[1] === 'conversion' && params?.event_callback) setTimeout(params.event_callback, 0)
  }
  w.google_tag_manager = { 'GT-TEST': {} }
  return { calls, conversions: () => calls.filter(c => c[0] === 'event' && c[1] === 'conversion') }
}
async function tracking() { vi.resetModules(); return await import('@/lib/tracking') }
function clearCookies() { for (const c of document.cookie.split(';')) { const n = c.split('=')[0].trim(); if (n) document.cookie = `${n}=; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/` } }
const sha = (s: string) => createHash('sha256').update(s).digest('hex')

beforeEach(() => {
  localStorage.clear(); sessionStorage.clear(); clearCookies()
  vi.spyOn(console, 'info').mockImplementation(() => {})
  Object.defineProperty(navigator, 'sendBeacon', { value: vi.fn(() => true), configurable: true })
})
afterEach(() => { vi.restoreAllMocks() })

describe('normalisatie volgens Google', () => {
  it('spaties weg, kleine letters, punten weg vóór de @ alleen bij gmail/googlemail', async () => {
    const { normaliseerEmailVoorGoogle } = await import('@/lib/tracking/enhanced')
    expect(normaliseerEmailVoorGoogle('  Jan.De.Vries@Gmail.com ')).toBe('jandevries@gmail.com')
    expect(normaliseerEmailVoorGoogle('a.b@googlemail.com')).toBe('ab@googlemail.com')
    expect(normaliseerEmailVoorGoogle('Info.Bedrijf@Example.NL')).toBe('info.bedrijf@example.nl')
    expect(normaliseerEmailVoorGoogle('geen-adres')).toBeNull()
  })
})

describe('enhanced conversions bij de aanmelding', () => {
  it('met toestemming: alleen sha256_email_address, vóór de conversie; het leesbare adres komt nergens in gtag', async () => {
    document.cookie = 'snellio_consent=granted'
    const g = installGtag()
    const t = await tracking()
    expect(await t.trackTrialSignupCompleted({ userId: 'u-1', email: ' Jan.Test@Gmail.com' })).toBe('sent')
    const setIdx = g.calls.findIndex(c => c[0] === 'set' && c[1] === 'user_data')
    const convIdx = g.calls.findIndex(c => c[0] === 'event' && c[1] === 'conversion')
    expect(setIdx).toBeGreaterThanOrEqual(0)
    expect(setIdx).toBeLessThan(convIdx)
    expect(g.calls[setIdx][2]).toEqual({ sha256_email_address: sha('jantest@gmail.com') })
    const alles = JSON.stringify(g.calls)
    expect(alles.toLowerCase()).not.toContain('gmail.com')
    expect(alles).not.toContain('Jan.Test')
    expect(g.conversions()).toHaveLength(1)
  })

  it('zonder toestemming (denied of nog niet gekozen): geen user_data, conversie gaat wel (cookieloos)', async () => {
    for (const consent of ['denied', null]) {
      localStorage.clear(); sessionStorage.clear(); clearCookies()
      if (consent) document.cookie = `snellio_consent=${consent}`
      const g = installGtag()
      const t = await tracking()
      expect(await t.trackTrialSignupCompleted({ userId: `u-${consent}`, email: 'a@b.nl' })).toBe('sent')
      expect(g.calls.some(c => c[0] === 'set' && c[1] === 'user_data')).toBe(false)
      expect(JSON.stringify(g.calls)).not.toContain('a@b.nl')
      expect(g.conversions()).toHaveLength(1)
    }
  })
})

describe('WhatsApp-knop als demo-aanvraag', () => {
  it('telt één keer per tab-sessie, op het demo-label, zonder persoonsgegevens', async () => {
    const g = installGtag()
    const t = await tracking()
    expect(await t.trackWhatsAppDemoClick()).toBe('sent')
    expect(await t.trackWhatsAppDemoClick()).toBe('duplicate')
    expect(g.conversions()).toHaveLength(1)
    const p = g.conversions()[0][2] as Params
    expect(p.send_to).toBe('AW-TEST/DEMO-LABEL')
    expect(p.transaction_id).toMatch(/^whatsapp_/)
  })

  it('nieuwe tab-sessie telt opnieuw (andere transaction_id)', async () => {
    const g = installGtag()
    let t = await tracking()
    await t.trackWhatsAppDemoClick()
    const eerste = (g.conversions()[0][2] as Params).transaction_id
    sessionStorage.clear()
    t = await tracking()
    expect(await t.trackWhatsAppDemoClick()).toBe('sent')
    expect(g.conversions()).toHaveLength(2)
    expect((g.conversions()[1][2] as Params).transaction_id).not.toBe(eerste)
  })
})
