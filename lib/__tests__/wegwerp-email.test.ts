// @vitest-environment node
import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { isWegwerpEmail, isWegwerpDomein, domeinVanEmail, EIGEN_WEGWERPDOMEINEN, WEGWERP_FOUT, WEGWERP_CODE } from '../wegwerp-email'

// Wegwerp-e-mailadressen (opdracht Rudy 28-12-2026, aanleiding Compro):
// de lijst zelf, zonder route of database.

// Gewone gratis adressen moeten blijven werken: veel installateurs gebruiken
// die. Eerst de lijst uit snellio-app lib/platform/tenant-signaal.ts
// (GRATIS_DOMEINEN), daarna andere Nederlandse en Belgische providers.
const GRATIS = [
  'gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.nl', 'outlook.com',
  'outlook.nl', 'live.nl', 'live.com', 'msn.com', 'yahoo.com', 'yahoo.nl',
  'icloud.com', 'me.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.net',
  'mail.com', 'zohomail.com', 'ziggo.nl', 'kpnmail.nl', 'home.nl', 'casema.nl',
  'planet.nl', 'kpnplanet.nl', 'xs4all.nl', 'hetnet.nl', 'chello.nl', 'upcmail.nl',
  'telfort.nl', 'tele2.nl', 'online.nl', 'zeelandnet.nl', 'solcon.nl', 'caiway.nl',
  'hotmail.be', 'outlook.be', 'live.be', 'telenet.be', 'skynet.be', 'proximus.be',
  'mac.com', 'aol.com', 'web.de', 't-online.de', 'pm.me', 'tutanota.com', 'fastmail.com',
]
// Zakelijke domeinen en de domeinen die bestaande tests, e2e en de rooktest gebruiken.
const ZAKELIJK = ['snelaircos.nl', 'snellio.nl', 'installatiebedrijf-jansen.nl', 'van-dienst.nl', 'example.nl', 'example.com', 'test.local']

describe('wegwerp-e-mailadressen', () => {
  it('weigert het adres van Compro', () => {
    expect(isWegwerpEmail('hager90080@nspremium.com')).toBe(true)
  })
  it('weigert subdomeinen', () => {
    expect(isWegwerpEmail('iets@sub.nspremium.com')).toBe(true)
    expect(isWegwerpEmail('iets@a.b.nspremium.com')).toBe(true)
  })
  it('is hoofdletterongevoelig en negeert spaties en een punt aan het eind', () => {
    expect(isWegwerpEmail('NAAM@NSPREMIUM.COM')).toBe(true)
    expect(isWegwerpEmail('  Naam@NSPremium.Com  ')).toBe(true)
    expect(isWegwerpEmail('x@nspremium.com.')).toBe(true)
    expect(isWegwerpEmail('x@nspremium.com..')).toBe(true)
  })
  it('weigert bekende tijdelijke diensten uit de open lijst', () => {
    for (const d of ['temp-mail.org', '10minutemail.com', 'guerrillamail.com', 'sharklasers.com', 'mailinator.com', 'yopmail.com', 'maildrop.cc', 'trashmail.com']) {
      expect(isWegwerpEmail(`iemand@${d}`), d).toBe(true)
    }
  })
  it('laat gewone gratis adressen door', () => {
    for (const d of GRATIS) expect(isWegwerpEmail(`iemand@${d}`), d).toBe(false)
    expect(isWegwerpEmail('IEMAND@GMAIL.COM')).toBe(false)
  })
  it('laat zakelijke domeinen en testdomeinen door', () => {
    for (const d of ZAKELIJK) expect(isWegwerpEmail(`info@${d}`), d).toBe(false)
  })
  it('geeft false bij een leeg of vreemd adres (de route keurt dat zelf al af)', () => {
    for (const e of ['', null, undefined, 'geen-apenstaartje', 'x@com', 'x@nspremium', '@', 'x@.']) {
      expect(isWegwerpEmail(e as string), String(e)).toBe(false)
    }
    expect(isWegwerpDomein('com')).toBe(false)
  })
  it('haalt het domein na de @ op, genormaliseerd', () => {
    expect(domeinVanEmail(' Naam@Sub.NSPremium.com. ')).toBe('sub.nspremium.com')
    expect(domeinVanEmail('geen-apenstaartje')).toBe('onbekend')
  })
  it('eigen lijst bevat nspremium.com; vaste melding en code', () => {
    expect(EIGEN_WEGWERPDOMEINEN).toContain('nspremium.com')
    expect(EIGEN_WEGWERPDOMEINEN).toContain('tempmail.com')
    expect(EIGEN_WEGWERPDOMEINEN).toContain('temp-mail.io')
    expect(isWegwerpEmail('iemand@tempmail.com')).toBe(true)
    expect(isWegwerpEmail('iemand@temp-mail.io')).toBe(true)
    expect(WEGWERP_FOUT).toBe('Gebruik een zakelijk of vast e-mailadres. Tijdelijke e-mailadressen kunnen we niet accepteren.')
    expect(WEGWERP_CODE).toBe('wegwerp_email')
  })
  it('de tweeling in snellio-app is letterlijk gelijk (als die naast deze repo staat)', () => {
    const kandidaten = [process.env.WEGWERP_TWEELING, path.resolve(__dirname, '../../../../snellio-app/lib/wegwerp-email.ts')].filter(Boolean) as string[]
    const pad = kandidaten.find(p => existsSync(p))
    if (!pad) return // niet naast elkaar uitgecheckt (bv. op de server): niets te vergelijken
    expect(readFileSync(pad, 'utf8')).toBe(readFileSync(path.resolve(__dirname, '../wegwerp-email.ts'), 'utf8'))
  })
})
