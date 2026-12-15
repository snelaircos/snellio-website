// POST /api/aanmelden — nieuwe aanmeldroute zónder betaalgegevens (stap 12).
// Minimaal: bedrijfsnaam, e-mail, land, wachtwoord. GEEN pakketkeuze.
// Maakt direct de tenant aan in Supabase (zelfde project als de app):
// auth-user, bedrijfsgegevens (14 dagen trial, GEEN Mollie-customer/mandaat,
// betaalwijze/periode nog leeg) en de hoofdaccount-monteur. De keuze voor
// maand/jaar × iDEAL/incasso maakt de tenant later in de app (keuzescherm,
// dag 7 van de proefperiode). Signaal- en welkomstmail verstuurt de app-cron.
// Het wachtwoord wordt nergens opgeslagen (pending_signups krijgt '').

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { rateLimit, clientIp, emailDomein } from '@/lib/rate-limit'
import { VOORWAARDEN } from '@/lib/constants'
import { verwerkAttributie, splitsKlikId, CLICK_KEYS } from '@/lib/tracking/server-attribution'

const LANDEN = ['NL', 'BE', 'overig']
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(req: NextRequest) {
  let body: { company_name?: string; email?: string; password?: string; land?: string; hp_veld?: string; voorwaarden_akkoord?: boolean; voorwaarden_versie?: string; attributie?: Record<string, unknown> } = {}
  try { body = await req.json() } catch { return NextResponse.json({ error: 'Ongeldige aanvraag' }, { status: 400 }) }

  // Honeypot (nooit name="website" — zie eerdere autofill-les)
  if (body.hp_veld) return NextResponse.json({ ok: true })

  // Rate limiting (blok B10): per IP 5 per 10 minuten en 20 per dag, per
  // e-maildomein 10 per dag. Publiek endpoint dat tenants aanmaakt.
  const ip = clientIp(req.headers)
  const dom = emailDomein(body.email)
  for (const [sleutel, max, venster] of [[`aanmelden:ip10m:${ip}`, 5, 10 * 60_000], [`aanmelden:ipdag:${ip}`, 20, 86_400_000], [`aanmelden:dom:${dom}`, 10, 86_400_000]] as Array<[string, number, number]>) {
    const r = rateLimit(sleutel, max, venster)
    if (!r.ok) return NextResponse.json({ error: 'Te veel aanmeldpogingen. Probeer het later opnieuw of mail info@snellio.nl.' }, { status: 429, headers: { 'Retry-After': String(r.over ?? 60) } })
  }

  const bedrijfsnaam = (body.company_name ?? '').trim()
  const email = (body.email ?? '').trim().toLowerCase()
  const password = body.password ?? ''
  const land = LANDEN.includes(body.land ?? '') ? body.land! : 'NL'
  // GEEN pakket meer vanaf deze site (besluit Rudy 10-09-2026).
  //
  // Wie zich aanmeldt kiest niets: veertien dagen gratis alles. Het pakket
  // kiest hij later zelf in de app. De kolom bedrijfsgegevens.pakket laten we
  // leeg, zodat de databasedefault geldt; die waarde is puur intern en stuurt
  // tijdens de proefperiode niets aan:
  //   - de app toont "Gratis proefperiode", nooit een pakketnaam, zolang
  //     keuze_gemaakt_op leeg is;
  //   - tijdens abonnement_status 'trial' gelden geen installatie- of
  //     monteurlimieten (UI en databasetriggers);
  //   - er wordt niets gefactureerd en er loopt geen Mollie-subscription.
  // Voorheen stond hier 'pro' om de caps te omzeilen; dat is niet meer nodig
  // en gaf de klant ten onrechte het idee dat hij Pro had gekozen.
  if (!bedrijfsnaam) return NextResponse.json({ error: 'Bedrijfsnaam is verplicht' }, { status: 400 })
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Geldig e-mailadres is verplicht' }, { status: 400 })
  if (password.length < 8) return NextResponse.json({ error: 'Wachtwoord moet minimaal 8 tekens zijn' }, { status: 400 })
  // Acceptatie voorwaarden (art. 3.2) is verplicht bij registratie.
  if (body.voorwaarden_akkoord !== true)
    return NextResponse.json({ error: 'Je moet akkoord gaan met de algemene voorwaarden om een account aan te maken.' }, { status: 400 })

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!supabaseUrl || !serviceKey) return NextResponse.json({ error: 'Server configuratie fout' }, { status: 500 })
  const supabase = createClient(supabaseUrl, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } })

  // Bestaat het e-mailadres al?
  try {
    const { data } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 })
    if (data?.users.some(u => u.email?.toLowerCase() === email)) {
      return NextResponse.json({ error: 'Dit e-mailadres is al geregistreerd. Log in met je bestaande account.', code: 'email_exists' }, { status: 409 })
    }
  } catch (e) { console.warn('[aanmelden] listUsers faalde:', e) }

  // 1. Auth-user
  // Acceptatie-log (art. 3.2): INTERIM in user_metadata. De definitieve log
  // hoort in de Supabase-tabel 'voorwaarden_akkoord' — die tabel wordt door de
  // app-repo (snellio-app) gedefinieerd en aangemaakt; zodra de kolomdefinitie
  // er is, hier een insert toevoegen. Bewust GEEN eigen tabel aanmaken vanuit
  // deze repo (afspraak 05-09-2026, voorkomt twee structuren).
  const akkoordLog = { versie: VOORWAARDEN.versie, tijdstip: new Date().toISOString(), ip }
  // Herkomst uit de first-party opslag van de site, bij het account bewaard
  // zodat de app een latere aankoop aan de bron kan koppelen. Twee lagen:
  //  - verkeerscontext (first_landing_page, first_referrer, captured_at) en
  //    de consentstatus: altijd, ook bij direct of organisch verkeer;
  //  - marketingattributie (utm's, landing van de klik) als die er is;
  //  - click-id's (gclid/gbraid/wbraid) uitsluitend bij consent_ads granted,
  //    ook server-side afgedwongen, zodat een oude of gemanipuleerde client
  //    ze niet zonder consent kan laten opslaan. Die gaan NIET in de metadata
  //    (zichtbaar en wijzigbaar voor de tenant) maar in aanmelding_klik_id,
  //    zie stap 2b.
  // consent_ads is 'granted' | 'denied' | 'unknown' (nooit gekozen); een
  // oudere client stuurt nog een boolean, die wordt vertaald.
  const attributie = verwerkAttributie(body.attributie)
  const { metadata: attributieMeta, klikId } = splitsKlikId(attributie)
  const userMetadata = { company_name: bedrijfsnaam, bron: 'snellio.nl', voorwaarden_akkoord: akkoordLog, attributie: attributieMeta }
  const { data: created, error: authErr } = await supabase.auth.admin.createUser({
    email, password, email_confirm: true, user_metadata: userMetadata,
  })
  if (authErr || !created.user) {
    if (authErr?.message?.toLowerCase().includes('already')) return NextResponse.json({ error: 'Dit e-mailadres is al geregistreerd. Log in met je bestaande account.', code: 'email_exists' }, { status: 409 })
    console.error('[aanmelden] createUser:', authErr)
    return NextResponse.json({ error: 'Account aanmaken mislukt. Probeer het opnieuw of mail info@snellio.nl.' }, { status: 500 })
  }
  const userId = created.user.id
  const nu = new Date()
  const trialEind = new Date(nu.getTime() + 14 * 86_400_000)

  // 2. Tenant — geen betaalgegevens, geen mandaat, keuze volgt in de app.
  const { error: bgErr } = await supabase.from('bedrijfsgegevens').insert({
    user_id: userId, bedrijfsnaam, emailadres: email, land, pakket_addons: [],
    trial_start: nu.toISOString(), trial_eind: trialEind.toISOString(), abonnement_status: 'trial', vertical: 'hvac',
    mollie_customer_id: null, mollie_mandate_id: null, mollie_subscription_id: null, betaalwijze: null, periode: null,
  })
  if (bgErr) {
    console.error('[aanmelden] bedrijfsgegevens insert:', bgErr)
    await supabase.auth.admin.deleteUser(userId).catch(() => {})
    return NextResponse.json({ error: 'Account aanmaken mislukt. Probeer het opnieuw of mail info@snellio.nl.' }, { status: 500 })
  }

  // 2b. Klik-ID (alleen met toestemming) in de eigen tabel, met de aanmelddatum.
  // Nooit fataal: de tenant bestaat al. Lukt het niet (bv. migratie 20261094
  // nog niet gedraaid), dan gaat de klik-ID zoals vóór 15-12-2026 mee in de
  // metadata, zodat hij niet verloren gaat.
  let klikIdOpslag: 'geen' | 'tabel' | 'metadata' | 'mislukt' = 'geen'
  if (klikId) {
    const { error: kErr } = await supabase.from('aanmelding_klik_id').insert({
      user_id: userId, ...klikId, aanmeld_op: nu.toISOString(), consent_ads: 'granted', bron: 'snellio.nl',
    })
    if (!kErr) klikIdOpslag = 'tabel'
    else {
      console.warn('[aanmelden] aanmelding_klik_id insert mislukt, terugval op metadata:', kErr.message)
      const { error: uErr } = await supabase.auth.admin.updateUserById(userId, { user_metadata: { ...userMetadata, attributie } })
      klikIdOpslag = uErr ? 'mislukt' : 'metadata'
      if (uErr) console.error('[aanmelden] klik-ID ook niet in metadata:', uErr.message)
    }
  }

  // 3. Hoofdaccount = eerste monteur (rol admin), anders kan Starter/Basis geen monteur toevoegen.
  const { error: mErr } = await supabase.from('monteurs').insert({
    bedrijf_user_id: userId, user_id: userId, naam: bedrijfsnaam, email, rol: 'admin', actief: true, invite_status: 'active', kleur: '#0090b8',
  })
  if (mErr) console.error('[aanmelden] hoofdaccount-monteur insert:', mErr)

  // 4. Spoor voor de app (signaalmail "Registratie via snellio.nl"); geen wachtwoord opslaan.
  await supabase.from('pending_signups').insert({
    email, company_name: bedrijfsnaam, full_name: '', password: '', package_id: null, status: 'completed', vertical: 'hvac',
  }).then(({ error }) => { if (error) console.warn('[aanmelden] pending_signups:', error.message) })

  // Diagnose zonder persoonsgegevens: naast de Ads-conversiemelding van de
  // client (/api/tracking/conversie-resultaat) te leggen via de user-suffix.
  console.info('[aanmelden] tenant aangemaakt', JSON.stringify({
    at: new Date().toISOString(), user_suffix: userId.slice(-6), consent_ads: attributie.consent_ads,
    click_id: CLICK_KEYS.some(k => k in attributie), klik_id_opslag: klikIdOpslag, utm: 'utm_source' in attributie,
    first_landing_page: attributie.first_landing_page ?? null, first_referrer: attributie.first_referrer ?? null,
  }))

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://app.snellio.nl'
  // user_id gaat mee als stabiele transaction_id voor de Ads-conversie (dedupe).
  return NextResponse.json({ ok: true, user_id: userId, login_url: `${appUrl}/login?new_account=1&email=${encodeURIComponent(email)}` })
}
