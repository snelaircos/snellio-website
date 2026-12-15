// Server-side verwerking van de herkomst die het aanmeldformulier meestuurt
// (lib/tracking/attribution.ts, attributionForServer). Los van de route,
// omdat een Next-routebestand alleen HTTP-handlers mag exporteren en omdat de
// logica testbaar moet zijn zonder Supabase.
//
// Sinds 15-12-2026 gaan de klik-ID's NIET meer in user_metadata: die metadata
// zit in het sessietoken van de tenant en hij kan hem zelf wijzigen. Ze gaan
// naar de tabel aanmelding_klik_id (app-repo, migratie 20261094; alleen de
// service role kan erbij), zie splitsKlikId en de route /api/aanmelden.
//
// Verwerkt (verwerkAttributie):
//  - consent_ads / consent_analytics: 'granted' | 'denied' | 'unknown'
//    ('unknown' = nog niet gekozen; nooit tot een boolean geplet);
//  - verkeerscontext: first_landing_page, first_referrer, captured_at;
//  - marketingattributie: utm's, landing_page, referrer, attribution_captured_at;
//  - click-id's (gclid/gbraid/wbraid) UITSLUITEND bij consent_ads 'granted',
//    ook als een oude of gemanipuleerde client ze zonder consent meestuurt.

export type ConsentStatus = 'granted' | 'denied' | 'unknown'
export const CLICK_KEYS = ['gclid', 'gbraid', 'wbraid'] as const
const CONTEXT_KEYS = [
  'first_landing_page', 'first_referrer', 'captured_at',
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'landing_page', 'referrer', 'attribution_captured_at',
] as const
const MAX_LEN = 200
// Klik-ID's niet inkorten (een afgeknipte gclid is waardeloos); langer dan de
// kolomgrens van aanmelding_klik_id (512) = weglaten.
const MAX_KLIK_LEN = 512

function consentVan(v: unknown): ConsentStatus {
  if (v === true)  return 'granted'   // oudere client (boolean)
  if (v === false) return 'denied'
  return v === 'granted' || v === 'denied' ? v : 'unknown'
}

/** Whitelist en begrenzing van de client-payload; click-id's alleen bij consent. */
export function verwerkAttributie(raw: unknown): Record<string, string> & { consent_ads: ConsentStatus; consent_analytics: ConsentStatus } {
  const src = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
  const consentAds = consentVan(src.consent_ads)
  const out: Record<string, string> & { consent_ads: ConsentStatus; consent_analytics: ConsentStatus } = {
    consent_ads:       consentAds,
    consent_analytics: 'consent_analytics' in src ? consentVan(src.consent_analytics) : consentAds,
  }
  for (const k of CONTEXT_KEYS) { const v = src[k]; if (typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, MAX_LEN) }
  if (consentAds === 'granted') for (const k of CLICK_KEYS) { const v = src[k]; if (typeof v === 'string' && v.trim() && v.trim().length <= MAX_KLIK_LEN) out[k] = v.trim() }
  return out
}

/** Klik-ID-rij voor de tabel aanmelding_klik_id (zonder user_id en aanmeld_op). */
export interface KlikIdRij {
  gclid?:  string
  gbraid?: string
  wbraid?: string
  /** Moment waarop de site de klik-ID uit de URL las (browser), of null. */
  klik_op: string | null
}

function geldigeDatum(v: unknown): string | null {
  if (typeof v !== 'string' || !v.trim()) return null
  const t = Date.parse(v)
  if (Number.isNaN(t)) return null
  // Niet in de toekomst en niet ouder dan een jaar: anders is het geen bruikbaar klikmoment.
  if (t > Date.now() + 5 * 60_000 || t < Date.now() - 366 * 86_400_000) return null
  return new Date(t).toISOString()
}

/**
 * Splitst de verwerkte herkomst: de klik-ID's apart (eigen tabel, onzichtbaar
 * voor de tenant), de rest blijft bij het account. Zonder klik-ID (of zonder
 * toestemming, dan heeft verwerkAttributie ze al weggelaten) is klikId null.
 */
export function splitsKlikId<T extends Record<string, string>>(attributie: T): { metadata: T; klikId: KlikIdRij | null } {
  const metadata = { ...attributie }
  const klik: KlikIdRij = { klik_op: null }
  let gevonden = false
  for (const k of CLICK_KEYS) {
    if (k in metadata) {
      const v = metadata[k]
      delete (metadata as Record<string, string>)[k]
      if (typeof v === 'string' && v) { klik[k] = v; gevonden = true }
    }
  }
  if (!gevonden || attributie.consent_ads !== 'granted') return { metadata, klikId: null }
  klik.klik_op = geldigeDatum(attributie.attribution_captured_at)
  return { metadata, klikId: klik }
}
