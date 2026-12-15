// Enhanced conversions: het e-mailadres gaat alleen gehasht (SHA-256, hex) naar
// Google, nooit leesbaar, en alleen na toestemming voor marketingcookies.
//
// Normalisatie volgens Google (support.google.com/google-ads/answer/13262500 en
// developers.google.com/analytics/devguides/collection/ga4/uid-data):
//  - spaties weg (begin, eind en ertussen), kleine letters;
//  - bij gmail.com en googlemail.com alle punten vóór de @ weg;
//  - SHA-256, als hex-string.
// We geven het resultaat aan gtag als user_data.sha256_email_address. Zo staat
// het leesbare adres nooit in de dataLayer of in een request naar Google.

export function normaliseerEmailVoorGoogle(email: string): string | null {
  const e = email.replace(/\s+/g, '').toLowerCase()
  const at = e.lastIndexOf('@')
  if (at < 1 || at === e.length - 1) return null
  let lokaal = e.slice(0, at)
  const domein = e.slice(at + 1)
  if (domein === 'gmail.com' || domein === 'googlemail.com') lokaal = lokaal.replace(/\./g, '')
  return `${lokaal}@${domein}`
}

/** SHA-256 (hex) van het genormaliseerde adres; null als hashen niet kan (dan niets meesturen). */
export async function sha256EmailVoorGoogle(email: string): Promise<string | null> {
  const norm = normaliseerEmailVoorGoogle(email)
  const subtle = typeof globalThis.crypto !== 'undefined' ? globalThis.crypto.subtle : undefined
  if (!norm || !subtle) return null
  try {
    const buf = await subtle.digest('SHA-256', new TextEncoder().encode(norm))
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('')
  } catch {
    return null
  }
}
