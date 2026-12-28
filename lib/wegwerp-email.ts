// ─── Wegwerp-e-mailadressen weigeren bij aanmelden ──────────────────────────
// Opdracht Rudy 28-12-2026. Aanleiding: tenant "Compro" meldde zich op
// 26-12-2026 aan met hager90080@nspremium.com, een domein van temp-mail.org.
//
// TWEELING: dit bestand staat letterlijk gelijk in snellio-website én in
// snellio-app, allebei als lib/wegwerp-email.ts. Pas je hier iets aan (ook
// EIGEN_WEGWERPDOMEINEN), doe het dan in beide repo's; de tests vergelijken
// de twee als ze naast elkaar staan.
//
// Bron van de lijst: het npm-pakket disposable-email-domains-js (exact
// vastgezet in package.json). Dat levert de lijst van
// github.com/disposable-email-domains/disposable-email-domains mee als
// bestand: er gaat bij een aanmelding geen netwerkverzoek uit. Bijwerken =
// versie ophogen + deploy. Nieuwe tijdelijke domeinen verschijnen soms pas
// later in die lijst; zet ze dan in EIGEN_WEGWERPDOMEINEN.
//
// Alleen aan de serverkant gebruiken: de lijst is ±250 kB en hoort niet in
// een browserbundel (dus nooit importeren in een 'use client'-component).

import { isDisposableEmailDomain } from 'disposable-email-domains-js'
import { emailDomein } from '@/lib/rate-limit'

/** Extra domeinen die Snellio zelf blokkeert, bovenop de open lijst.
 *  Alleen het domein, zonder @; subdomeinen tellen vanzelf mee. */
export const EIGEN_WEGWERPDOMEINEN: readonly string[] = [
  'nspremium.com', // temp-mail.org — tenant Compro, 26-12-2026
  'tempmail.com',  // niet in de open lijst (2.11.0) — Rudy 28-12-2026
  'temp-mail.io',  // niet in de open lijst (2.11.0) — Rudy 28-12-2026
]

/** De melding voor de aanmelder (bij het e-mailveld). */
export const WEGWERP_FOUT = 'Gebruik een zakelijk of vast e-mailadres. Tijdelijke e-mailadressen kunnen we niet accepteren.'
/** `code` in het JSON-antwoord, zodat het formulier de fout bij het e-mailveld zet. */
export const WEGWERP_CODE = 'wegwerp_email'

const eigen = new Set(EIGEN_WEGWERPDOMEINEN.map(d => normaliseerDomein(d)))

/** Kleine letters, zonder spaties en zonder punten aan het eind
 *  ("nspremium.com." is hetzelfde domein als "nspremium.com"). */
export function normaliseerDomein(domein: string | null | undefined): string {
  return (domein ?? '').trim().toLowerCase().replace(/\.+$/, '')
}

/** Staat het domein, of een domein erboven (x.nspremium.com → nspremium.com),
 *  in de eigen lijst? Los van de open lijst, zodat de eigen lijst apart te
 *  testen is (nspremium.com staat ook in de open lijst). `lijst` alleen voor tests. */
export function opEigenLijst(domein: string | null | undefined, lijst: readonly string[] = EIGEN_WEGWERPDOMEINEN): boolean {
  const d = normaliseerDomein(domein)
  if (!d || !d.includes('.')) return false
  const set = lijst === EIGEN_WEGWERPDOMEINEN ? eigen : new Set(lijst.map(x => normaliseerDomein(x)))
  const delen = d.split('.')
  for (let i = 0; i < delen.length - 1; i++) {
    if (set.has(delen.slice(i).join('.'))) return true
  }
  return false
}

/** Is dit domein, of een domein erboven, een wegwerpdomein (open lijst of
 *  eigen lijst)? Het topdomein alleen (com, nl) telt nooit. */
export function isWegwerpDomein(domein: string | null | undefined): boolean {
  const d = normaliseerDomein(domein)
  if (!d || !d.includes('.')) return false
  return isDisposableEmailDomain(d) || opEigenLijst(d)
}

/** Het domein na de @ (via emailDomein uit lib/rate-limit), genormaliseerd. */
export function domeinVanEmail(email: string | null | undefined): string {
  return normaliseerDomein(emailDomein(email))
}

/** Zit het e-mailadres op een wegwerpdomein? Hoofdletterongevoelig, ook subdomeinen. */
export function isWegwerpEmail(email: string | null | undefined): boolean {
  const d = domeinVanEmail(email)
  return d !== 'onbekend' && isWegwerpDomein(d)
}
