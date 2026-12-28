// Wegwerp-e-mailadressen via de echte route (opdracht Rudy 28-12-2026).
//
// Draait tegen een LOKAAL gestarte site (standaard http://localhost:3108) die
// met de productiedatabase praat. Daarom stuurt dit script UITSLUITEND
// wegwerpadressen in: een gewoon adres zou een echte tenant aanmaken (dat
// geval zit in de vitest-tests met een nagebootste database).
//
//   SITE_URL=http://localhost:3108 \
//   NEXT_PUBLIC_SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… node scripts/test-wegwerp-http.mjs
//
// Controleert per adres: 400 met de Nederlandse melding en veld 'email';
// geen auth-gebruiker en geen tenant met dat adres erbij. Staat de tabel
// aanmelding_geblokkeerd er (migratie 20261228000100), dan ook: de weigering
// is vastgelegd met IP en bron; die eigen rijen worden daarna verwijderd.

import { createClient } from '@supabase/supabase-js'

const SITE = process.env.SITE_URL || 'http://localhost:3108'
const FOUT = 'Gebruik een zakelijk of vast e-mailadres. Tijdelijke e-mailadressen kunnen we niet accepteren.'
const RUN = Date.now().toString(36)
const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })

let goed = 0, fout = 0
const ok = (naam, v, extra) => { if (v) { goed++; console.log(`  OK   ${naam}`) } else { fout++; console.log(`  FOUT ${naam}${extra !== undefined ? ` | ${JSON.stringify(extra)}` : ''}`) } }

async function authGebruikers(email) {
  const lijst = []
  for (let page = 1; page < 20; page++) {
    const { data, error } = await supa.auth.admin.listUsers({ page, perPage: 1000 })
    if (error) throw new Error(`listUsers: ${error.message}`)
    lijst.push(...data.users.filter(u => u.email?.toLowerCase() === email.toLowerCase()))
    if (data.users.length < 1000) break
  }
  return lijst.length
}
async function tenants(email) {
  const { count } = await supa.from('bedrijfsgegevens').select('id', { count: 'exact', head: true }).ilike('emailadres', email)
  return count ?? 0
}

// Geen HEAD-verzoek: dat geeft bij een ontbrekende tabel geen fout terug.
const { error: geenTabel } = await supa.from('aanmelding_geblokkeerd').select('id').limit(1)
const metTabel = !geenTabel
console.log(`Site: ${SITE} · tabel aanmelding_geblokkeerd: ${metTabel ? 'ja' : 'nee (alleen serverlog)'}`)

// Het adres van Compro bestaat al (1 gebruiker, 1 tenant); er mag er geen bij komen.
const adressen = ['hager90080@nspremium.com', `ww-${RUN}@sub.nspremium.com`, `WW-${RUN.toUpperCase()}@NSPREMIUM.COM`]
const voor = {}
for (const e of adressen) voor[e] = { auth: await authGebruikers(e), tenants: await tenants(e) }

for (const [i, email] of adressen.entries()) {
  const r = await fetch(`${SITE}/api/aanmelden`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `198.51.100.${210 + i}` },
    body: JSON.stringify({ company_name: `Wegwerptest ${RUN}`, email, land: 'NL', password: 'wachtwoord123', voorwaarden_akkoord: true, voorwaarden_versie: '2.1' }),
  })
  const j = await r.json().catch(() => ({}))
  ok(`${email}: 400 met de melding bij veld email`, r.status === 400 && j.error === FOUT && j.code === 'wegwerp_email' && j.veld === 'email', { status: r.status, j })
  const na = { auth: await authGebruikers(email), tenants: await tenants(email) }
  ok(`${email}: geen gebruiker en geen tenant erbij`, na.auth === voor[email].auth && na.tenants === voor[email].tenants, { voor: voor[email], na })
}

if (metTabel) {
  const { data } = await supa.from('aanmelding_geblokkeerd').select('id, email, ip, bron')
    .in('ip', ['198.51.100.210', '198.51.100.211', '198.51.100.212']).eq('bron', 'snellio.nl/aanmelden')
  const rijen = data ?? []
  ok('drie weigeringen vastgelegd met IP en bron', rijen.length === 3 && rijen.every(x => adressen.map(a => a.toLowerCase()).includes(x.email)), rijen)
  if (rijen.length) await supa.from('aanmelding_geblokkeerd').delete().in('id', rijen.map(x => x.id))
  const { count } = await supa.from('aanmelding_geblokkeerd').select('id', { count: 'exact', head: true }).in('ip', ['198.51.100.210', '198.51.100.211', '198.51.100.212'])
  ok('eigen testrijen weer verwijderd', count === 0, count)
}

console.log(`\n${fout === 0 ? 'ALLES GROEN' : `${fout} FOUT(EN)`} — ${goed} OK`)
process.exit(fout === 0 ? 0 : 1)
