// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest'

// Wegwerp-e-mailadressen bij POST /api/aanmelden (opdracht Rudy 28-12-2026,
// aanleiding tenant Compro): geweigerd vóór er iets wordt aangemaakt; gewone
// gratis en zakelijke adressen gaan gewoon door. Nagebootste Supabase-client:
// er wordt hier nooit een echte tenant aangemaakt.

type Row = Record<string, unknown>
const state = {
  auth: [] as string[],
  inserts: [] as Array<{ table: string; row: Row }>,
  createUserArgs: [] as Row[],
  logFout: null as null | { message: string },
}

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { admin: {
      listUsers:  async () => { state.auth.push('listUsers'); return { data: { users: [] } } },
      createUser: async (args: Row) => { state.auth.push('createUser'); state.createUserArgs.push(args); return { data: { user: { id: 'a1b2c3d4-0000-4000-8000-0000007f3d97' } }, error: null } },
      deleteUser: async () => { state.auth.push('deleteUser'); return {} },
    } },
    from: (table: string) => ({
      insert: (row: Row) => {
        state.inserts.push({ table, row })
        const res = { error: table === 'aanmelding_geblokkeerd' ? state.logFout : null }
        return { then: (fn: (r: typeof res) => unknown) => Promise.resolve(fn(res)) }
      },
    }),
  }),
}))

import { NextRequest } from 'next/server'
import { POST } from '../route'
import { WEGWERP_FOUT } from '@/lib/wegwerp-email'

let ipTeller = 10
function post(body: Row) {
  return POST(new NextRequest('http://localhost/api/aanmelden', {
    method: 'POST', body: JSON.stringify(body),
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `198.51.100.${ipTeller++}` },
  }))
}
const basis = { company_name: 'Test BV', land: 'NL', password: 'wachtwoord123', voorwaarden_akkoord: true, voorwaarden_versie: '2.1' }
const aangemaakt = () => state.inserts.filter(i => ['bedrijfsgegevens', 'monteurs', 'pending_signups'].includes(i.table)).map(i => i.table)
const logRijen = () => state.inserts.filter(i => i.table === 'aanmelding_geblokkeerd').map(i => i.row)

beforeEach(() => {
  state.auth = []; state.inserts = []; state.createUserArgs = []; state.logFout = null
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://supabase.local'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key'
  vi.spyOn(console, 'info').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

describe('POST /api/aanmelden — wegwerp-e-mailadressen', () => {
  for (const email of ['hager90080@nspremium.com', 'iets@sub.nspremium.com', 'NAAM@NSPREMIUM.COM', 'x@nspremium.com.', 'iemand@temp-mail.org']) {
    it(`${email}: geweigerd, geen gebruiker, geen tenant, geen spoor voor de signaalmail`, async () => {
      const res = await post({ ...basis, email })
      expect(res.status).toBe(400)
      expect(await res.json()).toEqual({ error: WEGWERP_FOUT, code: 'wegwerp_email', veld: 'email' })
      expect(state.auth).toEqual([])          // geen listUsers, geen createUser
      expect(aangemaakt()).toEqual([])        // geen bedrijfsgegevens, monteur of pending_signups
      expect(logRijen()).toHaveLength(1)      // wel vastgelegd in aanmelding_geblokkeerd
    })
  }

  it('vastgelegd: e-mail (kleine letters), domein, IP, bron en reden', async () => {
    await post({ ...basis, email: ' NAAM@Sub.NSPremium.com ' })
    expect(logRijen()).toEqual([{ email: 'naam@sub.nspremium.com', domein: 'sub.nspremium.com', ip: expect.stringMatching(/^198\.51\.100\.\d+$/), reden: 'wegwerp_email', bron: 'snellio.nl/aanmelden' }])
  })

  it('lukt het vastleggen niet (bv. tabel bestaat nog niet), dan wordt toch geweigerd', async () => {
    state.logFout = { message: 'relation "public.aanmelding_geblokkeerd" does not exist' }
    const res = await post({ ...basis, email: 'hager90080@nspremium.com' })
    expect(res.status).toBe(400)
    expect(state.auth).toEqual([])
    expect(aangemaakt()).toEqual([])
  })

  it('de melding is Nederlands', async () => {
    const res = await post({ ...basis, email: 'hager90080@nspremium.com' })
    expect((await res.json()).error).toBe('Gebruik een zakelijk of vast e-mailadres. Tijdelijke e-mailadressen kunnen we niet accepteren.')
  })

  it('de weigering komt met e-mail en IP in het serverlog', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    await post({ ...basis, email: 'hager90080@nspremium.com' })
    const regel = warn.mock.calls.find(c => String(c[0]).includes('wegwerp'))
    expect(regel).toBeTruthy()
    expect(String(regel?.[1])).toContain('hager90080@nspremium.com')
    expect(String(regel?.[1])).toMatch(/198\.51\.100\.\d+/)
  })

  it('de honeypot gaat vóór: een bot krijgt nog steeds stil ok', async () => {
    const res = await post({ ...basis, email: 'hager90080@nspremium.com', hp_veld: 'x' })
    expect(res.status).toBe(200)
    expect(state.auth).toEqual([])
  })

  for (const email of ['iemand@gmail.com', 'iemand@hotmail.com', 'info@installatiebedrijf-jansen.nl']) {
    it(`${email}: gewoon aangemaakt`, async () => {
      const res = await post({ ...basis, email })
      expect(res.status).toBe(200)
      expect((await res.json()).ok).toBe(true)
      expect(state.createUserArgs[0]).toMatchObject({ email })
      expect(aangemaakt()).toEqual(['bedrijfsgegevens', 'monteurs', 'pending_signups'])
      expect(logRijen()).toEqual([])          // een gewone aanmelding komt niet in het weigerlog
    })
  }
})
