// Paginaadres voor Google (page_location → dl in GA4-hits, url in Ads-pings).
//
// Zonder toestemming voor marketingcookies gaan de klik-ID's (gclid, gbraid,
// wbraid) NIET mee in het paginaadres (besluit Rudy 15-12-2026). Google Ads
// redigeert ze zelf al (ads_data_redaction), GA4 niet: die stuurde in
// cookieloze pings het volledige adres mee, inclusief een gclid uit de URL.
// Met toestemming blijft het adres volledig, zodat Google de klik kan koppelen.
//
// De klik-ID's in de adresbalk zelf blijven staan: onze eigen attributie
// (attribution.ts) leest ze daar, en geeft de bezoeker later op dezelfde pagina
// toestemming, dan moet Google ze ook nog kunnen lezen (_gcl_aw).

export const KLIK_PARAMS = ['gclid', 'gbraid', 'wbraid'] as const

/** Hetzelfde adres zonder gclid/gbraid/wbraid in de query. */
export function zonderKlikIds(href: string): string {
  try {
    const u = new URL(href)
    let weg = false
    for (const k of KLIK_PARAMS) if (u.searchParams.has(k)) { u.searchParams.delete(k); weg = true }
    return weg ? u.toString() : href
  } catch {
    return href
  }
}

/** Het adres dat Google mag zien: volledig met toestemming, anders zonder klik-ID's. */
export function paginaLocatie(granted: boolean): string {
  if (typeof window === 'undefined') return ''
  return granted ? window.location.href : zonderKlikIds(window.location.href)
}

/**
 * Zet page_location voor alle volgende hits. Aanroepen bij elke routewissel en
 * vóór elke consent-update (Google leest het adres bij de update).
 */
export function zetPaginaLocatie(granted: boolean): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return
  window.gtag('set', 'page_location', paginaLocatie(granted))
}

/**
 * GA4 (verbeterde meting, formulierinteracties) stuurt bij form_start/form_submit
 * het doel van het formulier mee (form_destination = form.action). Zonder
 * action-attribuut is dat het huidige adres, dus met een gclid uit de URL.
 * Daarom: zonder toestemming krijgt een formulier zonder eigen action vóór GA4
 * het adres zonder klik-ID's als action. Luistert in de capture-fase op window,
 * dus vóór de listeners van gtag.js op document. Onze formulieren versturen via
 * JavaScript (preventDefault); de action verandert daar niets aan.
 */
let formulierWachtActief = false
export function bewaakFormulierDoelen(granted: () => boolean): void {
  if (typeof window === 'undefined' || formulierWachtActief) return
  formulierWachtActief = true
  const zet = (e: Event) => {
    if (granted()) return
    const t = e.target as Element | null
    const form = t && typeof (t as Element).closest === 'function' ? (t.tagName === 'FORM' ? t as HTMLFormElement : t.closest('form')) : null
    if (!form) return
    const eigen = form.getAttribute('action')
    if (eigen && !KLIK_PARAMS.some(k => eigen.includes(`${k}=`))) return
    form.setAttribute('action', zonderKlikIds(eigen ? new URL(eigen, window.location.href).toString() : window.location.href))
  }
  for (const ev of ['focusin', 'input', 'change', 'submit']) window.addEventListener(ev, zet, true)
}
