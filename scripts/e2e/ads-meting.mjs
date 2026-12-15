// E2E websitekant Google Ads-meting, tegen een lokale productiebuild op :3117.
//
//   NEXT_PUBLIC_GOOGLE_TAG_ID=<GT-…> NEXT_PUBLIC_GOOGLE_ADS_ID=<AW-…> NEXT_PUBLIC_GA4_ID=<G-…> \
//   NEXT_PUBLIC_GOOGLE_ADS_TRIAL_SIGNUP_LABEL=E2E-TRIAL NEXT_PUBLIC_GOOGLE_ADS_DEMO_LABEL=E2E-DEMO \
//   NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL=E2E-LEAD NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:9 \
//   NEXT_PUBLIC_SUPABASE_ANON_KEY=e2e npx next build && npx next start -p 3117
//   E2E_ADS_ID=<zelfde AW-…> CHROME_PAD=<chrome-headless-shell> node scripts/e2e/ads-meting.mjs
//   (playwright-core nodig; E2E_TOON=1 toont de afgebroken Google-verzoeken)
// De echte tag-ID is nodig om gtag.js echt te laden (consent-gedrag van Google zelf).
//
// Labels in de build zijn nep (E2E-…): ook als er iets naar Google zou gaan,
// telt het nergens. Maar er gaat niets: alleen localhost en het laden van gtag.js
// mogen door, elk ander verzoek wordt afgebroken en vastgelegd. /api/aanmelden
// wordt in de browser nagebootst: er wordt GEEN tenant aangemaakt.
import { chromium } from 'playwright-core'
import { createHash } from 'node:crypto'

const BASE = process.env.E2E_BASE || 'http://127.0.0.1:3117'
// Zelfde waarden als bij de build (geen ID's in dit bestand).
const ADS_ID = process.env.E2E_ADS_ID
const TRIAL_LABEL = process.env.E2E_TRIAL_LABEL || 'E2E-TRIAL'
const DEMO_LABEL = process.env.E2E_DEMO_LABEL || 'E2E-DEMO'
if (!ADS_ID || !/^AW-\d+$/.test(ADS_ID)) { console.error('Zet E2E_ADS_ID (zelfde als NEXT_PUBLIC_GOOGLE_ADS_ID van de build)'); process.exit(2) }
const ADS_NUM = ADS_ID.slice(3)
const isConversiePing = u => new RegExp(`/(pagead|ccm)/(u?conversion)/${ADS_NUM}/`).test(u)
const UID = '11111111-2222-4333-8444-5555e2e0c0de'
const EMAIL = 'Jan.E2E.Test@Gmail.com'
let ok = 0, fout = 0
const check = (naam, cond, extra) => { if (cond) { ok++; console.log('  OK  ', naam) } else { fout++; console.log('  FOUT', naam, extra !== undefined ? JSON.stringify(extra) : '') } }
const sha = s => createHash('sha256').update(s).digest('hex')

const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROME_PAD })

async function nieuweContext(aanmeldAntwoord) {
  const ctx = await browser.newContext()
  const afgebroken = []
  const aanmeldBodies = []
  let gtagGeladen = false
  await ctx.route('**/*', async route => {
    const req = route.request(); const url = req.url()
    if (url.startsWith(BASE + '/api/aanmelden')) {
      aanmeldBodies.push(JSON.parse(req.postData() || '{}'))
      const a = aanmeldAntwoord()
      return route.fulfill({ status: a.status, contentType: 'application/json', body: JSON.stringify(a.body) })
    }
    if (url.startsWith(BASE)) return route.continue()
    if (url.startsWith('https://www.googletagmanager.com/gtag/')) { gtagGeladen = true; return route.continue() }
    afgebroken.push({ url, body: req.postData() || '' })
    return route.abort()
  })
  await ctx.addInitScript(() => {
    window.__gtagCalls = []
    window.dataLayer = window.dataLayer || []
    window.gtag = function () {
      try { window.__gtagCalls.push(JSON.parse(JSON.stringify(Array.from(arguments), (k, v) => typeof v === 'function' ? '[fn]' : v))) } catch (e) { window.__gtagCalls.push(['onleesbaar']) }
      window.dataLayer.push(arguments)
    }
  })
  return { ctx, afgebroken, aanmeldBodies, gtagGeladen: () => gtagGeladen }
}
const conversies = async page => (await page.evaluate(() => window.__gtagCalls)).filter(c => c[0] === 'event' && c[1] === 'conversion')
const userData = async page => (await page.evaluate(() => window.__gtagCalls)).filter(c => c[0] === 'set' && c[1] === 'user_data')
async function kiesConsent(page, keuze) {
  if (!keuze) return
  const knop = page.getByRole('button', { name: keuze === 'granted' ? 'Alles accepteren' : 'Alleen noodzakelijk' })
  await knop.waitFor({ timeout: 5000 }); await knop.click()
}
async function vulEnVerstuur(page, { dubbel = false } = {}) {
  await page.fill('#companyName', 'E2E Test BV')
  await page.fill('#email', EMAIL)
  await page.fill('#password', 'wachtwoord123')
  await page.check('#voorwaardenAkkoord')
  const knop = page.locator('form button[type="submit"]')
  // Dubbel: twee klikken in dezelfde tick, vóór React de knop kan uitschakelen.
  if (dubbel) await page.evaluate(() => { const b = document.querySelector('form button[type="submit"]'); b.click(); b.click() })
  else await knop.click()
}
const okAntwoord = () => ({ status: 200, body: { ok: true, user_id: UID, login_url: '#ingelogd' } })

async function scenarioAanmelding(naam, consent, { direct = false } = {}) {
  console.log(`\n== ${naam}`)
  const { ctx, afgebroken, aanmeldBodies, gtagGeladen } = await nieuweContext(okAntwoord)
  const page = await ctx.newPage()
  if (direct) {
    // Direct op de aanmeldpagina met de gclid in de URL: de redactie moet ook hier werken.
    await page.goto(`${BASE}/checkout?pakket=pro&gclid=E2E_GCLID_123`)
    await kiesConsent(page, consent)
    await page.waitForTimeout(800)
  } else {
    await page.goto(`${BASE}/software-voor-installatiebedrijven?gclid=E2E_GCLID_123&utm_source=google&utm_medium=cpc`)
    await kiesConsent(page, consent)
    await page.waitForTimeout(800)
    await page.goto(`${BASE}/checkout?pakket=pro`)
  }
  const beacon = page.waitForRequest(r => r.url().endsWith('/api/tracking/conversie-resultaat'), { timeout: 8000 })
  await vulEnVerstuur(page)
  const b = await beacon
  const rapport = JSON.parse(b.postData() || '{}')
  const conv = await conversies(page)
  check(`${naam}: precies één conversie na geslaagde aanmelding`, conv.length === 1, conv.length)
  check(`${naam}: send_to = instelling (AW-…/E2E-TRIAL)`, conv[0]?.[2]?.send_to === `${ADS_ID}/${TRIAL_LABEL}`, conv[0]?.[2]?.send_to)
  check(`${naam}: transaction_id = signup_<user_id>`, conv[0]?.[2]?.transaction_id === `signup_${UID}`)
  check(`${naam}: geen waarde/valuta`, conv[0] && !('value' in conv[0][2]) && !('currency' in conv[0][2]))
  const attr = aanmeldBodies[0]?.attributie ?? {}
  const ud = await userData(page)
  const cookies = await ctx.cookies()
  const namen = cookies.map(c => c.name)
  const advCookies = namen.filter(n => /^_gcl|^_ga|^_gac|^IDE$|^test_cookie$|^snellio_attr$/.test(n))
  const alleUitgaand = JSON.stringify(afgebroken) + JSON.stringify(await page.evaluate(() => window.__gtagCalls))
  check(`${naam}: leesbaar e-mailadres nergens naar Google of in gtag`, !alleUitgaand.toLowerCase().includes('e2e.test') && !alleUitgaand.toLowerCase().includes('e2etest@') && !alleUitgaand.includes(encodeURIComponent(EMAIL)))
  // Elk verzoek buiten localhost en het laden van gtag.js is afgebroken (route hierboven);
  // dit zijn de pogingen die gtag.js deed. Daaruit: de conversieping zelf.
  await page.waitForTimeout(500)
  const pings = afgebroken.filter(a => isConversiePing(a.url))
  check(`${naam}: gtag.js probeerde de conversieping te versturen (afgebroken, niets naar Google)`, pings.some(a => a.url.includes(TRIAL_LABEL)), pings.map(a => a.url.slice(0, 120)))
  if (consent === 'granted') {
    check(`${naam}: klik-ID gaat mee naar de server (consent granted)`, attr.gclid === 'E2E_GCLID_123' && attr.consent_ads === 'granted', attr)
    check(`${naam}: klikmoment gaat mee`, typeof attr.attribution_captured_at === 'string')
    check(`${naam}: enhanced conversions alleen gehasht`, ud.length === 1 && ud[0][2]?.sha256_email_address === sha('jane2etest@gmail.com') && Object.keys(ud[0][2]).length === 1, ud)
    check(`${naam}: attributiecookie snellio_attr gezet (na toestemming)`, namen.includes('snellio_attr'))
    check(`${naam}: Google kon de klik koppelen na toestemming op de landingspagina (_gcl_aw)`, namen.includes('_gcl_aw'))
    check(`${naam}: met toestemming krijgt GA4 het volledige adres (gclid in dl)`, afgebroken.some(a => /google-analytics\.com|analytics\.google\.com/.test(a.url) && decodeURIComponent(a.url).includes('gclid=E2E_GCLID_123')))
    check(`${naam}: gtag.js geladen en conversie bevestigd (sent)`, gtagGeladen() && rapport.result === 'sent', rapport)
    const hash = sha('jane2etest@gmail.com'), hash64 = Buffer.from(hash, 'hex').toString('base64url')
    const metEm = pings.filter(a => /[?&]em=/.test(a.url) || /(^|&)em=/.test(a.body))
    // em=tv.1~ec.e3 zolang enhanced conversions in het Ads-account uit staan (dan
    // verwerkt de tag geen gebruikersgegevens); daarna hoort hier tv.1~em.<hash>.
    check(`${naam}: em-parameter in de ping bevat geen leesbaar adres`, metEm.length > 0 && metEm.every(a => !decodeURIComponent(a.url).toLowerCase().includes('gmail.com')), pings.map(a => a.url.slice(0, 80)))
    if (process.env.E2E_TOON) for (const p of pings) console.log('       PING', p.url.replace(/^(https:\/\/[^?]+).*?([?&]em=[^&]*).*$/, '$1 $2'), p.body ? 'BODY ' + p.body.slice(0, 200) : '')
    const alleTekst = afgebroken.map(a => a.url + ' ' + a.body).join('\n')
    console.log('       hash in verzoeken naar Google: hex', alleTekst.includes(hash), '| base64url', alleTekst.includes(hash64), '| em-waarde', decodeURIComponent(metEm[0]?.url.match(/[?&]em=([^&]*)/)?.[1] ?? '').slice(0, 80))
    check(`${naam}: consentstatus in de ping = granted (gcs=G111)`, pings.some(a => a.url.includes('gcs=G111')))
    console.log('       cookies na toestemming:', namen.filter(n => n !== 'snellio_consent').join(', ') || '(geen)')
  } else {
    check(`${naam}: geen klik-ID naar de server zonder toestemming`, !('gclid' in attr) && attr.consent_ads === (consent ?? 'unknown'), attr)
    check(`${naam}: geen user_data (enhanced conversions) zonder toestemming`, ud.length === 0, ud)
    check(`${naam}: geen advertentie-/analysecookies zonder toestemming`, advCookies.length === 0, advCookies)
    check(`${naam}: conversie wel verstuurd als cookieloze ping (gtag geladen)`, gtagGeladen() && rapport.result === 'sent', rapport)
    check(`${naam}: ping is cookieloos (gcs=G100)`, pings.length > 0 && pings.every(a => a.url.includes('gcs=G100')), pings.map(a => a.url.match(/gcs=[^&]*/)?.[0]))
    // Zonder toestemming geen klik-ID in enig verzoek naar Google: Ads redigeert
    // zelf (gclid=0), en het paginaadres (page_location → dl) gaat zonder
    // klik-ID's mee, ook naar GA4 (lib/tracking/paginalocatie.ts).
    const isGa4 = u => /google-analytics\.com|analytics\.google\.com/.test(new URL(u).host)
    const lek = afgebroken.filter(a => (a.url + a.body).includes('E2E_GCLID_123'))
    check(`${naam}: gclid in geen enkel Google Ads-verzoek (geredigeerd)`, !lek.some(a => !isGa4(a.url)), lek.filter(a => !isGa4(a.url)).map(a => a.url.slice(0, 120)))
    check(`${naam}: gclid ook niet in GA4 (paginaadres zonder klik-ID's)`, !lek.some(a => isGa4(a.url)), lek.filter(a => isGa4(a.url)).map(a => a.url.slice(0, 160)))
    if (process.env.E2E_TOON) for (const l of lek) { const u = new URL(l.url); for (const [k, v] of u.searchParams) if (v.includes('E2E_GCLID_123')) console.log('       LEK', u.host, k, '=', v.slice(0, 140)); if (l.body.includes('E2E_GCLID_123')) for (const regel of l.body.split('\n')) if (regel.includes('E2E_GCLID_123')) console.log('       LEK-BODY', decodeURIComponent(regel).match(/(^|&)[^=&]+=[^&]*E2E_GCLID_123[^&]*/g)) }
    check(`${naam}: GA4 kreeg wel pings (cookieloos)`, afgebroken.some(a => isGa4(a.url) && a.url.includes('gcs=G100')))
    if (process.env.E2E_TOON) for (const l of lek) { const u = new URL(l.url); for (const [k, v] of u.searchParams) if (v.includes('E2E_GCLID_123')) console.log('       LEK', u.host + u.pathname, k, '=', v.slice(0, 160)); if (l.body.includes('E2E_GCLID_123')) console.log('       LEK-BODY', l.body.slice(0, 300)) }
    check(`${naam}: geen automatische formuliergegevens (form-data) naar Google`, !afgebroken.some(a => a.url.includes('/form-data/')))
    check(`${naam}: geen em= in enige ping`, !afgebroken.some(a => /[?&]em=/.test(a.url) || /(^|&)em=/.test(a.body)))
    console.log('       cookies:', namen.join(', ') || '(geen)')
  }
  // Verversen na de aanmelding: geen tweede conversie.
  await page.waitForTimeout(1200)
  await page.reload()
  await page.waitForTimeout(1500)
  check(`${naam}: verversen geeft geen nieuwe conversie`, (await conversies(page)).length === 0)
  if (process.env.E2E_TOON) for (const a of afgebroken) console.log('       AFGEBROKEN', a.url.slice(0, 400), a.body ? 'BODY ' + a.body.slice(0, 200) : '')
  await ctx.close()
}

async function scenarioZonderConversie(naam, antwoord, verwachtTekst) {
  console.log(`\n== ${naam}`)
  const { ctx } = await nieuweContext(() => antwoord)
  const page = await ctx.newPage()
  await page.goto(`${BASE}/checkout?pakket=pro`)
  await vulEnVerstuur(page)
  await page.waitForTimeout(2500)
  check(`${naam}: geen conversie`, (await conversies(page)).length === 0, await conversies(page))
  if (verwachtTekst) check(`${naam}: foutmelding zichtbaar`, await page.getByText(verwachtTekst).first().isVisible().catch(() => false))
  await ctx.close()
}

await scenarioAanmelding('A. toestemming gegeven', 'granted')
await scenarioAanmelding('B. alleen noodzakelijk (denied)', 'denied')
await scenarioAanmelding('B2. alleen noodzakelijk, gclid direct op de aanmeldpagina', 'denied', { direct: true })
await scenarioAanmelding('C. geen keuze gemaakt (unknown)', null)
await scenarioAanmelding('C2. geen keuze, gclid direct op de aanmeldpagina', null, { direct: true })
await scenarioZonderConversie('D. mislukte aanmelding (500)', { status: 500, body: { error: 'Account aanmaken mislukt.' } }, 'Account aanmaken mislukt.')
await scenarioZonderConversie('E. e-mailadres bestaat al (409)', { status: 409, body: { error: 'Dit e-mailadres is al geregistreerd.', code: 'email_exists' } }, 'al geregistreerd')
await scenarioZonderConversie('F. honeypot-antwoord (ok zonder user_id)', { status: 200, body: { ok: true } })

// G. dubbel klikken: één conversie
{
  console.log('\n== G. dubbel klikken op Account aanmaken')
  let n = 0
  const { ctx, aanmeldBodies } = await nieuweContext(() => { n++; return okAntwoord() })
  const page = await ctx.newPage()
  await page.goto(`${BASE}/checkout?pakket=pro`)
  await vulEnVerstuur(page, { dubbel: true })
  await page.waitForTimeout(3000)
  check('G: één aanmeldverzoek', aanmeldBodies.length === 1, aanmeldBodies.length)
  check('G: één conversie', (await conversies(page)).length === 1)
  await ctx.close()
}

// H. WhatsApp-knop: demo-conversie, één per tab-sessie
{
  console.log('\n== H. WhatsApp-knop')
  const { ctx, afgebroken } = await nieuweContext(okAntwoord)
  const page = await ctx.newPage()
  await page.goto(`${BASE}/`)
  await kiesConsent(page, 'denied')
  await page.waitForTimeout(800)
  for (let i = 0; i < 2; i++) {
    const [popup] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }).catch(() => null), page.getByRole('link', { name: 'Stuur een WhatsApp-bericht' }).click()])
    if (popup) await popup.close()
    await page.waitForTimeout(800)
  }
  const conv = await conversies(page)
  check('H: één demo-conversie bij twee klikken', conv.length === 1, conv.length)
  check('H: op het demo-label', conv[0]?.[2]?.send_to === `${ADS_ID}/${DEMO_LABEL}`, conv[0]?.[2]?.send_to)
  check('H: transaction_id whatsapp_…', /^whatsapp_/.test(conv[0]?.[2]?.transaction_id ?? ''))
  check('H: demo-ping geprobeerd (afgebroken)', afgebroken.some(a => isConversiePing(a.url) && a.url.includes(DEMO_LABEL)))
  await ctx.close()
}

// I. Cookiebanner bedekt de WhatsApp-knop niet (desktop); mobiel alleen gemeld.
for (const [naam, vp, hard] of [['desktop 1280x800', { width: 1280, height: 800 }, true], ['desktop 1920x1080', { width: 1920, height: 1080 }, true], ['mobiel 390x844', { width: 390, height: 844 }, false]]) {
  console.log(`\n== I. banner en WhatsApp-knop, ${naam}`)
  const { ctx } = await nieuweContext(okAntwoord)
  const page = await ctx.newPage()
  await page.setViewportSize(vp)
  await page.goto(`${BASE}/`)
  const banner = page.getByRole('dialog', { name: 'Cookie-instellingen' })
  await banner.waitFor({ timeout: 5000 })
  const wa = page.getByRole('link', { name: 'Stuur een WhatsApp-bericht' })
  const vrij = await wa.evaluate(el => { const r = el.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === el || el.contains(t)) })
  const bb = await banner.boundingBox(), wb = await wa.boundingBox()
  const overlap = !!bb && !!wb && bb.x < wb.x + wb.width && wb.x < bb.x + bb.width && bb.y < wb.y + wb.height && wb.y < bb.y + bb.height
  if (hard) {
    check(`I ${naam}: WhatsApp-knop klikbaar terwijl de banner open staat`, vrij)
    check(`I ${naam}: banner en knop overlappen niet`, !overlap, { bb, wb })
  } else console.log(`       mobiel: knop ${vrij ? 'vrij' : 'bedekt door de banner'} (alleen gemeld)`)
  await page.screenshot({ path: `${process.env.E2E_SCREENSHOTS || '/tmp'}/banner-${vp.width}.png` }).catch(() => {})
  await ctx.close()
}

await browser.close()
console.log(`\nResultaat: ${ok} OK, ${fout} FOUT`)
process.exit(fout ? 1 : 0)
