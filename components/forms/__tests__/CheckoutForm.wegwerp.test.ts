import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import React, { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'

// Aanmeldformulier (jsdom): bij een geweigerd wegwerp-e-mailadres staat de
// Nederlandse melding bij het e-mailveld (onder het veld, gekoppeld met
// aria-describedby), niet onderaan het formulier. Typen in het veld haalt de
// melding weg. (Opdracht Rudy 28-12-2026.)

vi.mock('@/lib/tracking', () => ({
  attributionForServer: () => ({ consent_ads: 'unknown', consent_analytics: 'unknown' }),
  trackTrialSignupCompleted: async () => 'unavailable',
}))

import CheckoutForm from '../CheckoutForm'

const FOUT = 'Gebruik een zakelijk of vast e-mailadres. Tijdelijke e-mailadressen kunnen we niet accepteren.'
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
// Vitest vertaalt de JSX van het component klassiek (React.createElement) en het
// component importeert React niet zelf; vitest.config.ts laten we ongemoeid.
;(globalThis as { React?: typeof React }).React = React

let host: HTMLDivElement
let root: Root

function typ(el: HTMLInputElement, waarde: string) {
  const zet = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  zet.call(el, waarde)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

async function vulInEnVerstuur(email: string) {
  await act(async () => {
    typ(host.querySelector<HTMLInputElement>('#companyName')!, 'Compro')
    typ(host.querySelector<HTMLInputElement>('#email')!, email)
    typ(host.querySelector<HTMLInputElement>('#password')!, 'wachtwoord123')
    host.querySelector<HTMLInputElement>('#voorwaardenAkkoord')!.click()
  })
  await act(async () => {
    host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
  await act(async () => { await new Promise(r => setTimeout(r, 0)) })
}

beforeEach(() => {
  host = document.createElement('div')
  document.body.appendChild(host)
  root = createRoot(host)
  act(() => root.render(React.createElement(CheckoutForm)))
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  vi.unstubAllGlobals()
})

describe('CheckoutForm — wegwerp-e-mailadres', () => {
  it('toont de Nederlandse melding bij het e-mailveld, niet onderaan', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: FOUT, code: 'wegwerp_email', veld: 'email' }), { status: 400 })))
    await vulInEnVerstuur('hager90080@nspremium.com')

    const email = host.querySelector<HTMLInputElement>('#email')!
    const fout = host.querySelector('#email-fout')
    expect(fout?.textContent).toBe(FOUT)
    expect(fout?.parentElement).toBe(email.parentElement)          // in hetzelfde blok als het e-mailveld
    expect(email.getAttribute('aria-describedby')).toBe('email-fout')
    expect(email.getAttribute('aria-invalid')).toBe('true')
    expect(document.activeElement).toBe(email)
    // Geen tweede melding onderaan het formulier.
    expect(host.querySelector('form > p.text-red-400')).toBeNull()
    expect(host.textContent?.split(FOUT).length).toBe(2)
  })

  it('typen in het e-mailveld haalt de melding weg', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: FOUT, code: 'wegwerp_email', veld: 'email' }), { status: 400 })))
    await vulInEnVerstuur('hager90080@nspremium.com')
    await act(async () => { typ(host.querySelector<HTMLInputElement>('#email')!, 'info@bedrijf.nl') })
    expect(host.querySelector('#email-fout')).toBeNull()
    expect(host.querySelector('#email')!.getAttribute('aria-invalid')).toBeNull()
  })

  it('een andere fout blijft onderaan staan (ongewijzigd)', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'Account aanmaken mislukt.' }), { status: 500 })))
    await vulInEnVerstuur('iemand@gmail.com')
    expect(host.querySelector('#email-fout')).toBeNull()
    expect(host.querySelector('form > p.text-red-400')?.textContent).toBe('Account aanmaken mislukt.')
  })
})
