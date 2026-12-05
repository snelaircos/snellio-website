import type { Metadata } from 'next'
import Image             from 'next/image'
import Link              from 'next/link'
import { buildMetadata }  from '@/lib/metadata'
import { breadcrumbSchema, faqSchema } from '@/lib/schemas'
import JsonLd    from '@/components/seo/JsonLd'
import Container from '@/components/ui/Container'
import Button    from '@/components/ui/Button'
import Cta       from '@/components/sections/Cta'
import { CERTS, TRIAL_DAGEN } from '@/lib/constants'

export const metadata: Metadata = buildMetadata({
  title:       'Functies, Wat kan Snellio?',
  description: 'Ontdek alle functies van Snellio: werkbonnen, digitaal logboek met QR-kenplaten, werkregistratie en F-gassenbalans zoals BRL 100 vraagt, flesregistratie, facturatie en Google Calendar sync. Alles voor de HVAC-installateur.',
  path:        '/features',
})

const faqs = [
  { question: 'Legt Snellio de werkregistratie voor BRL 100 automatisch vast?',
    answer:   'Ja. Elke koeltechnische handeling die je op de werkbon invult, komt in de werkregistratie per installatie en per circuit, zoals BRL 100 §2.5.2 vraagt, en in de F-gassenbalans. Je hoeft niets handmatig over te typen.' },
  { question: 'Kan ik kenplaten printen vanuit Snellio?',
    answer:   'Ja. Heb je een kenplaatprinter, dan print je per installatie direct vanuit Snellio een kenplaat met de velden uit art. 12 en een QR-code. Wie de QR-code scant, opent het digitale logboek van die installatie met alle specificaties en de volledige werk-historie.' },
  { question: 'Werkt de app ook offline?',
    answer:   'Nee. Snellio werkt in de browser en heeft een internetverbinding nodig. Zonder verbinding kun je geen werkbon invullen.' },
  { question: 'Maakt Snellio een TRA en LMRA bij werk met R290?',
    answer:   'Ja. Werk je aan een installatie met een brandbaar koudemiddel, dan zet Snellio bij de werkorder een veiligheidsdossier klaar: een TRA met risico’s en beheersmaatregelen uit de risicocatalogus, een werkvergunning waar die nodig is, en een LMRA die de monteur ter plaatse invult en aftekent. Snellio levert de formulieren en de vastlegging; de beoordeling van de klus en de RI&E blijven bij de werkgever.' },
  { question: 'Kan ik meerdere monteurs toevoegen?',
    answer:   'Ja. Pro heeft 3 monteurs inbegrepen (daarna €15 per extra monteur per maand, tot en met 5), Enterprise 8 monteurs (daarna €12 per extra monteur, tot en met 15). Bij meer dan 15 monteurs maken we een offerte. Bedragen excl. btw. Je kunt per monteur rechten en Google Calendar instellen. Alle functies zijn in elk pakket gelijk.' },
]

const details = [
  {
    icon: '📋', title: 'Werkbonnen & digitale handtekening',
    items: [
      'Digitale werkbon met klanthandtekening ter plaatse',
      'PDF werkbon automatisch gegenereerd',
      'Per handeling een eigen PDF met de certificaatnummers van je bedrijf en je monteur en de handtekening van de klant',
      'Drukproef en vacuüm: zonder hoge druk, einddruk en standtijd kan de bon niet getekend worden',
      'Versturen per e-mail direct na uitvoering',
      'Koeltechnische handelingen per type: inbedrijfstelling, lektest, vacuüm, F-gas',
    ],
  },
  {
    icon: '❄️', title: 'F-gassen & koudemiddelregistratie',
    items: [
      'Flesregistratie en F-gassenbalans zoals BRL 100 vraagt',
      'F-gassenbalans per koudemiddel in kilogram en CO₂-equivalent, met het GWP',
      'Flessenkaart per cilinder, in- en uitgaand, als PDF',
      'Automatische gram-/kg-berekening per handeling',
      'Track & trace per fles en installatie',
      'Digitaal logboek per installatie (art. 7 EU F-gas 2024/573), als PDF en via QR op de kenplaat',
      'Logboek ook in het klantportaal van de exploitant, tenzij je dat uitzet',
      'Lekcontrole in de forecast vanaf 5 ton CO₂-equivalent, met de termijn uit art. 5 lid 6',
      'Waarschuwing bij lektest en ijkdatum lekdetector',
    ],
  },
  {
    icon: '🗂️', title: 'Auditmap & kwaliteitssysteem',
    items: [
      'Auditmap: de voorbereidingslijst van de auditor als checklist, 19 punten in groen, oranje, rood of grijs',
      'Peildatum, periode en een steekproef van werkbonnen',
      'Export als één ZIP met inhoudsopgave en een kruisverwijzing van BRL-eis naar handboek',
      'BRL 100 v3.0-handboek met je eigen bedrijfsgegevens en digitaal ondertekende beleidsverklaring (Basis, Pro en Enterprise met jaarbetaling)',
      'Directiebeoordeling en verslag interne audit, digitaal ondertekend, als PDF',
      'Klachtenregistratie met maatregelen en streefdatum',
    ],
  },
  {
    icon: '📏', title: 'Meetmiddelen & kalibratie',
    items: [
      'Register met kalibratiedatum, kalibratierapporten en aankoopfactuur',
      'Kalibratie-interval per soort meetmiddel',
      'Standaardset meetmiddelen per monteur in te stellen, al ingevuld op de werkbon',
      'Eigen controle vastleggen en ondertekenen, met testcertificaat als PDF',
      'Melding in je dashboard 30 en 7 dagen voordat de kalibratie verloopt',
      'Bedrijfsdocumenten zoals het KvK-uittreksel met vervaldatum',
    ],
  },
  {
    icon: '📄', title: 'BRL 100-registraties en persoonscertificaten',
    items: [
      'Werkregistratie per installatie en per circuit, zoals BRL 100 §2.5.2 vraagt',
      'Kopie van de werkregistratie voor de eigenaar of exploitant, digitaal',
      'Export als PDF, Excel en CSV, de auditmap als ZIP voor de auditor',
      'BRL 200-nummer van je monteurs in de monteursinstellingen',
      'Digitale handtekening inclusief klantbevestiging',
    ],
  },
  {
    icon: '🧾', title: 'Facturatie & betalingen',
    items: [
      'Factureer direct vanuit een werkorder',
      'iDEAL betaallink via Mollie',
      'Gratis koppeling met WeFact, Moneybird en Exact Online',
      'Eigen verzenddomein koppelen',
      'Concept → definitief factuurnummer bij verzenden',
    ],
  },
  {
    icon: '📅', title: 'Planning & Google Calendar',
    items: [
      'Werkorders als agenda-events in Google Calendar',
      'Per monteur instelbaar',
      'Automatische synchronisatie bij aanmaken werkorder',
      'Klantlocatie en telefoonnummer in afspraakdetails',
    ],
  },
  {
    icon: '📊', title: 'Overzicht & rapportage',
    items: [
      'Dashboard met openstaande en uitgevoerde werkorders',
      'F-gas balans per periode',
      'Forecast van geplande werkzaamheden',
      'Export als PDF, Excel en CSV',
      'Volledige back-up als ZIP met al je gegevens in CSV en JSON (hoofdaccount)',
    ],
  },
]

export default function FeaturesPage() {
  return (
    <>
      <JsonLd schema={[
        breadcrumbSchema([{ name: 'Home', href: '/' }, { name: 'Functies', href: '/features' }]),
        faqSchema(faqs),
      ]} />

      {/* Hero */}
      <section className="pt-32 pb-20 px-[5%] text-center">
        <Container>
          <p className="font-mono text-[.65rem] text-[var(--accent)] uppercase tracking-[.14em] mb-3">Functies</p>
          <h1 className="font-outfit font-black text-[var(--text)] tracking-tight leading-tight mb-5"
              style={{ fontSize: 'clamp(2.2rem, 5vw, 3.6rem)' }}>
            Alles wat je nodig hebt,<br />
            <span className="text-[var(--accent)]">niets wat je niet gebruikt.</span>
          </h1>
          <p className="text-[var(--text2)] text-lg leading-relaxed max-w-xl mx-auto mb-10">
            Snellio is gebouwd door een installateur, voor installateurs. Iedere functie is ingegeven door echte werksituaties in de koeltechniek.
          </p>
          <Button href="/registreren" size="lg">Start {TRIAL_DAGEN} dagen gratis →</Button>
        </Container>
      </section>

      {/* Feature details */}
      <section className="py-16 px-[5%]">
        <div className="mx-auto max-w-7xl grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {details.map((d, i) => (
            <article key={d.title} className="reveal p-7 bg-[var(--navy3)] rounded-2xl border border-[var(--border)] hover:border-[rgba(10,187,214,.25)] transition-all duration-300 hover:-translate-y-1" style={{ transitionDelay: `${i*50}ms` }}>
              <div className="text-3xl mb-4">{d.icon}</div>
              <h2 className="font-outfit font-bold text-[var(--text)] text-lg mb-4">{d.title}</h2>
              <ul className="flex flex-col gap-2.5 list-none">
                {d.items.map(item => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--text2)]">
                    <span className="text-[var(--green)] font-bold shrink-0 mt-px">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center text-sm leading-relaxed text-[var(--text2)]">
          Wat de auditor van je administratie vraagt, lees je bij{' '}
          <Link href="/brl-100-software" className="text-[var(--accent)] font-medium hover:underline">BRL 100 software</Link>.
          Hoe de auditmap werkt, staat op{' '}
          <Link href="/brl-100-versie-3" className="text-[var(--accent)] font-medium hover:underline">BRL 100 versie 3.0</Link>.
        </p>
      </section>

      {/* ── Veiligheidsdossier bij brandbaar koudemiddel ── */}
      <section className="py-20 px-[5%] border-y border-[var(--border)] bg-[var(--navy3)]">
        <Container>
          <div className="text-center mb-12">
            <span className="inline-block bg-[var(--green)] text-white text-[.65rem] font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-4">
              Nieuw
            </span>
            <h2 className="font-outfit font-black text-[var(--text)] text-2xl md:text-3xl tracking-tight mb-4">
              Veiligheidsdossier bij R290 en ander brandbaar koudemiddel
            </h2>
            <p className="text-[var(--text2)] text-base leading-relaxed max-w-2xl mx-auto">
              Werk je aan propaan, dan hoort er vóór aanvang een dossier klaar te liggen. Snellio maakt
              het aan bij de werkorder: een TRA met de risico&apos;s en beheersmaatregelen, een
              werkvergunning waar die nodig is, en een LMRA (Last Minute Risk Analysis) die de monteur ter
              plaatse invult. Een LMRA is geen wettelijke eis, maar een gangbare laatste check op locatie.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-10">
            {[
              {
                icon: '🧯', title: 'TRA vooraf',
                desc: 'Vink de werkzaamheden aan uit de risicocatalogus. Bij R290 staan ventilatie, gasdetectie, ontstekingsbronnen en de ATEX-zone standaard aan, elk met de bijbehorende beheersmaatregel en PBM’s.',
              },
              {
                icon: '📋', title: 'Werkvergunning erbij',
                desc: 'Solderen, ander heet werk of een besloten ruimte vraagt om een vergunning. Nummer, geldigheid, gasmeting, LEL-percentage, zone-afzetting en brandwacht leg je vast in hetzelfde dossier.',
              },
              {
                icon: '✅', title: 'LMRA op locatie',
                desc: 'De monteur loopt de punten af op zijn telefoon, meldt of de situatie is gewijzigd en besluit: veilig starten of stoppen. Per dag en per monteur opnieuw, met digitale handtekening.',
              },
            ].map(k => (
              <article key={k.title} className="bg-[var(--navy2)] border border-[var(--border)] rounded-2xl p-7">
                <div className="text-3xl mb-4">{k.icon}</div>
                <h3 className="font-outfit font-bold text-[var(--text)] text-lg mb-2">{k.title}</h3>
                <p className="text-[var(--muted2)] text-sm leading-relaxed">{k.desc}</p>
              </article>
            ))}
          </div>

          <p className="text-center text-[var(--muted2)] text-sm leading-relaxed max-w-3xl mx-auto">
            Snellio levert de formulieren en legt alles vast, inclusief handtekeningen van uitvoerder,
            toezichthouder en klant met naam, datum en tijdstip, en een tijdlijn per dossier voor de audit.
            In de auditmap is een dossier pas volledig als de TRA ondertekend is en de LMRA getekend is
            vóór de eerste registratie op de werkbon. De beoordeling van de klus en de RI&amp;E blijven
            bij de werkgever.
          </p>
        </Container>
      </section>

      {/* ── NIEUW: Digitaal logboek + QR-kenplaten ── */}
      <section className="py-20 px-[5%] bg-[var(--navy2)]">
        <Container>
          <div className="text-center mb-12">
            <span className="inline-block bg-[var(--green)] text-white text-[.65rem] font-bold px-3 py-1 rounded-full uppercase tracking-wide mb-4">
              Nieuw
            </span>
            <h2 className="font-outfit font-black text-[var(--text)] text-2xl md:text-3xl tracking-tight mb-4">
              Digitaal logboek, te openen via de QR-code op de kenplaat
            </h2>
            <p className="text-[var(--text2)] text-base leading-relaxed max-w-2xl mx-auto">
              Elke installatie in Snellio heeft een eigen digitaal logboek. Print de kenplaat met
              QR-code direct vanuit Snellio en iedereen die bij de installatie staat, scant zich
              naar de volledige historie.
            </p>
          </div>

          {/* Echte kenplaat zoals Snellio hem print (gegenereerd met de
              productie-generator; QR wijst naar /demo) */}
          <div className="max-w-xl mx-auto mb-12">
            <div className="rounded-xl overflow-hidden bg-white shadow-[0_16px_48px_rgba(15,33,51,.14)] ring-1 ring-[rgba(10,187,214,.25)]">
              <Image
                src="/kenplaat-voorbeeld.png"
                alt="Kenplaat van een koelinstallatie geprint vanuit Snellio, met de velden uit art. 12: installatie-identificatienummer, koudemiddel R-32 met GWP, nominale vulling en CO₂-equivalent, plus een QR-code naar het digitale logboek"
                width={1400}
                height={933}
                className="w-full h-auto block"
                sizes="(min-width: 768px) 576px, 92vw"
              />
            </div>
            <p className="text-center text-[var(--muted2)] text-xs mt-3">
              Zo rolt de kenplaat uit de printer: de velden uit art. 12 plus een QR-code naar het logboek. Scan hem gerust.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 mb-10">
            {[
              {
                nr: '1', icon: '🖨️', title: 'Print de kenplaat',
                desc: 'Heb je een kenplaatprinter, dan print je per installatie een kenplaat met de velden uit art. 12 en een QR-code: koudemiddel, GWP, nominale vulling, CO₂-equivalent en je BRL-nummers.',
              },
              {
                nr: '2', icon: '🏷️', title: 'Plak hem op de installatie',
                desc: 'De kenplaat komt op de unit te zitten, netjes geprint in plaats van handgeschreven. De velden uit art. 12 van Verordening (EU) 2024/573 staan erop.',
              },
              {
                nr: '3', icon: '📱', title: 'Scan en zie het logboek',
                desc: 'Wie de QR-code scant, opent direct het digitale logboek: specificaties en volledige werk-historie van de installatie, zonder klantgegevens.',
              },
            ].map(stap => (
              <article key={stap.nr} className="relative bg-[var(--navy3)] border border-[var(--border)] rounded-2xl p-7">
                <span className="absolute top-5 right-6 font-outfit font-black text-4xl text-[rgba(10,187,214,.15)]">{stap.nr}</span>
                <div className="text-3xl mb-4">{stap.icon}</div>
                <h3 className="font-outfit font-bold text-[var(--text)] text-lg mb-2">{stap.title}</h3>
                <p className="text-[var(--muted2)] text-sm leading-relaxed">{stap.desc}</p>
              </article>
            ))}
          </div>

          <ul className="flex flex-col sm:flex-row sm:flex-wrap justify-center gap-x-8 gap-y-2.5 list-none max-w-3xl mx-auto">
            {[
              'Logboek vult zichzelf vanuit werkorders en F-gas registratie',
              'Monteurs zien ter plekke de complete historie',
              'Logboek per installatie met de gegevens uit art. 7',
            ].map(punt => (
              <li key={punt} className="flex items-start gap-2.5 text-sm text-[var(--text2)]">
                <span className="text-[var(--green)] font-bold shrink-0 mt-px">✓</span>
                {punt}
              </li>
            ))}
          </ul>

          <p className="text-center mt-8">
            <Link href="/blog/digitaal-logboek-qr-kenplaat" className="text-[var(--accent)] text-sm font-medium hover:underline">
              Lees hoe het digitale logboek werkt →
            </Link>
          </p>
        </Container>
      </section>

      {/* Certificeringen */}
      <section className="py-16 px-[5%] border-y border-[var(--border)] bg-[var(--navy3)]">
        <Container>
          <h2 className="font-outfit font-bold text-[var(--text)] text-2xl mb-6 text-center">Gebouwd voor BRL 100 en Verordening (EU) 2024/573</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {CERTS.map(cert => (
              <span key={cert} className="inline-flex items-center gap-2 bg-[var(--navy)] border border-[var(--border)] text-[var(--text2)] text-xs font-mono px-4 py-2 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[var(--cyan)]" />
                {cert}
              </span>
            ))}
          </div>
        </Container>
      </section>

      {/* Planning preview */}
      <section className="py-20 px-[5%] bg-[var(--navy2)]">
        <Container>
          <p className="font-mono text-[.65rem] text-[var(--accent)] uppercase tracking-[.14em] text-center mb-3">
            Planning module
          </p>
          <h2 className="font-outfit font-black text-[var(--text)] text-2xl md:text-3xl tracking-tight text-center mb-10">
            Plan werkorders en monteurs in één oogopslag
          </h2>
          <div
            className="relative rounded-2xl overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(10,187,214,.12) 0%, rgba(0,144,184,.06) 100%)',
              border: '1px solid rgba(10,187,214,.2)',
              boxShadow: '0 0 0 1px rgba(10,187,214,.08), 0 32px 80px rgba(0,0,0,.5), 0 0 60px rgba(10,187,214,.08)',
            }}
          >
            <div
              className="flex items-center gap-2 px-4 py-3 border-b"
              style={{ background: 'rgba(244,247,250,.95)', borderColor: 'var(--border)' }}
            >
              <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <span className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <span className="w-3 h-3 rounded-full bg-[#28c840]" />
              <div
                className="ml-4 flex-1 max-w-xs h-5 rounded-md text-[.65rem] font-mono flex items-center px-2.5"
                style={{ background: 'rgba(15,33,51,.05)', color: 'rgba(15,33,51,.45)' }}
              >
                app.snellio.nl/planning
              </div>
            </div>
            <Image
              src="/planning-preview.png"
              alt="Snellio planning module, werkorders en monteurs gepland in een week-overzicht met Google Calendar synchronisatie voor HVAC- en koeltechnische installateurs"
              width={1120}
              height={550}
              className="w-full h-auto block"
              sizes="(min-width: 1280px) 1152px, 100vw"
            />
          </div>
        </Container>
      </section>

      {/* FAQ: zichtbaar én in het schema, uit dezelfde array */}
      <section className="py-20 px-[5%]">
        <Container narrow>
          <h2 className="font-outfit font-black text-[var(--text)] text-2xl md:text-3xl tracking-tight text-center mb-8">
            Veelgestelde vragen
          </h2>
          <div className="space-y-3">
            {faqs.map(faq => (
              <details
                key={faq.question}
                className="group rounded-xl border border-[var(--border)] bg-white px-6 py-4 transition-colors hover:border-[rgba(10,187,214,.3)]"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[.95rem] font-semibold text-[var(--text)]">
                  {faq.question}
                  <span className="shrink-0 text-xl leading-none text-[var(--accent)] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--muted2)]">{faq.answer}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <Cta />
    </>
  )
}
