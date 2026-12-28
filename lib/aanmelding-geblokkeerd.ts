// Een geweigerde aanmelding met een wegwerp-e-mailadres vastleggen
// (opdracht Rudy 28-12-2026). Nooit stil weigeren: elke weigering komt met
// e-mailadres, tijdstip en IP in het serverlog (les van de honeypot,
// 05-08-2026) én in de tabel aanmelding_geblokkeerd (migratie 20261228000100
// in snellio-app), waar het beheerscherm Tenants de teller "laatste 30 dagen"
// uit haalt. Geen mail per poging.
// Dit mag een weigering nooit laten mislukken of ophouden: alles wordt
// afgevangen en de database krijgt hooguit 3 seconden. Zonder de tabel (vóór
// de migratie) blijft alleen de regel in het serverlog over.
// Zelfde opzet als snellio-app lib/aanmelding-geblokkeerd.ts.

import { createClient } from '@supabase/supabase-js'
import { domeinVanEmail } from '@/lib/wegwerp-email'

export type GeblokkeerdBron = 'snellio.nl/aanmelden' | 'snellio.nl/checkout-verify'

const WACHT_MS = 3000

export async function meldGeblokkeerdeAanmelding(p: { email: string; ip: string | null; bron: GeblokkeerdBron }): Promise<void> {
  const rij = {
    email: p.email.slice(0, 320), domein: domeinVanEmail(p.email).slice(0, 255),
    ip: p.ip ? p.ip.slice(0, 100) : null, reden: 'wegwerp_email', bron: p.bron,
  }
  try {
    console.warn('[aanmelden] geweigerd: wegwerp-e-mailadres', JSON.stringify({ at: new Date().toISOString(), ...rij }))
  } catch { /* loggen mag een weigering nooit breken */ }

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (!url || !key) return
    const supa = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
    const uitkomst = await Promise.race([
      supa.from('aanmelding_geblokkeerd').insert(rij).then(({ error }) => error?.message ?? null),
      new Promise<string>(r => setTimeout(() => r(`geen antwoord binnen ${WACHT_MS} ms`), WACHT_MS)),
    ])
    if (uitkomst) console.warn('[aanmelden] geweigerde aanmelding niet in aanmelding_geblokkeerd gezet:', uitkomst)
  } catch (e) {
    console.warn('[aanmelden] geweigerde aanmelding niet in aanmelding_geblokkeerd gezet:', e instanceof Error ? e.message : e)
  }
}
