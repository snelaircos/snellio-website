export const SITE = {
  name:          'Snellio',
  url:           'https://snellio.nl',
  appUrl:        'https://app.snellio.nl',
  email:         'info@snellio.nl',
  phone:         '+31855005505', // 085-5005505: nummer op het Google Bedrijfsprofiel en in de WhatsApp-knop
  company:       'Snellio',
  adres:         'Schepen van Allerpad 17, 6831 MX Arnhem',
  kvk:           '69499829',
  founded:       '2024',
  description:   'CRM-software voor HVAC- en koeltechnisch installateurs. Werkbonnen, installatiebeheer, werkregistratie en F-gassenbalans zoals BRL 100 vraagt, en flesregistratie in één platform.',
  twitterHandle: '@snellio',
  defaultLocale: 'nl-NL',
} as const

// Publieke profielen die Snellio zelf beheert en die de naam "Snellio" voeren.
// Alleen deze gaan in Organization.sameAs (lib/schemas.ts); geen reviewsites,
// directories of persoonlijke profielen. Leeg laten tot de URL bekend is: lege
// waarden worden overgeslagen. Zie docs/seo-geo/06-schema-entity.md.
export const PROFIELEN: Record<'linkedin' | 'googleBedrijfsprofiel' | 'youtube', string> = {
  // Bedrijfspagina, aangeleverd door Rudy Snel op 15-09-2026.
  linkedin:              'https://www.linkedin.com/company/snellio/',
  // Google Bedrijfsprofiel (Maps-link), aangeleverd door Rudy Snel op 15-09-2026.
  googleBedrijfsprofiel: 'https://maps.google.com/?cid=10549948811825979100',
  // Kanaal "Snellio", beschrijving en link naar snellio.nl gecontroleerd 15-09-2026.
  youtube:               'https://www.youtube.com/channel/UCMhOEmzAdSPIhJShbwUStpA',
}

// KvK-nummer van de eenmanszaak (ook in public/llms.txt). Gaat als
// Organization.identifier in het schema; een KvK-zoek-URL is geen stabiel
// profiel en hoort niet in sameAs.
export const KVK_NUMMER = '69499829'

// Prijzen per 1 januari 2027 (Rudy, 24-11-2026): alle getoonde prijzen zijn
// EXCLUSIEF btw; de klant betaalt er 21% btw bovenop. Moet gelijk lopen met
// ladder nieuw_2027 in lib/subscriptions/pricing.ts van de app. Eén bron voor
// de vermelding zodat die overal op de site identiek is.
export const BTW = { short: 'excl. btw', lang: 'Alle prijzen zijn exclusief 21% btw.' } as const
// Automotive (stil sinds 09-10-2026) houdt zijn eigen prijzen incl. btw.
export const BTW_AUTOMOTIVE = { short: 'incl. 21% btw' } as const

// Versie van de juridische documenten (voorwaarden + bijlagen, privacybeleid).
// LET OP: de app-repo (snellio-app) moet exact dezelfde strings gebruiken —
// het versienummer wordt gelogd bij acceptatie (art. 3.2 voorwaarden).
// Twee versies naast elkaar (Rudy 07-12-2026): versie 2.1 (art. 5.3 prijzen
// excl. btw, 5.4 prijswijzigingen en CPI-indexatie, 5.5 looptijd) geldt voor
// nieuwe aanmeldingen, vanaf de deploy. Versie 2.0 blijft gelden voor iedereen
// die zich eerder aanmeldde; die tekst staat vast op /voorwaarden/versie-2-0.
// Geen aankondiging, want voor bestaande klanten verandert er niets.
// De app (lib/platform/juridisch.ts) gebruikt dezelfde versies en links.
export const VOORWAARDEN = {
  versie: '2.1',
  // Deploydatum van 2.1 in de kop (Rudy 07-12-2026). null tot de deploy; wordt
  // gezet door scripts/zet-datum-2-1.ts in de app-repo (--site).
  datum: '7 december 2026' as string | null,
  vorige: { versie: '2.0', datum: '5 september 2026', pad: '/voorwaarden/versie-2-0' },
} as const

export const NAV_ITEMS = [
  { label: 'Functies', href: '/features' },
  { label: 'Prijzen',  href: '/pricing'  },
  { label: 'Blog',     href: '/blog'     },
  { label: 'Contact',  href: '/contact'  },
] as const

// ── HVAC-prijsmodel per 1-1-2027 (excl. btw) ────────────────────────────────
// Elk pakket bevat álle Snellio-functies. Het prijsverschil zit in de grootte
// van het bedrijf (aantal monteurs); Enterprise bevat daarnaast de
// AI-assistent, eigen maildomein, onboarding en voorrang bij support.
// Starter wordt niet meer aangeboden. Bestaande klanten met een vastgezet
// tarief houden dat; dat staat niet op de site.
//
// Niemand kiest op de site een pakket. Elke klant start met 14 dagen gratis
// en kiest pas in de app, tijdens de trial, abonnement en betaalwijze. De
// site doet dus geen checkout, geen Mollie en geen mandaat.
export const TRIAL_DAGEN = 14
// Jaarbetaling = 10 maandbedragen voor 12 maanden gebruik (2 maanden gratis).
export const JAAR_MAANDEN_BETAALD = 10
// Anker van de maand/jaar-schakelaar op de homepage en /pricing. Een link naar
// #jaarprijzen zet de schakelaar op jaar (components/ui/PeriodeSchakelaar.tsx).
// Hier en niet in dat client-bestand: een servercomponent krijgt een export uit
// een 'use client'-bestand niet als tekst binnen.
export const JAARPRIJZEN_ANKER = 'jaarprijzen'

export type HvacPlanId = 'basis' | 'pro' | 'enterprise'

/** Boven dit aantal monteurs geen zelfbediening: offerte op maat. */
export const ZELFBEDIENING_MAX_MONTEURS = 15
/** AI-assistent als losse module bij Basis en Pro (in Enterprise inbegrepen). */
export const AI_MODULE = { label: 'AI-assistent', prijs: 49 } as const

export interface HvacPlan {
  id:        HvacPlanId
  name:      string
  /** Korte doelgroep-zin op de kaart. */
  tagline:   string
  /** Iets langere omschrijving van de doelgroep. */
  audience:  string
  price:     { month: number; year: number }
  monteurs:  {
    inbegrepen: number
    /** Meerprijs per extra monteur per maand, vanaf monteur nr. `vanafMonteur`. */
    extra?:     { vanafMonteur: number; prijs: number }
    /** Maximaal aantal monteurs in dit pakket. */
    max:        number
  }
  /** Extra's bovenop de functies die in elk pakket zitten. */
  inclusief?: string[]
  installaties: { max: number | null; label: string }
  featured?: boolean
  badge?:    string
}

export const PLANS: HvacPlan[] = [
  {
    id:       'basis',
    name:     'Basis',
    tagline:  'Voor de zelfstandige installateur.',
    audience: "Zelfstandig installateur of ZZP'er die Snellio volledig gebruikt.",
    price:    { month: 39, year: 390 },
    monteurs: { inbegrepen: 1, max: 1 },
    installaties: { max: null, label: 'Onbeperkt installaties' },
  },
  {
    id:       'pro',
    name:     'Pro',
    tagline:  'Voor teams tot 5 monteurs.',
    audience: 'Kleine installatiebedrijven met 2 tot 5 monteurs.',
    price:    { month: 69, year: 690 },
    monteurs: { inbegrepen: 3, extra: { vanafMonteur: 4, prijs: 15 }, max: 5 },
    installaties: { max: null, label: 'Onbeperkt installaties' },
    featured: true,
    badge:    'Meest gekozen',
  },
  {
    id:       'enterprise',
    name:     'Enterprise',
    tagline:  'Voor bedrijven vanaf 6 monteurs.',
    audience: 'Groeiende installatiebedrijven met 6 tot 15 monteurs.',
    price:    { month: 149, year: 1490 },
    monteurs: { inbegrepen: 8, extra: { vanafMonteur: 9, prijs: 12 }, max: 15 },
    installaties: { max: null, label: 'Onbeperkt installaties' },
    inclusief: ['AI-assistent', 'Eigen maildomein', 'Onboarding', 'Voorrang bij support'],
    badge:    'Voor groeiende teams',
  },
]

// Functies die in élk pakket zitten. Alleen functies die aantoonbaar in de
// app bestaan (vergelijk /features en FEATURES in lib/pakket.ts van de app).
export const INBEGREPEN = [
  { icon: '👥', label: 'CRM: klanten, locaties & contactpersonen' },
  { icon: '🏠', label: 'Installatiebeheer & digitaal logboek (QR-kenplaat)' },
  { icon: '📋', label: 'Werkbonnen met digitale handtekening' },
  { icon: '📅', label: 'Planning & Google Calendar-sync' },
  { icon: '🧾', label: 'Facturatie met iDEAL-betaallink' },
  { icon: '❄️', label: 'F-gassen & koudemiddelregistratie' },
  { icon: '📄', label: 'BRL 100-werkregistratie' },
  { icon: '📊', label: 'Dashboard & rapportages' },
  { icon: '🔗', label: 'Gratis koppeling WeFact, Moneybird & Exact Online' },
  { icon: '🔐', label: 'Klantportaal' },
  { icon: '🦺', label: 'TRA, werkvergunning & LMRA bij R290' },
] as const

// ── BRL 100 v3.0-handboek (15-10-2026) ──────────────────────────────────────
// Een document bij jaarbetaling, geen functie: "alle functies in elk pakket"
// blijft waar. Alleen een jaarabonnement (Basis, Pro en Enterprise) krijgt
// het volledige handboek; een maandabonnement, ook Enterprise, en de
// proefperiode zien een voorbeeld (besluit Rudy 25-11-2026). Moet gelijk lopen met HANDBOEK_PAKKETTEN in
// lib/handboek/toegang.ts van de app. Formuleringen: rijen 30 t/m 36 van
// docs/seo-geo/02-feature-factcheck.md. Nooit "goedgekeurd", "gecertificeerd",
// "erkend door" of "partner van". Kiwa en Bureau Veritas alleen in de zin uit
// `bewijs`, als tekst, zonder logo (Rudy 10-12-2026).
export const HANDBOEK = {
  pakketten:    ['basis', 'pro', 'enterprise'] as readonly HvacPlanId[],
  hoofdstukken: 57,
  // Wat een installatiebedrijf kwijt is om een handboek te laten opstellen,
  // excl. btw. Bron: Rudy betaalde zelf €2.350 excl. btw bij een
  // certificeringsorganisatie, daarna kwamen nog de certificeringskosten van
  // Kiwa (akkoord Rudy 10-12-2026). Alleen als "al snel meer dan" of
  // "waarde ruim".
  waarde:       2000,
  // Bewijszin, alleen in deze vorm (Rudy 10-12-2026). Geen tenantnamen.
  bewijs:       'Handboeken uit Snellio zijn geaccepteerd bij audits van Kiwa en Bureau Veritas.',
  // Indeling uit lib/handboek/delen.ts en content/brl100 van de app (15-10-2026).
  delen: [
    { code: '0', titel: 'Inleiding',                aantal: 2,  voorbeeld: 'Inhoudsopgave, termen en definities' },
    { code: 'A', titel: 'Strategisch beleid',       aantal: 7,  voorbeeld: 'Beleidsverklaring, scope, rollen en directiebeoordeling' },
    { code: 'B', titel: 'Planning',                 aantal: 2,  voorbeeld: 'Wettelijke eisen, doelstellingen en maatregelen' },
    { code: 'C', titel: 'Uitvoering',               aantal: 13, voorbeeld: 'Procedures voor installatie, onderhoud, logboek, TRA, EVD en ATEX' },
    { code: 'D', titel: 'Ondersteuning',            aantal: 7,  voorbeeld: 'BRL 200-opleiding, meetmiddelen, klachten, uitbesteding en interne audit' },
    { code: 'E', titel: 'Werkinstructies',          aantal: 12, voorbeeld: 'Drukbeproeving, vacuümeren, lekcontrole, vullen, terugwinnen en PBM' },
    { code: 'F', titel: 'Formulieren en registers', aantal: 14, voorbeeld: 'Logboek, F-gassenregistratie en -balans, meetinstrumenten en flessenkaarten' },
  ],
  href:         '/brl-100-handboek',
  badge:        'Inbegrepen bij een jaarabonnement',
  disclaimer:   'Gebaseerd op BRL 100 v3.0. Het handboek vervangt de beoordeling door je certificerende instelling niet.',
  regel: {
    inbegrepen: 'Inclusief BRL 100 v3.0-handboek',
    // Compacte prijsrij op de homepage, mobiel: zonder waarde (Rudy 10-12-2026).
    inbegrepenKort: 'Inclusief BRL 100-handboek',
    alleenJaar: 'BRL 100-handboek alleen bij jaarabonnement',
    vanafBasis: 'BRL 100-handboek vanaf Basis (jaar)',
  },
  // Zelfde vraag en antwoord op de homepage, /pricing en /brl-100-handboek.
  faq: {
    question: 'Zit het BRL 100-handboek bij elk abonnement?',
    answer:   'Alleen bij een jaarabonnement, bij Basis, Pro en Enterprise. Bij een maandabonnement en in de proefperiode zie je een voorbeeld: de inhoudsopgave en het eerste hoofdstuk, zonder je eigen gegevens. Het handboek mag je gebruiken zolang je abonnement loopt. Stopt je jaarabonnement, dan kun je het nog 30 dagen lezen.',
  },
} as const

// ── Automotive (aparte verticale, nog in ontwikkeling) ───────────────────────
export interface Plan {
  id:       string
  name:     string
  tagline:  string
  price:    { month: string; year: string }
  featured: boolean
  badge?:   string
  cta:      string
  href:     string
  features: { label: string; included: boolean }[]
  extras:   string[]
}

export const AUTOMOTIVE_PLANS: Plan[] = [
  {
    id:       'starter',
    name:     'Starter',
    tagline:  'Tot 50 voertuigen · 1 monteur',
    price:    { month: '10', year: '100' },
    featured: false,
    cta:      'Hou mij op de hoogte',
    href:     '/contact',
    features: [
      { label: 'Tot 50 voertuigen',                 included: true  },
      { label: 'Onbeperkt klanten',                 included: true  },
      { label: 'Werkorders & handelingen',          included: true  },
      { label: 'Kenteken-lookup via RDW',           included: true  },
      { label: 'PDF werkbon',                       included: true  },
      { label: 'Onderdelen-koppeling leverancier',  included: false },
      { label: 'Klant-akkoord-flow',                included: false },
      { label: 'Gratis boekhoudkoppeling (WeFact, Moneybird, Exact)', included: true  },
      { label: 'Meerdere monteurs',                 included: false },
    ],
    extras: [],
  },
  {
    id:       'basis',
    name:     'Basis',
    tagline:  'Onbeperkte voertuigen · 1 monteur',
    price:    { month: '29', year: '290' },
    featured: false,
    cta:      'Hou mij op de hoogte',
    href:     '/contact',
    features: [
      { label: 'Onbeperkte voertuigen',             included: true  },
      { label: 'Onbeperkt klanten',                 included: true  },
      { label: 'Werkorders & handelingen',          included: true  },
      { label: 'Kenteken-lookup via RDW',           included: true  },
      { label: 'Klant-akkoord-flow',                included: true  },
      { label: 'PDF werkbon',                       included: true  },
      { label: 'Onderdelen-koppeling leverancier',  included: false },
      { label: 'Gratis boekhoudkoppeling (WeFact, Moneybird, Exact)', included: true  },
      { label: 'Meerdere monteurs',                 included: false },
    ],
    extras: ['Planning module', 'Facturatie vanuit werkorder'],
  },
  {
    id:       'pro',
    name:     'Pro',
    tagline:  'Volledig pakket · Tot 5 monteurs',
    price:    { month: '69', year: '690' },
    featured: true,
    badge:    'Meest gekozen',
    cta:      'Hou mij op de hoogte →',
    href:     '/contact',
    features: [
      { label: 'Onbeperkte voertuigen',             included: true },
      { label: 'Onbeperkt klanten',                 included: true },
      { label: 'Werkorders & handelingen',          included: true },
      { label: 'Kenteken-lookup via RDW',           included: true },
      { label: 'Onderdelen-koppeling leverancier',  included: true },
      { label: 'Klant-akkoord-flow',                included: true },
      { label: 'Gratis boekhoudkoppeling (WeFact, Moneybird, Exact)', included: true },
      { label: 'Tot 5 monteurs',                    included: true },
    ],
    extras: ['Planning module', 'Extra monteurs'],
  },
  {
    id:       'enterprise',
    name:     'Enterprise',
    tagline:  'Alles inclusief · 5+ monteurs',
    price:    { month: '129', year: '1.290' },
    featured: false,
    cta:      'Contact opnemen',
    href:     '/contact',
    features: [
      { label: 'Alles uit Pro',                     included: true },
      { label: 'Planning module inbegrepen',        included: true },
      { label: 'Boekhoudkoppeling inbegrepen',      included: true },
      { label: '5 monteurs standaard',              included: true },
      { label: 'Extra monteurs lage meerprijs',     included: true },
      { label: 'Prioriteit support',                included: true },
      { label: 'Klantportaal inbegrepen',           included: true },
    ],
    extras: [],
  },
]

// Badges op /f-gassen-registratie, /features en Certifications. BRL 100 v3.0
// kent deelgebieden I, II en III (categorieën horen bij BRL 200). Geen
// EPBD-claim: niet bevestigd in docs/seo-geo/02-feature-factcheck.md.
export const CERTS = [
  'BRL 100 deelgebied I',
  'Verordening (EU) 2024/573',
  'R290 en brandbare koudemiddelen',
] as const
