import type { Metadata } from 'next'
import { buildMetadata }  from '@/lib/metadata'
import { breadcrumbSchema, faqSchema } from '@/lib/schemas'
import { AI_MODULE, BTW, HANDBOEK, PLANS, TRIAL_DAGEN, ZELFBEDIENING_MAX_MONTEURS } from '@/lib/constants'
import { fmtEuro, twaalfMaanden } from '@/lib/pricing'
import JsonLd    from '@/components/seo/JsonLd'
import Pricing   from '@/components/sections/Pricing'
import Cta       from '@/components/sections/Cta'
import Container from '@/components/ui/Container'

export const metadata: Metadata = buildMetadata({
  title:       'Snellio prijzen | Software voor installatiebedrijven',
  description: `Bekijk de prijzen van Snellio. Alle functies inbegrepen, prijzen excl. btw. Start ${TRIAL_DAGEN} dagen gratis en kies daarna het abonnement dat bij jouw installatiebedrijf past.`,
  path:        '/pricing',
})

// Antwoorden zijn geverifieerd tegen de app: betaalwijzen iDEAL en
// automatische incasso (lib/abonnement/keuze.ts), jaar = 10 maandbedragen,
// prijsladder 2027 (lib/subscriptions/pricing.ts nieuw_2027). Handboekvraag:
// zelfde tekst als homepage en /brl-100-handboek (HANDBOEK.faq).
const [basis, pro, enterprise] = (['basis', 'pro', 'enterprise'] as const).map(id => PLANS.find(p => p.id === id)!)
const faqs = [
  { question: 'Moet ik direct betalen?',
    answer:   `Nee. Je start eerst met een gratis trial van ${TRIAL_DAGEN} dagen. Bij registratie vragen we geen creditcard, geen betaling en geen incassomachtiging.` },
  { question: 'Wanneer kies ik mijn abonnement?',
    answer:   'Tijdens de proefperiode kies je in Snellio welk abonnement bij je bedrijf past, en of je per maand of per jaar wilt betalen.' },
  { question: 'Zijn de prijzen inclusief btw?',
    answer:   'Nee. Alle genoemde prijzen zijn exclusief btw; daar komt 21% btw bij. Verder zijn er geen extra kosten.' },
  { question: 'Kan ik maandelijks betalen?',
    answer:   'Ja. Bij maandelijkse betaling kun je per maand opzeggen. Een maandabonnement loopt per maandperiode en wordt telkens met een maand verlengd tot je opzegt.' },
  { question: 'Kan ik jaarlijks betalen?',
    answer:   'Ja. Bij jaarbetaling betaal je 10 maanden en gebruik je Snellio 12 maanden. Een jaarabonnement wordt niet stilzwijgend verlengd: we herinneren je ruim voor afloop en je kiest opnieuw.' },
  { question: HANDBOEK.faq.question,
    answer:   HANDBOEK.faq.answer },
  { question: 'Welke betaalmethoden zijn beschikbaar?',
    answer:   'Automatische incasso (SEPA) of zelf betalen via iDEAL. Je kiest dit in Snellio op het moment dat je je abonnement kiest.' },
  { question: 'Kan ik later extra monteurs toevoegen?',
    answer:   `Ja. Bij Pro en Enterprise voeg je monteurs toe wanneer je wilt. Pro: ${pro.monteurs.inbegrepen} monteurs inbegrepen, €${pro.monteurs.extra!.prijs} per extra monteur vanaf de ${pro.monteurs.extra!.vanafMonteur}e, tot en met ${pro.monteurs.max}. Enterprise: ${enterprise.monteurs.inbegrepen} monteurs inbegrepen, €${enterprise.monteurs.extra!.prijs} per extra monteur vanaf de ${enterprise.monteurs.extra!.vanafMonteur}e, tot en met ${enterprise.monteurs.max}. ${basis.name} is voor 1 monteur; wil je er meer, dan stap je over naar Pro. Alle bedragen per maand, excl. btw.` },
  { question: `Wat als we meer dan ${ZELFBEDIENING_MAX_MONTEURS} monteurs hebben?`,
    answer:   `Dan maken we graag een offerte op maat. Neem contact op via info@snellio.nl.` },
  { question: 'Zitten planning, facturatie en F-gassen in elk pakket?',
    answer:   `Ja. CRM, planning, werkbonnen, facturatie, installatiebeheer en F-gassen-administratie zitten in elk pakket, ook in ${basis.name}. ${enterprise.name} bevat daarnaast de ${AI_MODULE.label.toLowerCase()}, een eigen maildomein, onboarding en voorrang bij support.` },
  { question: 'Zijn de boekhoudkoppelingen inbegrepen?',
    answer:   'Ja. De koppelingen met WeFact, Moneybird en Exact Online zijn bij elk pakket gratis inbegrepen. Staat jouw boekhoudpakket er niet bij? Dan proberen wij, indien mogelijk, deze alsnog toe te voegen.' },
  { question: 'Kan ik van pakket wisselen?',
    answer:   'Ja. Upgraden en downgraden kan op elk moment. Het nieuwe tarief gaat in bij de volgende factuurdatum.' },
  { question: 'Zijn er extra kosten voor updates?',
    answer:   'Nee. Alle updates en nieuwe functies zijn inbegrepen in je abonnement.' },
]

const heroChips = [
  `Vanaf €${basis.price.month} per maand ${BTW.short}`,
  `${TRIAL_DAGEN} dagen gratis`,
  'Geen creditcard nodig om te starten',
]

export default function PricingPage() {
  return (
    <>
      <JsonLd schema={[
        breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Prijzen', href: '/pricing' }]),
        faqSchema(faqs),
      ]} />

      {/* Hero: binnen enkele seconden duidelijk wat, voor wie, alles inbegrepen,
          gratis trial zonder betaling en wat het ongeveer kost. */}
      <section className="pt-32 pb-10 px-[5%] text-center">
        <Container>
          <p className="font-mono text-[.65rem] text-[var(--accent)] uppercase tracking-[.14em] mb-3">
            Prijzen · Software voor installatiebedrijven
          </p>
          <h1 className="font-outfit font-black text-[var(--text)] tracking-tight leading-tight mb-5"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 3.4rem)' }}>
            Eenvoudige prijzen.<br />
            <span className="text-[var(--accent)]">Alle functies inbegrepen.</span>
          </h1>
          <p className="text-[var(--text2)] text-lg leading-relaxed max-w-2xl mx-auto">
            CRM, planning, werkbonnen, facturatie en koeltechnische administratie zitten standaard in Snellio.
            Je betaalt alleen voor de grootte van je bedrijf. Alle prijzen {BTW.short}.
          </p>
          <ul className="mt-6 flex flex-wrap justify-center gap-2 list-none">
            {heroChips.map(chip => (
              <li
                key={chip}
                className="inline-flex items-center gap-1.5 bg-white border border-[var(--border)] rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--text2)]"
              >
                <span className="text-[var(--green)]">✓</span>{chip}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Pricing />

      {/* Zo betaal je: periode × betaalwijze, exact zoals het keuzescherm in de app */}
      <section className="py-16 px-[5%]">
        <Container narrow>
          <h2 className="font-outfit font-bold text-[var(--text)] text-2xl mb-3 text-center">Zo betaal je, jij kiest</h2>
          <p className="text-[var(--muted2)] text-sm text-center mb-8">
            Een jaarabonnement kost tien maandbedragen voor twaalf maanden:{' '}
            {PLANS.map((p, i) => (
              <span key={p.id}>
                {i > 0 ? (i === PLANS.length - 1 ? ' en ' : ', ') : ''}
                {p.name} {fmtEuro(twaalfMaanden(p.price.month) - p.price.year)}
              </span>
            ))}{' '}voordeel per jaar. De jaarprijs is gelijk voor beide betaalwijzen, er is geen extra korting op incasso.
            Je abonnement loopt nooit stilzwijgend via incasso door.
          </p>
          <div className="grid grid-cols-[100px_1fr_1fr] gap-3 text-sm">
            <div />
            <div className="font-mono text-[.62rem] text-[var(--accent)] uppercase tracking-[.12em] self-end">Zelf via iDEAL</div>
            <div className="font-mono text-[.62rem] text-[var(--accent)] uppercase tracking-[.12em] self-end">Automatische incasso</div>
            <div className="font-semibold text-[var(--text)] self-center">
              Per jaar<span className="block text-[.62rem] text-[var(--green)] font-mono">AANBEVOLEN</span>
            </div>
            <div className="bg-[var(--navy3)] border border-[var(--accent)] rounded-xl p-4 text-[var(--text2)]">Eén factuur voor tien maanden met betaallink, twaalf maanden toegang.</div>
            <div className="bg-[var(--navy3)] border border-[var(--accent)] rounded-xl p-4 text-[var(--text2)]">Eenmalig tien maanden, jaarlijks geïncasseerd.</div>
            <div className="font-semibold text-[var(--text)] self-center">Per maand</div>
            <div className="bg-[var(--navy3)] border border-[var(--border)] rounded-xl p-4 text-[var(--text2)]">Elke maand een factuur met betaallink.</div>
            <div className="bg-[var(--navy3)] border border-[var(--border)] rounded-xl p-4 text-[var(--text2)]">Elke maand automatisch geïncasseerd.</div>
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="py-20 px-[5%]" id="faq">
        <Container narrow>
          <h2 className="font-outfit font-bold text-[var(--text)] text-2xl mb-8 text-center">Veelgestelde vragen over prijzen</h2>
          <div className="flex flex-col gap-3">
            {faqs.map(faq => (
              <details
                key={faq.question}
                className="group bg-[var(--navy3)] border border-[var(--border)] rounded-xl px-6 py-4 hover:border-[rgba(10,187,214,.3)] transition-colors"
              >
                <summary className="font-semibold text-[var(--text)] text-[.95rem] cursor-pointer list-none flex items-center justify-between gap-4">
                  {faq.question}
                  <span className="text-[var(--accent)] text-xl group-open:rotate-45 transition-transform leading-none shrink-0" aria-hidden="true">+</span>
                </summary>
                <p className="text-[var(--muted2)] text-sm leading-relaxed mt-3">{faq.answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <Cta />
    </>
  )
}
