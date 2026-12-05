import { describe, expect, it } from 'vitest'
import { leestijd, woordenAantal } from '../posts'

describe('woordenAantal', () => {
  it('telt linktekst, niet de URL', () => {
    expect(woordenAantal('Lees [BRL 100 software](/brl-100-software) hier')).toBe(5)
  })
  it('telt afbeeldingsregels en losse opmaaktekens niet mee', () => {
    const tekst = `
      ## Kop met drie
      ![Alt tekst die niet telt](/plaatje.png)
      - **Vet** woord
    `
    expect(woordenAantal(tekst)).toBe(5)
  })
})

describe('leestijd', () => {
  it('rekent met 220 woorden per minuut, afgerond', () => {
    expect(leestijd({ content: Array(660).fill('woord').join(' ') })).toBe('3 min')
    expect(leestijd({ content: Array(770).fill('woord').join(' ') })).toBe('4 min')
  })
  it('geeft minimaal 1 minuut', () => {
    expect(leestijd({ content: 'kort' })).toBe('1 min')
  })
})
