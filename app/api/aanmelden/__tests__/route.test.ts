// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest'

// Tests voor POST /api/aanmelden met een nagebootste Supabase-client (let op:
// per e-maildomein max. 10 per dag, dus nieuwe tests met een eigen domein):
//  J. pending_signups zonder package_id (null) en een falende insert breekt de
//     registratie niet;
//  H/I. consent en click-id's server-side: click-id's alleen bij 'granted',
//     'unknown' blijft onderscheidbaar van 'denied', boolean van een oude client
//     wordt vertaald, altijd een object (nooit null).

type Row = Record<string, unknown>
const state = {
  inserts: [] as Array<{ table: string; row: Row }>, createUserArgs: [] as Row[], updateUserArgs: [] as Array<{ id: string; attrs: Row }>, deleted: [] as string[],
  pendingError: null as null | { message: string }, klikError: null as null | { message: string }, bgError: null as null | { message: string },
}

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { admin: {
      listUsers:  async () => ({ data: { users: [] } }),
      createUser: async (args: Row) => { state.createUserArgs.push(args); return { data: { user: { id: 'a1b2c3d4-0000-4000-8000-0000007f3d97' } }, error: null } },
      deleteUser: async (id: string) => { state.deleted.push(id); return {} },
      updateUserById: async (id: string, attrs: Row) => { state.updateUserArgs.push({ id, attrs }); return { data: { user: { id } }, error: null } },
    } },
    from: (table: string) => ({
      insert: (row: Row) => {
        state.inserts.push({ table, row })
        const res = { error: table === 'pending_signups' ? state.pendingError : table === 'aanmelding_klik_id' ? state.klikError : table === 'bedrijfsgegevens' ? state.bgError : null }
        return { then: (fn: (r: typeof res) => unknown) => Promise.resolve(fn(res)) }
      },
    }),
  }),
}))

import { NextRequest } from 'next/server'
import { POST } from '../route'
import { verwerkAttributie, splitsKlikId } from '@/lib/tracking/server-attribution'

let ipTeller = 10
function post(body: Row) {
  return POST(new NextRequest('http://localhost/api/aanmelden', {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `203.0.113.${ipTeller++}` },
  }))
}
const basis = { company_name: 'Test BV', email: `t${Date.now()}@example.nl`, land: 'NL', password: 'wachtwoord123', voorwaarden_akkoord: true, voorwaarden_versie: '2.0' }

beforeEach(() => {
  state.inserts = []; state.createUserArgs = []; state.updateUserArgs = []; state.deleted = []
  state.pendingError = null; state.klikError = null; state.bgError = null
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://supabase.local'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key'
  vi.spyOn(console, 'info').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

describe('POST /api/aanmelden', () => {
  it('J. schrijft pending_signups met package_id null en geeft ok + user_id terug', async () => {
    const res = await post({ ...basis, email: 'j1@example.nl' })
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data).toMatchObject({ ok: true, user_id: 'a1b2c3d4-0000-4000-8000-0000007f3d97' })
    const pending = state.inserts.find(i => i.table === 'pending_signups')
    expect(pending?.row).toMatchObject({ package_id: null, status: 'completed', password: '' })
    expect(state.inserts.map(i => i.table)).toEqual(['bedrijfsgegevens', 'monteurs', 'pending_signups'])
    expect(state.inserts[0].row).toMatchObject({ abonnement_status: 'trial' })
    expect('pakket' in state.inserts[0].row).toBe(false)
  })

  it('J2. een falende pending_signups-insert (bv. NOT NULL) breekt de registratie niet', async () => {
    state.pendingError = { message: 'null value in column "package_id" of relation "pending_signups" violates not-null constraint' }
    const res = await post({ ...basis, email: 'j2@example.nl' })
    expect(res.status).toBe(200)
    expect((await res.json()).ok).toBe(true)
  })

  it('H. consent denied: click-id\'s worden niet opgeslagen, utm en context wel, signup slaagt', async () => {
    const res = await post({ ...basis, email: 'h@example.nl', attributie: { consent_ads: 'denied', consent_analytics: 'denied', gclid: 'G1', gbraid: 'B1', utm_source: 'google', utm_campaign: 'x', first_landing_page: '/', first_referrer: 'www.google.com', captured_at: '2026-09-16T10:00:00.000Z' } })
    expect(res.status).toBe(200)
    const meta = (state.createUserArgs[0].user_metadata as Row).attributie as Row
    expect(meta).toMatchObject({ consent_ads: 'denied', consent_analytics: 'denied', utm_source: 'google', utm_campaign: 'x', first_landing_page: '/', first_referrer: 'www.google.com' })
    expect('gclid' in meta).toBe(false); expect('gbraid' in meta).toBe(false)
  })

  it('H2. consent granted: klik-ID naar aanmelding_klik_id (met aanmelddatum), NIET in de metadata van de tenant', async () => {
    const res = await post({ ...basis, email: 'h2@h2-test.nl', attributie: { consent_ads: 'granted', gclid: 'G1', wbraid: 'W1', first_landing_page: '/', attribution_captured_at: new Date(Date.now() - 3 * 86_400_000).toISOString() } })
    expect(res.status).toBe(200)
    const meta = (state.createUserArgs[0].user_metadata as Row).attributie as Row
    expect(meta).toMatchObject({ consent_ads: 'granted', consent_analytics: 'granted', first_landing_page: '/' })
    for (const k of ['gclid', 'gbraid', 'wbraid']) expect(k in meta).toBe(false)
    const klik = state.inserts.find(i => i.table === 'aanmelding_klik_id')
    expect(klik?.row).toMatchObject({ user_id: 'a1b2c3d4-0000-4000-8000-0000007f3d97', gclid: 'G1', wbraid: 'W1', consent_ads: 'granted', bron: 'snellio.nl' })
    expect('gbraid' in (klik?.row ?? {})).toBe(false)
    expect(typeof klik?.row.aanmeld_op).toBe('string')
    expect(typeof klik?.row.klik_op).toBe('string')
    // Pas ná de tenant (bedrijfsgegevens), nooit ervoor.
    expect(state.inserts.map(i => i.table).slice(0, 2)).toEqual(['bedrijfsgegevens', 'aanmelding_klik_id'])
    expect(state.updateUserArgs).toHaveLength(0)
  })

  it('H3. tabel nog niet aanwezig (insert faalt): aanmelding slaagt, klik-ID gaat als vroeger mee in de metadata', async () => {
    state.klikError = { message: 'relation "public.aanmelding_klik_id" does not exist' }
    const res = await post({ ...basis, email: 'h3@h3-test.nl', attributie: { consent_ads: 'granted', gclid: 'G3' } })
    expect(res.status).toBe(200)
    expect((await res.json()).ok).toBe(true)
    expect(state.updateUserArgs).toHaveLength(1)
    const meta = state.updateUserArgs[0].attrs.user_metadata as Row
    expect((meta.attributie as Row).gclid).toBe('G3')
    expect(meta).toMatchObject({ company_name: 'Test BV', bron: 'snellio.nl' })
  })

  it('H4. denied/unknown of geen klik-ID: niets in aanmelding_klik_id', async () => {
    await post({ ...basis, email: 'h4a@h4a-test.nl', attributie: { consent_ads: 'denied', gclid: 'G4' } })
    await post({ ...basis, email: 'h4b@h4b-test.nl', attributie: { consent_ads: 'unknown', gclid: 'G4' } })
    await post({ ...basis, email: 'h4c@h4c-test.nl', attributie: { consent_ads: 'granted', utm_source: 'google' } })
    expect(state.inserts.some(i => i.table === 'aanmelding_klik_id')).toBe(false)
  })

  it('H5. mislukte aanmelding (tenant-insert faalt): geen klik-ID-rij, geen ok, account weer weg', async () => {
    state.bgError = { message: 'boom' }
    const res = await post({ ...basis, email: 'h5@h5-test.nl', attributie: { consent_ads: 'granted', gclid: 'G5' } })
    expect(res.status).toBe(500)
    expect((await res.json()).ok).toBeUndefined()
    expect(state.inserts.some(i => i.table === 'aanmelding_klik_id')).toBe(false)
    expect(state.deleted).toEqual(['a1b2c3d4-0000-4000-8000-0000007f3d97'])
  })

  it('H6. klikmoment uit de browser: onzin of toekomst wordt null', () => {
    const { klikId } = splitsKlikId(verwerkAttributie({ consent_ads: 'granted', gclid: 'G', attribution_captured_at: 'gisteren' }))
    expect(klikId).toEqual({ gclid: 'G', klik_op: null })
    const { klikId: k2 } = splitsKlikId(verwerkAttributie({ consent_ads: 'granted', gbraid: 'B', attribution_captured_at: new Date(Date.now() + 86_400_000).toISOString() }))
    expect(k2).toEqual({ gbraid: 'B', klik_op: null })
  })

  it('I. zonder keuze blijft consent "unknown" en is de attributie nooit null', async () => {
    await post({ ...basis, email: 'i1@example.nl', attributie: { consent_ads: 'unknown', first_landing_page: '/blog', captured_at: '2026-09-16T10:00:00.000Z' } })
    const meta = (state.createUserArgs[0].user_metadata as Row).attributie as Row
    expect(meta.consent_ads).toBe('unknown'); expect(meta.consent_ads).not.toBe('denied')
    expect(meta.first_landing_page).toBe('/blog')

    await post({ ...basis, email: 'i2@example.nl' })   // helemaal geen attributie meegestuurd (oude client)
    const meta2 = (state.createUserArgs[1].user_metadata as Row).attributie as Row
    expect(meta2).toEqual({ consent_ads: 'unknown', consent_analytics: 'unknown' })
  })

  it('oude client met boolean consent_ads wordt vertaald (true → granted, false → denied)', () => {
    expect(verwerkAttributie({ consent_ads: true, gclid: 'G1' })).toMatchObject({ consent_ads: 'granted', gclid: 'G1' })
    const d = verwerkAttributie({ consent_ads: false, gclid: 'G1', utm_source: 'google' })
    expect(d).toMatchObject({ consent_ads: 'denied', utm_source: 'google' }); expect('gclid' in d).toBe(false)
  })

  it('whitelist en begrenzing: onbekende velden en te lange waarden komen niet in de metadata', () => {
    const out = verwerkAttributie({ consent_ads: 'granted', email: 'x@y.nl', gclid: 'G'.repeat(500), first_landing_page: '/' + 'p'.repeat(300) })
    expect('email' in out).toBe(false)
    // Klik-ID's worden nooit ingekort (afgeknipt = waardeloos): tot 512 heel, langer = weg.
    expect((out.gclid as string).length).toBe(500)
    expect((out.first_landing_page as string).length).toBe(200)
    expect('gclid' in verwerkAttributie({ consent_ads: 'granted', gclid: 'G'.repeat(513) })).toBe(false)
  })
})
