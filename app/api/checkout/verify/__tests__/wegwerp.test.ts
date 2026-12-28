// @vitest-environment node
import { describe, it, expect, beforeEach, vi } from 'vitest'

// Oude aanmeldroute met €0,01-betaling (POST /api/checkout/verify): ook hier
// geen gebruiker of tenant voor een wegwerp-e-mailadres (28-12-2026). De
// controle zit vóór de Mollie-controle en vóór createUser.

type Row = Record<string, unknown>
const state = { signup: null as Row | null, auth: [] as string[], mollie: 0, inserts: [] as string[] }

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { admin: {
      createUser: async () => { state.auth.push('createUser'); return { data: { user: { id: 'u1' } }, error: null } },
      deleteUser: async () => { state.auth.push('deleteUser'); return {} },
    } },
    from: (table: string) => ({
      select: () => ({ eq: () => ({ single: async () => ({ data: state.signup, error: state.signup ? null : { message: 'niet gevonden' } }) }) }),
      insert: (row: Row) => {
        state.inserts.push(table); void row
        const res = { error: null }
        return { then: (fn: (r: typeof res) => unknown) => Promise.resolve(fn(res)) }
      },
    }),
  }),
}))

vi.mock('@mollie/api-client', () => ({
  default: () => ({ payments: { get: async () => { state.mollie++; return { status: 'open' } } } }),
}))

import { NextRequest } from 'next/server'
import { POST } from '../route'
import { WEGWERP_FOUT } from '@/lib/wegwerp-email'

function post() {
  return POST(new NextRequest('http://localhost/api/checkout/verify', {
    method: 'POST', body: JSON.stringify({ signup_id: 's1' }),
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '198.51.100.77' },
  }))
}

beforeEach(() => {
  state.signup = null; state.auth = []; state.mollie = 0; state.inserts = []
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://supabase.local'
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-key'
  process.env.MOLLIE_API_KEY = 'test_x'
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('POST /api/checkout/verify — wegwerp-e-mailadressen', () => {
  it('wegwerpadres: geweigerd vóór Mollie en vóór createUser', async () => {
    state.signup = { id: 's1', email: 'NAAM@Sub.NSPremium.com', payment_id: 'tr_x', password: 'x', company_name: 'X' }
    const res = await post()
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({ error: WEGWERP_FOUT, code: 'wegwerp_email', veld: 'email' })
    expect(state.mollie).toBe(0)
    expect(state.auth).toEqual([])
    expect(state.inserts).toEqual(['aanmelding_geblokkeerd'])   // alleen het weigerlog
  })

  it('gewoon adres: gaat door naar de Mollie-controle (zoals voorheen)', async () => {
    state.signup = { id: 's1', email: 'iemand@gmail.com', payment_id: 'tr_x', password: 'x', company_name: 'X' }
    const res = await post()
    expect(state.mollie).toBe(1)
    expect(res.status).toBe(400)   // betaling 'open' → "Betaling is niet voltooid", ongewijzigd gedrag
    expect((await res.json()).error).toBe('Betaling is niet voltooid')
  })
})
