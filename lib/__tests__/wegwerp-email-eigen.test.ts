// @vitest-environment node
import { describe, it, expect, vi } from 'vitest'

// De eigen lijst (EIGEN_WEGWERPDOMEINEN) moet ook werken als de open lijst een
// domein níet kent. nspremium.com staat toevallig in beide; daarom zetten we
// het pakket hier uit, zodat alleen de eigen lijst kan weigeren.
vi.mock('disposable-email-domains-js', () => ({ isDisposableEmailDomain: () => false }))

import { isWegwerpEmail, opEigenLijst, EIGEN_WEGWERPDOMEINEN } from '../wegwerp-email'

describe('eigen lijst met wegwerpdomeinen (open lijst uitgezet)', () => {
  it('de open lijst staat echt uit in deze test', () => {
    expect(isWegwerpEmail('iemand@temp-mail.org')).toBe(false)
  })
  it('weigert nspremium.com via de eigen lijst: exact, subdomein, hoofdletters, punt aan het eind', () => {
    expect(isWegwerpEmail('hager90080@nspremium.com')).toBe(true)
    expect(isWegwerpEmail('iets@sub.nspremium.com')).toBe(true)
    expect(isWegwerpEmail('NAAM@NSPREMIUM.COM')).toBe(true)
    expect(isWegwerpEmail('x@nspremium.com.')).toBe(true)
  })
  it('alleen op een labelgrens: lijkende domeinen niet', () => {
    expect(isWegwerpEmail('a@notnspremium.com')).toBe(false)
    expect(isWegwerpEmail('a@nspremium.co')).toBe(false)
    expect(isWegwerpEmail('a@nspremium.com.nl')).toBe(false)
    expect(isWegwerpEmail('a@gmail.com')).toBe(false)
  })
  it('een domein dat later in de eigen lijst komt, werkt ook voor subdomeinen', () => {
    const lijst = [...EIGEN_WEGWERPDOMEINEN, 'Voorbeeld-Wegwerp.nl']
    expect(opEigenLijst('voorbeeld-wegwerp.nl', lijst)).toBe(true)
    expect(opEigenLijst('x.y.VOORBEELD-WEGWERP.NL.', lijst)).toBe(true)
    expect(opEigenLijst('voorbeeld-wegwerp.nl')).toBe(false)   // niet in de echte eigen lijst
    expect(opEigenLijst('nl', lijst)).toBe(false)
  })
})
