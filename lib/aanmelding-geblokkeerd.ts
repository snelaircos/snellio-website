// Een geweigerde aanmelding met een wegwerp-e-mailadres vastleggen
// (opdracht Rudy 28-12-2026). Nooit stil weigeren: elke weigering komt met
// e-mailadres, tijdstip en IP in het serverlog (les van de honeypot,
// 05-08-2026). Dit mag een weigering nooit laten mislukken: alles wordt
// afgevangen.

import { domeinVanEmail } from '@/lib/wegwerp-email'

export type GeblokkeerdBron = 'snellio.nl/aanmelden' | 'snellio.nl/checkout-verify'

export async function meldGeblokkeerdeAanmelding(p: { email: string; ip: string | null; bron: GeblokkeerdBron }): Promise<void> {
  try {
    console.warn('[aanmelden] geweigerd: wegwerp-e-mailadres', JSON.stringify({
      at: new Date().toISOString(), email: p.email, domein: domeinVanEmail(p.email), ip: p.ip, bron: p.bron,
    }))
  } catch { /* loggen mag een weigering nooit breken */ }
}
