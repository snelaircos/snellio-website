// Gedeelde bron voor blogartikelen. Gebruikt door de blog-index, de
// artikel-pagina ([slug]) én de sitemap, zodat lijst, detail en
// zoekmachine-aanmelding nooit uit elkaar kunnen lopen.
//
// Content-notatie: platte tekst (whitespace-pre-line), **vet** en
// [linktekst](/interne-url) worden door de mini-renderer in
// app/blog/[slug]/page.tsx omgezet.
//
// In productie later te vervangen door CMS of MDX.

import { TRIAL_DAGEN } from './constants'

export interface Post {
  slug:        string
  title:       string
  description: string   // meta description + excerpt op de index
  category:    string
  date:        string   // weergave, bv. '15 januari 2025'
  dateISO:     string   // machine-leesbaar voor schema.org + sitemap
  // Dag van de laatste inhoudelijke wijziging (deploydag). Gaat naar
  // BlogPosting.dateModified, og:article:modified_time, de sitemap en de
  // zichtbare regel "Bijgewerkt op". Zonder valt dateISO in.
  dateModifiedISO?: string
  // Leestijd staat er niet in: die rekent leestijd() uit het aantal woorden.
  content:     string
  // Optionele header-afbeelding: getoond boven het artikel, op de blogkaart
  // en gebruikt als OG-image + schema.org-image. Zolang het bestand niet in
  // /public staat, valt alles terug op icoon en tint van de categorie en een
  // gegenereerd og:image (lib/publicFiles.ts, app/og/blog). width/height
  // worden bij het renderen uit het bestand gelezen.
  // showAsHeader:false = niet bovenaan tonen (bv. als dezelfde afbeelding al
  // inline in de tekst staat).
  image?: {
    src:      string
    alt:      string
    caption?: string
    width:    number
    height:   number
    showAsHeader?: boolean
  }
  // Afwijkende <title> (SEO); zonder valt post.title in.
  metaTitle?:  string
  tags?:       string[]
  // Auteursbox onder het artikel.
  author?:     { name: string; bio: string }
  // FAQ-blok onder het artikel; wordt ook als FAQPage-schema uitgezet.
  faq?:        { question: string; answer: string }[]
  // schema.org-type; standaard BlogPosting.
  schemaType?: 'Article' | 'BlogPosting'
  // Concept: alleen zichtbaar in `next dev`. In de productiebuild staat het
  // niet op de index, niet in de sitemap en geeft de URL een 404.
  draft?:      boolean
}

// Content-notatie, aanvullend op **vet** en [tekst](/pad):
//   ## Kop            → <h2>
//   ![alt](/pad.png)  → <figure><img loading="lazy"> — alleen gerenderd als
//                       het bestand in /public bestaat, anders niets (geen
//                       kapotte afbeelding, geen placeholder).

const ALLE_POSTS: Post[] = [
  // Gepubliceerd 7-11-2026, akkoord Rudy. Claims gecontroleerd in snellio-app
  // main 77098ef en 6780367; zie docs/seo-geo/02-feature-factcheck.md, rijen
  // Auditmap 19 punten e.v.
  // TODO(Rudy): screenshots uit het demo-account in /public/blog/brl-100-audit/
  //   auditmap-demo.png, handboek-op-brl-eis.png, logboek-pdf.png,
  //   werkbon-handeling-pdf.png. Tot ze er staan rendert de blog ze niet.
  // TODO(Rudy): bedrag bij "Wat kost het" pas na bevestiging; nu alleen de
  //   verwijzing naar de prijzenpagina.
  {
    slug:        'brl-100-audit-voorbereiden',
    title:       'BRL 100 v3.0-audit voorbereiden: zie vooraf wat de auditor gaat vinden',
    metaTitle:   'BRL 100 v3.0-audit voorbereiden: zie vooraf wat ontbreekt | Snellio',
    description: 'Transitie-audit BRL 100 v3.0 op komst? Zo zie je elke week of je registratie en werkwijze kloppen, in plaats van pas bij de auditor.',
    category:    'Regelgeving',
    date:        '7 november 2026',
    dateISO:     '2026-11-07',
    dateModifiedISO: '2026-12-05',
    schemaType:  'Article',
    tags:        ['brl 100 audit', 'transitie-audit', 'brl 100 versie 3.0', 'auditmap', 'f-gassen registratie', 'kwaliteitshandboek'],
    // TODO(Rudy): auditmap-demo.png (zie boven). Zodra het bestand er staat,
    // is het de afbeelding op de blogkaart en het og:image; tot dan icoon en
    // tint van Regelgeving en een gegenereerd og:image. Staat al inline in de
    // tekst, dus niet als header.
    image: {
      src:    '/blog/brl-100-audit/auditmap-demo.png',
      alt:    'Auditmap in Snellio met punten in groen, oranje en rood, met voorbeeldgegevens',
      width:  1600,
      height: 900,
      showAsHeader: false,
    },
    author: {
      name: 'Rudy Snel',
      bio:  "Rudy Snel is BRL 100 en STEK gecertificeerd airco- en warmtepompmonteur (Snel Airco's) en bouwer van Snellio. Hij gebruikt Snellio dagelijks in zijn eigen bedrijf.",
    },
    content:     `
      Je eerstvolgende reguliere audit na 31 augustus 2026 is de transitie-audit naar BRL 100 versie 3.0. Bereid je die niet voor op de avond ervoor, maar controleer elke week of je registratie en je werkwijze kloppen. In Snellio doet de auditmap dat: 19 punten in groen, oranje en rood, met één export voor de auditor.

      ## De audit komt eraan, en wat mist zie je pas bij de auditor

      Sinds 31 augustus 2026 geldt BRL 100 versie 3.0. Heb je al een certificaat, dan is je eerstvolgende reguliere audit de transitie-audit. Er komt geen extra audit bij, maar de auditor kijkt wel of je werkwijze past bij de nieuwe versie. Die verbreedt de scope naar natuurlijke koudemiddelen zoals R290 en scherpt de veiligheidseisen aan. De eisen aan je registraties bestonden al, en die worden net zo goed getoetst.

      Veel installateurs werken met papieren werkbonnen, een Excel-lijst voor de flessen en een map met certificaten. Dat gaat goed tot de auditor een steekproef trekt. Dan blijkt dat bij een vacuüm de standtijd niet is ingevuld, dat een kalibratierapport net verlopen is, of dat het logboek van een installatie niet compleet is. Je hoort het pas als er geen tijd meer is om het rustig op te lossen.

      De auditor wil geen map vol papier. De auditor wil bewijs dat je werkt zoals je handboek zegt.

      Twee audits van de afgelopen weken laten zien dat het anders kan. Bij mijn eigen BRL 100-audit kwam ik er zonder tekortkomingen doorheen. Een collega-installateur die bij een andere certificerende instelling werd geaudit, werd op twee punten teruggestuurd. Wat we van beide audits leerden, zit nu in Snellio.

      ## De auditmap: de voorbereidingslijst van de auditor, elke dag bijgewerkt

      ![Auditmap in Snellio met punten in groen, oranje en rood, met voorbeeldgegevens](/blog/brl-100-audit/auditmap-demo.png)

      Voor een audit stuurt je certificerende instelling een voorbereidingslijst: dit wil de auditor zien. In Snellio is die lijst een checklist, de auditmap. Snellio vult zelf in wat het uit je registratie kan halen. Wat niet uit je registratie komt, zoals je KvK-uittreksel, upload je bij Bedrijfsdocumenten. Het verslag van je interne audit maakt Snellio zelf: met de knop Interne audit afronden op de auditmap leg je per punt de bevinding, de maatregel en de streefdatum vast, en je ondertekent het verslag digitaal. Het verslag komt als PDF.

      **Zo werkt hij**

      Je kiest een peildatum, een periode (standaard het jaar tot de peildatum) en het aantal werkbonnen in de steekproef (standaard 10). Elk punt krijgt een kleur. Groen is in orde, oranje vraagt aandacht, rood ontbreekt of is verlopen, grijs is niet van toepassing. Bij elk punt staat waar de gegevens vandaan komen, en de knop Openen brengt je naar de plek waar je het oplost. Per tekortkoming zie je om welke werkorders, installaties of meetmiddelen het gaat. Arbo-items, zoals de persoonlijke gasdetector, neem je mee of laat je weg.

      **De 19 punten**

      Registratie:
      1. Koudemiddelregistratie per installatie
      2. Logboek per installatie
      3. Koudemiddeljaarbalans van je bedrijf
      4. Flessenkaart per cilinder, in- en uitgaand

      Uitvoering:
      5. Werkregistraties en werkbonnen, met een steekproef
      6. Foto's van geïnstalleerde apparatuur met etikettering
      17. TRA en LMRA bij brandbaar koudemiddel

      Kwaliteitssysteem:
      7. Klachtenregistratie
      12. Procedures uit het handboek
      13. Beleidsverklaring van de directie
      14. Directiebeoordeling
      15. Verslag van de interne audit
      16. Projectevaluatie
      18. Verbeterregistratie
      19. Overzicht van je certificatie- en keurmerken

      Middelen en mensen:
      8. Meetmiddelen met geldige kalibratie en aankoopfactuur
      9. F-gassendiploma's van je monteurs
      10. Bewaking van de bevoegdheid per F-gascategorie
      11. KvK-uittreksel, verklaring dienstverband en certificaten van onderaannemers

      **Eén export voor de auditor**

      Met één knop maak je een ZIP. Daarin zit een inhoudsopgave met peildatum en periode, en per punt een map met de bestanden of een overzicht. Werk je met het handboek in Snellio, dan is het eerste document een kruisverwijzing: per eis van de BRL de plek in je handboek. Die ZIP stuur je naar de auditor.

      **Niet alleen of het er is, maar of het klopt**

      Een map met documenten zegt weinig. De auditmap kijkt ook of je handelingen kloppen. Een paar voorbeelden:
      - De steekproef vindt werkorders waar een drukproef of vacuüm als uitgevoerd staat, maar zonder meetwaarde.
      - Bij werk met brandbaar koudemiddel is een veiligheidsdossier pas volledig als de TRA ondertekend is en de LMRA getekend is vóór de eerste registratie op de werkbon. Een LMRA achteraf telt niet.
      - Het logboek gaat op oranje als een installatie met een koudemiddelhandeling geen nominale inhoud heeft, als bij koudemiddel toevoegen of aftappen de hoeveelheid ontbreekt, of als de monteur of het certificaatnummer van de monteur ontbreekt.
      - De beleidsverklaring is rood zonder ondertekening, en oranje als die binnen 30 dagen een jaar oud wordt.
      - Meetmiddelen, diploma's en documenten gaan 30 dagen voordat ze verlopen op oranje.

      **Een eerlijk voorbeeld uit mijn eigen bedrijf**

      Toen het punt TRA en LMRA erbij kwam, stond het bij mij op oranje. Eén werkorder was compleet. Bij een paar andere was de LMRA te laat getekend, of helemaal niet. De auditmap versoepelt de regel niet. Hij laat zien waar je werkwijze afwijkt. Mijn les: teken TRA en LMRA voordat je begint.

      **Je interne controle, elke week in plaats van één keer per jaar**

      De BRL vraagt periodieke interne audits (§2.2.1). In het handboek van Snellio staat die interne audit minimaal één keer per jaar (D.05.02). De auditmap vervangt die niet. Maar je hoeft niet een jaar te wachten om te zien wat er misgaat. Bekijk je de auditmap elke week en pak je rood en oranje op, dan heb je bij de interne en de externe audit weinig verrassingen. En je kunt laten zien dat je afwijkingen hebt gevonden en opgelost. Dat is wat een auditor onder continue verbetering verstaat.

      **Wat het je oplevert:** geen avond meer zoeken naar dat ene kalibratierapport, want je ziet een maand van tevoren wat er gaat verlopen.

      **Benieuwd hoe jouw auditmap eruitziet?** [Vraag een demo aan](/demo).

      ## Het handboek: je kwaliteitssysteem, ook op de werkplek

      ![Handboek in Snellio met de navigatie Op BRL-eis](/blog/brl-100-audit/handboek-op-brl-eis.png)

      Snellio heeft een kwaliteitshandboek gebaseerd op BRL 100 versie 3.0, ingevuld met je eigen bedrijfsgegevens. Monteurs lezen het online en bevestigen per versie dat ze het gelezen hebben. Op de werkorder staat een knop Handboek, zodat de werkinstructies er zijn waar het werk gebeurt.

      Het handboek is ingedeeld naar plan-do-check-act. Een auditor loopt de BRL vaak in volgorde af. Daarom staat er in hoofdstuk 0.3 een kruisverwijzing per BRL-eis, en kun je online wisselen naar de navigatie Op BRL-eis. Dat kwam uit de audit van mijn collega.

      De beleidsverklaring behandelt de punten die §2.2.1 noemt. Kort gezegd: continue verbetering met interne audits, lekkage voorkomen, veilig werken met natuurlijke koudemiddelen en F-gassen, personeel dat de installatiehandleidingen kent, naleving van de regels, de opdrachtgever informeren over de plichten van de exploitant, en vervanging adviseren als een installatie blijft lekken.

      Elke werkinstructie heeft dezelfde opbouw: wanneer je hem toepast, de voorbereiding, de middelen, de uitvoering, het logboek, de normen en de registratie. Zo vraagt §2.5.1 het. Dat was het tweede punt bij mijn collega.

      Een nieuwe versie wordt pas definitief als de directie de beleidsverklaring in Snellio ondertekent. Daarmee laat je zien dat de directie erbij betrokken is. Zonder ondertekening staat de beleidsverklaring in de auditmap op rood.

      Het handboek hoort bij Basis, Pro en Enterprise met jaarbetaling. Stopt dat jaarabonnement, dan kun je het nog 30 dagen lezen.

      **Wat het je oplevert:** vraagt de auditor naar een eis, dan wijs je het hoofdstuk aan in plaats van te bladeren.

      ## Registratie tijdens het werk

      ![Werkbon-PDF van één handeling, met voorbeeldgegevens](/blog/brl-100-audit/werkbon-handeling-pdf.png)

      De registratie begint op de werkbon. Per handeling, zoals koudemiddel toevoegen, koudemiddel aftappen of een koeltechnische handeling, maakt Snellio een eigen PDF. Daarop staan de certificaatnummers van je bedrijf en je monteur en de handtekening van de klant. Bij een drukproef is de hoge druk verplicht, bij vacumeren de einddruk en standtijd. Zonder die waarden kan de bon niet getekend worden.

      Bij brandbare koudemiddelen vraagt BRL 100 versie 3.0 om een taakrisicoanalyse en om het raadplegen van het explosieveiligheidsdocument van de exploitant. Een werkvergunning hoort bij werk in een gevarenzone. Een LMRA is geen wettelijke eis, maar een gangbare laatste check op locatie. In Snellio leg je TRA, werkvergunning en LMRA per werkorder vast in een veiligheidsdossier, met handtekening.

      Valt het werk buiten de F-gascategorie van de monteur, dan geeft Snellio een waarschuwing bij het tekenen.

      Een nieuwe installatie leg je op locatie vast, vanaf het typeplaatje. Wat de klant bij de aanvraag over de installatie opgaf, staat als referentie in het blok Opgave klant op de werkorder. Met de knop Installatie aanmaken vanaf typeplaatje is het formulier al voorgevuld, en controleer je het tegen het echte typeplaatje. Zo vervuilt je registratie niet met halve gegevens uit een aanvraag.

      ## Logboek per installatie en F-gassenbalans

      ![Logboek van een installatie als PDF, met voorbeeldgegevens](/blog/brl-100-audit/logboek-pdf.png)

      Per installatie zet Snellio alle handelingen uit alle werkorders op volgorde in één logboek. Bovenaan staan de exploitant en het adres, de nominale inhoud, het GWP, het CO2-equivalent, de lekcontrolefrequentie en het lekverlies over de laatste twaalf maanden. Je haalt het op als PDF per installatie, of als bundel per adres. In het klantportaal ziet de exploitant het logboek ook, tenzij je dat uitzet.

      Voor installaties die op lekkage gecontroleerd moeten worden (art. 5 lid 1 van Verordening (EU) 2024/573) houdt de exploitant een register bij (art. 7). BRL 100 vraagt van jou een registratie van elke handeling, per circuit, met aantoonbaar een kopie voor de eigenaar (§2.5.2). Het logboek uit Snellio is die kopie.

      De F-gassenbalans maakt Snellio per kalenderjaar, in kilogram en in CO2-equivalent (§3.3). Pomp je een installatie af en vul je hetzelfde gas terug, kies dan bij koudemiddel toevoegen "hergebruikt en bijgevuld". De balans telt dan alleen wat er netto bij kwam, in plaats van alles als teruggewonnen en opnieuw gevuld. Dat punt kwam uit mijn eigen BRL 100-audit. Daarnaast houdt Snellio per cilinder een flessenkaart bij, in- en uitgaand.

      **Wat het je oplevert:** vraagt een klant of de auditor om het logboek van één installatie, dan heb je het in een paar klikken, compleet en op volgorde.

      ## Directiebeoordeling: de feiten staan al klaar

      Eén keer per jaar beoordeelt de directie hoe het kwaliteitssysteem werkt (§2.2.2). Snellio vult de feiten van het jaar zelf in: werkorders per soort, TRA en LMRA, klachten, meetmiddelen, certificaten van je monteurs, de F-gassenbalans en het lekverlies, installaties die herhaaldelijk lekken, en de interne audit. Jij schrijft per onderdeel je oordeel en je acties voor het volgende jaar, en ondertekent.

      De PDF gaat naar je bedrijfsdocumenten, zodat het punt in de auditmap op groen gaat, en de laatste beoordeling staat bij het hoofdstuk in je handboek. Een jaar later staan je acties bovenaan de nieuwe beoordeling. Snellio meldt 60 dagen van tevoren dat de volgende eraan komt. Opleidingen staan nog niet in Snellio; die vul je zelf in.

      **Wat het je oplevert:** je zoekt de cijfers niet meer bij elkaar uit losse lijstjes, en besteedt je tijd aan het oordeel en de acties.

      ## Overstappen naar Snellio: wat je in de eerste week regelt

      Werk je nu met papier, Excel of een ander pakket? Dit is een haalbaar plan voor je eerste week.

      **Dag 1: je bedrijf en je gegevens.** Vul je bedrijfsgegevens in met je certificaatnummers: BRL 100, BRL 200 en, als je die hebt, B1. Klanten, locaties en contactpersonen importeer je zelf via CSV. Installaties en werkorders zetten we bij de start samen met je over.

      **Dag 2: monteurs en meetmiddelen.** Leg je monteurs vast met hun persoonscertificaat en F-gascategorie. Voeg je meetmiddelen toe met aankoopfactuur en kalibratiedatum.

      **Dag 3: bedrijfsdocumenten.** Upload je KvK-uittreksel en de verklaring dienstverband van je monteurs. Je volgende interne audit rond je af op de auditmap.

      **Dag 4: het handboek.** Loop het handboek door, vul de rollen in, zet de eerste versie vast en laat de directie de beleidsverklaring ondertekenen.

      **Dag 5: aan het werk.** Werk je eerste werkorders in Snellio af: werkbon, veiligheidsdossier bij brandbaar koudemiddel, en nieuwe installaties vastgelegd vanaf het typeplaatje, met de knop op de werkorder.

      **Daarna:** bekijk de auditmap elke week en pak rood en oranje op. Eén keer per jaar doe je de interne audit en de directiebeoordeling. Voor de externe audit exporteer je de auditmap.

      **Wat Snellio niet doet**

      Snellio doet de audit niet voor je en vervangt je werkwijze niet. Je certificaat krijg je van je certificerende instelling, na de audit, en Snellio kan dat niet garanderen. Jij blijft verantwoordelijk. Snellio legt vast, rekent uit en laat zien waar het niet klopt.

      ## Wat kost het

      De auditmap zit in elk pakket. Het BRL 100-handboek hoort bij Basis, Pro en Enterprise met jaarbetaling. De bedragen staan op de [prijzenpagina](/pricing).

      ## Zelf zien hoe het werkt

      Wil je zien hoe jouw registratie er in de auditmap uitziet? [Vraag een demo aan](/demo) of [neem contact op](/contact). Wat de auditor van je administratie vraagt, lees je bij [BRL 100 software](/brl-100-software). Wat er met versie 3.0 verandert, staat op [BRL 100 versie 3.0](/brl-100-versie-3).

      ## Bronnen

      - [BRL 100 versie 3.0, Rijkswaterstaat, 5 december 2025 (pdf via IPLO)](https://iplo.nl/publish/pages/228185/2025-12-05-brl100-versie-3-0-beveiligd-en-printbaar.pdf): §2.2.1, §2.2.2, §2.5.1, §2.5.2 en §3.3
      - [IPLO, Toelichting overgangsregeling BRL 100 v3.0](https://iplo.nl/thema/lucht/ozon-en-f-gassen/certificering/eisen-ondernemingen-installatiebedrijven/toelichting-overgangsregeling-brl-100-v3-0/)
      - [Verordening (EU) 2024/573, art. 5 en 7](https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32024R0573)
    `,
  },
  {
    slug:        'drukste-zomer-airco-monteur-zonder-administratie-achterstand',
    title:       'Mijn drukste zomer ooit als airco-monteur, en waarom de administratie me niet inhaalde',
    metaTitle:   'Drukste zomer ooit als airco-monteur, zonder administratie-achterstand | Snellio',
    description: 'Hoe een airco-monteur zijn drukste zomer draaide met WhatsApp-aanvragen, een AI-assistent, werkbonnen op de telefoon en F-gassenregistratie volgens BRL 100 versie 3.0. Zonder avonden aan de keukentafel.',
    category:    'Praktijk',
    date:        '7 september 2026',
    dateISO:     '2026-09-07',
    dateModifiedISO: '2026-12-05',
    schemaType:  'Article',
    tags:        ['werkbon app', 'f-gassen registratie', 'planning installateur', 'airco monteur software', 'whatsapp aanvragen', 'koudemiddel registratie'],
    author: {
      name: 'Rudy Snel',
      bio:  "Rudy Snel is BRL 100 en STEK gecertificeerd airco- en warmtepompmonteur (Snel Airco's, Harskamp) en bouwer van Snellio. Hij gebruikt Snellio dagelijks in zijn eigen bus.",
    },
    // OG-afbeelding = eerste screenshot; staat ook inline in de tekst, dus
    // niet als header. Bestanden staan in /public/blog/zomer-2026/.
    image: {
      src:    '/blog/zomer-2026/weekplanning-zomer.png',
      alt:    'Weekplanning van een airco-monteur in Snellio met drie klussen per dag',
      width:  1200,
      height: 900,
      showAsHeader: false,
    },
    faq: [
      { question: 'Werkt Snellio ook als ik geen WhatsApp-nummer voor aanvragen heb?',
        answer:   'Ja. WhatsApp is een optie die je zelf aanzet. Aanvragen via mail of je website komen op dezelfde plek terecht.' },
      { question: 'Is de F-gassenregistratie in Snellio geschikt voor de BRL 100 audit?',
        answer:   'Ja. Registratie per fles en per installatie, met handelingen, hoeveelheden en datum, volgens BRL 100 versie 3.0. Het logboek is per installatie te tonen aan de auditor.' },
      { question: 'Moet ik een creditcard of incassomachtiging afgeven om te proberen?',
        answer:   `Nee. De proefperiode van ${TRIAL_DAGEN} dagen vraagt geen betaalgegevens. Na afloop kies je zelf: per maand of per jaar, via iDEAL-factuur of automatische incasso.` },
      { question: 'Kan ik mijn bestaande klanten en installaties importeren?',
        answer:   'Ja. Klanten, locaties en contactpersonen importeer je zelf via CSV. Installaties en werkorders zetten we bij de start samen met je over. Neem contact op als je hulp wilt bij de overstap.' },
    ],
    content:     `
      De zomer van 2026 was de drukste die ik als monteur heb gedraaid. Meer aanvragen dan ooit, dagen met drie klussen achter elkaar, en 's avonds nog plannen voor de volgende dag. Andere jaren betekende dat: keukentafel, iPad, en tot laat werkbonnen en facturen bijwerken. Dit jaar niet. Ik heb de hele zomer met Snellio gewerkt, de software die ik zelf heb gebouwd omdat ik het als monteur zat was om tweemaal hetzelfde in te typen. Dit is hoe dat in de praktijk ging.

      ![Weekplanning van een airco-monteur in Snellio met drie klussen per dag](/blog/zomer-2026/weekplanning-zomer.png)

      ## Aanvragen via WhatsApp, beantwoord binnen enkele minuten

      Op mijn website stuur ik aanvragen naar een apart WhatsApp-nummer. Op dat nummer draait een AI-assistent die de eerste vragen van klanten beantwoordt. Geen prijzen uit zichzelf, wel: wat voor installatie is het, waar staat hij, wat is het adres en de postcode. Klanten kregen binnen minuten antwoord, ook als ik met mijn handen in een buitenunit zat.

      Het resultaat: ruim 300 werkorders aangemaakt en ruim 240 nieuwe klanten deze zomer via WhatsApp, waarvan het grootste deel al compleet was met adres en installatiegegevens voordat ik er zelf naar keek.

      ![AI-assistent in Snellio vraagt via WhatsApp het adres en type installatie uit](/blog/zomer-2026/whatsapp-assistent.png)

      ## 's Avonds plannen, de klant drukt zelf op akkoord

      Omdat de gegevens al binnen waren, kostte plannen 's avonds een paar minuten per klant. Ik zet een [planningsvoorstel](/planningssoftware-monteurs) klaar, de klant krijgt een mail met drie knoppen: akkoord, afwijzen of een ander moment. Drukt hij op akkoord, dan staat de afspraak groen in mijn eigen Google Agenda. Blijft hij oranje, dan weet ik dat ik een andere datum moet voorstellen. Geen belrondes meer, geen "ik kom er nog op terug".

      Zo heb ik deze zomer heel veel klanten blij gemaakt met een afspraak binnen een paar dagen, zonder dat ik daar overdag tijd aan kwijt was.

      ## Werkbon op de telefoon, tussen de handelingen door

      Wat ik vroeger aan de keukentafel deed met een iPad, doe ik nu op mijn telefoon terwijl ik bij de klant sta. De klantgegevens zaten al in Snellio vanaf het plannen, dus bij aankomst open ik de [werkbon](/werkbon-software) en vul ik de handelingen in: inbedrijfstelling, onderhoudsrapport, koudemiddel. Tussen het vacumeren en het opstarten door, niet erna.

      ![Dagplanning van een airco-monteur in Snellio op de telefoon, met vier afspraken op een donderdag in augustus](/blog/zomer-2026/dagplanning-telefoon.png)

      ## Handtekening, kosten en factuur in één beweging

      Klaar op locatie? Dan laat ik de klant tekenen op mijn telefoon en zet ik in de opmerkingen meteen de kosten van de klus. De klant weet waar hij aan toe is en ik heb zijn handtekening eronder. Heb ik tijd, dan maak ik de factuur nog in de bus. Meestal doe ik het thuis. Dat kan, want een getekende werkbon zonder factuur blijft in een lijst staan totdat de factuur eraan hangt. Je raakt er geen één meer kwijt, en de klant krijgt altijd zijn factuur.

      ![Getekende werkbon in Snellio met kosten van de klus in de opmerkingen](/blog/zomer-2026/werkbon-ondertekend.png)

      ## Betaald via iDEAL, vaak binnen een uur

      Facturen gaan de deur uit met een betaallink via Mollie en een duidelijke omschrijving. Wat me verbaasde: klanten betalen vaak direct nadat ze de mail hebben geopend. Betaalt iemand niet, dan volgt vanzelf een herinnering, en dan wordt er alsnog betaald. Vaak met een excuus erbij. Ik heb deze zomer geen enkele factuur hoeven nabellen.

      ## Kenplaat printen met QR-code naar het digitale logboek

      Nieuw dit jaar is mijn kenplaatprinter. Zodra ik een installatie in Snellio heb ingevoerd, staat er een kenplaat klaar als bijlage. Uitprinten, op de unit plakken, klaar. Op de plaat staat een QR-code naar het digitale logboek van die installatie: geen persoonsgegevens, alleen de installatie en alle handelingen uit het verleden.

      Kom ik later terug voor een storing en is er nog geen werkorder aangemaakt, dan scan ik de QR-code en heb ik direct een nieuwe werkorder aan die installatie hangen. Zo simpel is het.

      ## Koudemiddel registreren volgens BRL 100 versie 3.0, zonder de nominale inhoud te vergeten

      Koudemiddel wordt uiteraard netjes geregistreerd, per fles en per installatie, volgens BRL 100 versie 3.0. Maar er is één fout die ik zelf jarenlang maakte. Bij een nieuwe installatie voer je aan het begin de gegevens van de kenplaat in, inclusief de fabrieksvulling. Vul je aan het eind nog 100 gram bij voor vijf meter extra leiding, dan noteer je dat wel op de fles. Maar de nominale inhoud in de stamgegevens van de installatie? Die staat dan nog steeds op de fabrieksvulling.

      Dat gebeurt je met Snellio niet meer. Vul je bij een nieuwe installatie koudemiddel bij, dan controleert het programma bij het opslaan van de werkorder of de voorvulling en de nominale inhoud nog gelijk zijn. Is dat zo, dan vraagt het of de nominale vulling aangepast moet worden. Eén klik, en je [F-gassenregistratie](/f-gassen-registratie) klopt.

      ## Foto's maken, rapport laten schrijven

      Kom ik bij een klant met veel werk tegelijk, zeg een lekkage, een knik in de koelleiding, elektra die niet is afgewerkt en materiaal dat ik moet leveren, dan open ik een nieuw gesprek met de AI-assistent en maak ik foto's van alles wat ik tegenkom. Bij elke foto een paar woorden: "knik in de koelleiding", "kenplaat". De assistent ziet wat er op de foto staat en schrijft er een technisch kloppend verhaal bij.

      Na het repareren en aansluiten maak ik een eindfoto, zet ik de klantgegevens erbij en vraag ik om een PDF-rapport met de foto's. Alles wat ik heb gefotografeerd en toegelicht staat uitgebreid in dat koeltechnisch rapport. Opslaan, als bijlage aan de handeling hangen, klaar. Een rapport waar ik vroeger een avond op zat, is nu een bijproduct van het werk zelf.

      ## Het dashboard: wat staat er open, wat zit er in de flessen

      Naast het dagelijkse werk zit er een dashboard in waarop ik in één oogopslag zie welke orders nog open staan, hoeveel koudemiddel er nog per fles in de bus ligt, en wat de forecast is van de komende jaarlijkse onderhoudsbeurten en keuringen. Dat laatste is stiekem het belangrijkste: ik weet nu in september al hoe de winter eruitziet.

      ## Kortom

      Ik heb het deze zomer bijzonder druk gehad. Maar aanvragen, planning, werkbonnen, facturen en registratie liepen zo vanzelf dat ik eigenlijk uitkijk naar de volgende drukke periode. Niet omdat ik van werken houd, dat ook, maar omdat het werk nu ophoudt als ik de bus dichtdoe.

      Snellio is gebouwd door een monteur voor monteurs. Alles wat hierboven staat gebruik ik zelf, elke dag, in mijn eigen bus. Wil je het zien? [Probeer het ${TRIAL_DAGEN} dagen gratis](/crm-voor-installateurs), zonder creditcard en zonder incassomachtiging.
    `,
  },
  // Herschreven 5-12-2026: je-vorm, wet- en regelgeving alleen uit
  // docs/seo-geo/01-juridische-basis.md (§1 art. 5, 7 en 12, §2 BRL 100 §3),
  // Snellio-claims uit 02-feature-factcheck.md (rijen 14, 16, 17, 67, 77 en
  // de open rijen van 5-12-2026 over de kenplaat en logboekregels).
  // Gecontroleerd in snellio-app main ec04f5e (lib/kenplaat.ts): geen
  // "hermetisch gesloten" op de plaat, dus niet "alle velden uit art. 12".
  {
    slug:        'digitaal-logboek-qr-kenplaat',
    title:       'Kenplaat met QR-code: het F-gas logboek van je installatie',
    description: 'Print je kenplaat vanuit Snellio met koudemiddel, vulling en QR-code. Wie scant, ziet de installatie en de handelingen, zonder naam of adres van de klant.',
    category:    'Product',
    date:        '20 juli 2026',
    dateISO:     '2026-07-20',
    dateModifiedISO: '2026-12-05',
    image: {
      src:     '/kenplaat-voorbeeld.png',
      alt:     'Kenplaat van een koelinstallatie geprint vanuit Snellio, met koudemiddel en GWP, nominale vulling, CO₂-equivalent en een QR-code naar het logboek',
      caption: 'Een kenplaat uit Snellio: koudemiddel, GWP, vulling en CO₂-equivalent, met een QR-code naar het logboek.',
      width:   1400,
      height:  933,
    },
    content:     `
      Met Snellio print je op je eigen labelprinter een kenplaat met het koudemiddel, het GWP, de vulling in kilogram en het CO2-equivalent, en een QR-code. Wie de code scant, opent een openbare logboekpagina met de installatie en de handelingen, zonder naam of adres van de klant. De QR-code is een extra: de wet vraagt hem niet.

      ## Wat de wet vraagt: etiket en logboek

      Art. 12 van Verordening (EU) 2024/573 regelt het etiket op koel-, klimaat- en warmtepompapparatuur met F-gassen. Daarop staan:
      - een vermelding dat de apparatuur F-gassen bevat;
      - de naam van het gas;
      - de hoeveelheid in kilogram en in CO2-equivalent, en het GWP;
      - waar dat van toepassing is: "hermetisch gesloten".

      Het etiket is duidelijk leesbaar en onuitwisbaar. Het zit bij de service-aansluitingen of op het deel waar het gas in zit. QR-codes, BRL-nummers en je bedrijfsgegevens vraagt art. 12 niet.

      Art. 7 vraagt een register per apparaat: het logboek. Dat geldt voor apparatuur die volgens art. 5 op lekkage gecontroleerd moet worden: vanaf 5 ton CO2-equivalent aan F-gassen, of vanaf 1 kg aan de gassen uit bijlage II deel 1 (HFO's). Voor hermetisch gesloten apparatuur gelden uitzonderingen.

      BRL 100 vraagt daarnaast een werkregistratie per handeling. En bij een kenplaat stel je volgens BRL 100 §3 vast of het etiket er is. Ontbreekt het, dan wijs je de exploitant daarop.

      ## Wat er op de kenplaat uit Snellio staat

      De kenplaat print je vanaf de installatiepagina in Snellio. De gegevens komen uit de installatie:
      - het koudemiddel met het GWP;
      - de nominale vulling in kilogram en het totaal in CO2-equivalent;
      - bij F-gassen een zin dat de installatie gefluoreerde broeikasgassen bevat.

      Bij natuurlijke koudemiddelen zoals R290 en CO2 komt die zin er niet op. Dat zijn geen F-gassen. "Hermetisch gesloten" zet Snellio er niet op.

      Daarnaast staan er extra's op: je bedrijfsnaam, de installateur, je BRL 100-nummer, het BRL 200-nummer van de monteur, het installatie-identificatienummer, de leverancier, de datum van de controle en de QR-code naar het logboek.

      ## Wat je ziet als je de QR-code scant

      De QR-code opent een openbare logboekpagina met de installatie en de handelingen, zonder naam of adres van de klant. De handelingen die je monteurs op de [werkbon](/werkbon-software) vastleggen, komen in het logboek van die installatie. Je houdt dus geen aparte administratie bij.

      Ben je ingelogd in je eigen Snellio-account, dan kun je op die pagina regels aan het logboek toevoegen. Het logboek maak je in Snellio ook als PDF: per installatie of als bundel per adres.

      ## Waar het je helpt

      - Bij een storing: de monteur scant de plaat en ziet welke handelingen er in Snellio zijn vastgelegd, ook die van collega's.
      - Bij een audit of inspectie: je laat ter plekke de handelingen van de installatie zien. Het logboek als PDF heb je daarnaast in Snellio. Hoe de registratie werkt, lees je bij [F-gassen registratie](/f-gassen-registratie).
      - Bij een overdracht: wil een gebouwbeheerder of een ander bedrijf weten wat er hangt, dan staan de gegevens op de plaat en de handelingen achter de QR-code.
      - Op de unit: een geprinte kenplaat is beter leesbaar dan een handgeschreven sticker.

      ## Zelf kenplaten printen

      De kenplaat print je vanaf de installatiepagina in Snellio, op je eigen labelprinter. Bekijk de functies op de [functiepagina](/features) of probeer het zelf met een [gratis proefperiode van ${TRIAL_DAGEN} dagen](/registreren).

      ## Bronnen

      - [Verordening (EU) 2024/573, Nederlandse tekst (EUR-Lex)](https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32024R0573): art. 5, 7 en 12
      - [BRL 100 versie 3.0, Rijkswaterstaat, 5 december 2025 (pdf via IPLO)](https://iplo.nl/publish/pages/228185/2025-12-05-brl100-versie-3-0-beveiligd-en-printbaar.pdf): §2.5.2 (werkregistratie per handeling) en §3 (kenplaat)
    `,
  },
  // Herschreven 5-12-2026 (akkoord Rudy op de inventaris): je-vorm, wet- en
  // regelgeving alleen uit docs/seo-geo/01-juridische-basis.md (§1, §2, §3,
  // §7), Snellio-claims uit 02-feature-factcheck.md (rijen 13, 14, 19, 52,
  // 67, 78, 79). Geen "drie pijlers", geen marktverboden uit bijlage IV en
  // geen uitbreiding van de certificeringsplicht door de verordening: niet
  // in 01.
  {
    slug:        'f-gas-verordening-2024',
    title:       'EU F-gasverordening 2024/573: wat verandert er voor jou?',
    description: 'Wat Verordening (EU) 2024/573 voor jou als installateur betekent: bijvulverboden per apparaattype, het logboek uit art. 7 en de overgang naar BRL 100 v3.0.',
    category:    'Regelgeving',
    date:        '8 januari 2025',
    dateISO:     '2025-01-08',
    dateModifiedISO: '2026-12-05',
    // TODO(Rudy): screenshot van de F-gassenbalans (of de flessenkaart) uit
    // het demo-account, liggend, zonder klant- of tenantnamen, als
    // /public/blog/f-gas-verordening/f-gassenbalans.png. Tot het bestand er
    // staat: icoon en tint van Regelgeving en een gegenereerd og:image.
    image: {
      src:    '/blog/f-gas-verordening/f-gassenbalans.png',
      alt:    'F-gassenbalans per koudemiddel in Snellio, in kilogram en CO2-equivalent, met voorbeeldgegevens',
      width:  1600,
      height: 900,
    },
    content:     `
      Verordening (EU) 2024/573 geldt sinds 11 maart 2024 en vervangt Verordening (EU) 517/2014. Voor jou als installateur tellen vooral de bijvulverboden voor F-gassen met een hoog GWP en het logboek per installatie uit art. 7. Daarnaast geldt voor de certificering van je bedrijf sinds 31 augustus 2026 BRL 100 versie 3.0.

      ## Bijvulverboden per type apparatuur (art. 13)

      Art. 13 verbiedt F-gassen met een hoog GWP bij onderhoud en service. Vanaf wanneer, hangt af van het type apparatuur:
      - Koelapparatuur: sinds 1 januari 2025 gebruik je geen F-gas met een GWP van 2 500 of meer voor onderhoud of service. Geregenereerd of gerecycled gas met zo'n GWP mag nog tot 1 januari 2030, onder voorwaarden.
      - Airco's en warmtepompen: hetzelfde verbod sinds 1 januari 2026. Geregenereerd of gerecycled gas mag hier nog tot 1 januari 2032, onder dezelfde voorwaarden.
      - Stationaire koelapparatuur, behalve chillers: vanaf 1 januari 2032 ook geen F-gas met een GWP van 750 of meer voor onderhoud of service. Geregenereerd of gerecycled gas blijft toegestaan, onder dezelfde voorwaarden.

      ## Het logboek per installatie (art. 7)

      Art. 7 verplicht de exploitant tot een register per apparaat. Dat geldt alleen voor apparatuur die volgens art. 5 op lekkage gecontroleerd moet worden: vanaf 5 ton CO2-equivalent aan F-gassen, of vanaf 1 kg aan de gassen uit bijlage II deel 1 (HFO's). Voor hermetisch gesloten apparatuur gelden uitzonderingen.

      Voor zo'n installatie moet je kunnen laten zien welk gas erin zit en hoeveel, wat er bij onderhoud of na een lekkage is bijgevuld of teruggewonnen, wie het werk deed met welk certificaatnummer, en de datums en resultaten van lekcontroles en reparaties. De exploitant bewaart het register ten minste vijf jaar. Jij bewaart als uitvoerende onderneming ook vijf jaar een kopie.

      Onder de drempel is er geen wettelijk register. De werkregistratie uit BRL 100 §2.5.2 geldt wel voor elke handeling. Wat er in het logboek hoort en voor welke installaties het verplicht is, lees je bij [F-gassen registratie](/f-gassen-registratie).

      ## R290 is geen F-gas

      Propaan (R290) is geen F-gas. Art. 5 en 7 gelden er dus niet voor. Voor je certificering telt R290 wel mee: BRL 100 versie 3.0 neemt koolwaterstoffen op in deelgebied I, en de werkregistratie per handeling geldt ook hier. Bij brandbare koudemiddelen vraagt BRL 100 versie 3.0 bovendien om een taakrisicoanalyse en om het raadplegen van het explosieveiligheidsdocument van de exploitant.

      ## BRL 100 versie 3.0 en de transitie-audit

      De eisen voor de certificering van je bedrijf staan in BRL 100. Versie 3.0 is op 5 december 2025 vastgesteld en geldt formeel sinds 31 augustus 2026. Die versie neemt naast F-gassen ook natuurlijke koudemiddelen mee: deelgebied I voor F-gassen en koolwaterstoffen, II voor CO2 en III voor ammoniak. Verder scherpt 3.0 de veiligheidseisen aan. De eisen aan je registraties bestonden al. Zo vraagt BRL 100 §3.3 een jaarlijkse F-gassenbalans per type F-gas, in kilogram en CO2-equivalent.
      - Vanaf 1 september 2026 is je eerstvolgende reguliere audit de transitie-audit. Er komt geen extra audit bij; je bestaande cyclus loopt door.
      - Versie 2.0 vervalt op 31 augustus 2028. Certificaten onder 2.0 zijn tot uiterlijk die datum geldig.

      Wat er met versie 3.0 verandert, lees je op [BRL 100 versie 3.0](/brl-100-versie-3). Hoe je de transitie-audit voorbereidt, staat in [BRL 100 v3.0-audit voorbereiden](/blog/brl-100-audit-voorbereiden).

      ## Wat Snellio hierbij doet

      In Snellio registreer je elke F-gashandeling vanuit de werkbon. Daaruit volgen:
      - een F-gassenbalans per kalenderjaar en per koudemiddel, in kilogram en CO2-equivalent;
      - per cilinder een flessenkaart, in- en uitgaand, als PDF;
      - een logboek per installatie, als PDF per installatie of als bundel per adres.

      Voor je lekdetector krijg je een melding in het dashboard vóór de ijkdatum verloopt. De balans exporteer je als PDF, Excel of CSV, het logboek als PDF. Zo laat je bij een audit het register uit art. 7 en de werkregistratie uit BRL 100 zien. Bekijk hoe dat werkt bij [F-gassen registratie](/f-gassen-registratie).

      Dit artikel is een praktische samenvatting en geen juridisch advies. Lees voor je eigen situatie de verordening zelf, of vraag het je certificerende instelling.

      ## Bronnen

      - [Verordening (EU) 2024/573, Nederlandse tekst (EUR-Lex)](https://eur-lex.europa.eu/legal-content/NL/TXT/HTML/?uri=CELEX:32024R0573): art. 5, 7 en 13
      - [BRL 100 versie 3.0, Rijkswaterstaat, 5 december 2025 (pdf via IPLO)](https://iplo.nl/publish/pages/228185/2025-12-05-brl100-versie-3-0-beveiligd-en-printbaar.pdf): deelgebieden, §2.5.2 en §3.3
      - [IPLO, Toelichting overgangsregeling BRL 100 v3.0](https://iplo.nl/thema/lucht/ozon-en-f-gassen/certificering/eisen-ondernemingen-installatiebedrijven/toelichting-overgangsregeling-brl-100-v3-0/)
    `,
  },
  // Herschreven 5-12-2026 (akkoord Rudy op de inventaris): gericht op de
  // overstap van papier naar digitaal, één link naar /werkbon-software.
  // Gecontroleerd in snellio-app main ec04f5e: geen logo op de werkbon-PDF
  // (lib/pdf.ts pdfHeader), geen materialenveld (alleen vrije tekst in de
  // notities), foto's alleen als bijlage bij de werkorder. Zie de rijen van
  // 5-12-2026 in 02-feature-factcheck.md.
  {
    slug:        'digitale-werkbon-voordelen',
    title:       'Van papieren naar digitale werkbon: 5 dingen die je merkt na de overstap',
    metaTitle:   'Van papieren naar digitale werkbon: 5 dingen die je merkt | Snellio',
    description: 'Van papieren naar digitale werkbonnen? Dit merk je als installateur: de klant tekent op locatie, de factuur volgt uit de werkorder en het logboek is bij.',
    category:    'Efficiëntie',
    date:        '20 december 2024',
    dateISO:     '2024-12-20',
    dateModifiedISO: '2026-12-05',
    // Liggende uitsnede (1200×630) van /werkbon-voorbeeld.png: alleen de kop,
    // klant en installatie, zonder de bedragen uit de notities.
    image: {
      src:     '/blog/digitale-werkbon/werkbon-uitsnede.png',
      alt:     'Bovenkant van een werkbon-PDF uit Snellio met BRL 100-nummer, klant en installatie met koudemiddel en vulling',
      caption: 'Uitsnede van een werkbon-PDF uit Snellio. Screenshot: 16 september 2026.',
      width:   1200,
      height:  630,
    },
    content:     `
      Met een digitale werkbon is de klus af zodra de klant op locatie tekent. De klant krijgt per handeling een PDF per e-mail, de factuur maak je vanaf de werkorder en de koeltechnische handelingen staan meteen in het logboek van de installatie. Dit zijn vijf dingen die je merkt als je overstapt van papier.

      ## 1. De klant tekent op locatie, de bon is meteen af

      Een papieren bon gaat eerst mee terug naar kantoor. Daar wordt hij overgetypt, of hij raakt kwijt. Met een digitale werkbon rondt de monteur de klus af bij de klant: de handelingen staan erin en de klant tekent op het scherm. Naam, datum en tijdstip van de ondertekening worden vastgelegd. Na het tekenen ontvangt de klant per handeling een PDF per e-mail.

      ## 2. De factuur volgt uit de werkorder

      Op papier zit er vaak tijd tussen de klus en de factuur. In Snellio maak je de factuur vanaf de werkorder. Die gaat per e-mail met een betaallink via Mollie; de klant betaalt met iDEAL of Wero.

      ## 3. BRL 100 en F-gassen zonder dubbel werk

      De metingen, de lektest en het koudemiddel dat je bijvult of aftapt, vul je toch al in op de werkbon. In Snellio vormen die gegevens de werkregistratie die BRL 100 vraagt en het logboek per installatie. Je hoeft 's avonds niets over te nemen. Hoe dat werkt, lees je bij [F-gassen registratie](/f-gassen-registratie).

      ## 4. Historie per klant en per installatie

      Een papieren bon verdwijnt in een ordner. Een digitale werkbon hangt aan de klant en aan de installatie. Komt er een storing binnen, dan zie je wie er de vorige keer was, wat er is gedaan en welk koudemiddel erin zit. Foto's en documenten voeg je als bijlage toe aan de werkorder.

      ## 5. Minder vergeten bij drukbeproeving en vacumeren

      Op papier blijft een veld makkelijk leeg. In Snellio is bij een drukproef de hoge druk verplicht, en bij vacumeren de einddruk en de standtijd. Zonder die waarden kan de bon niet getekend worden. Lege of nulwaarden tellen niet.

      ## De overstap

      Je begint met je klanten en installaties. Klanten, locaties en contactpersonen importeer je zelf via CSV. Installaties en werkorders zetten we bij de start samen met je over.

      [Bekijk hoe de werkbon app van Snellio werkt](/werkbon-software), of probeer Snellio ${TRIAL_DAGEN} dagen gratis met een [proefperiode](/registreren).

      ## Bronnen

      - [BRL 100 versie 3.0, Rijkswaterstaat, 5 december 2025 (pdf via IPLO)](https://iplo.nl/publish/pages/228185/2025-12-05-brl100-versie-3-0-beveiligd-en-printbaar.pdf): §2.5.2 (werkregistratie per handeling)
    `,
  },
]

// Concepten vallen er in productie uit; index, artikelpagina en sitemap lezen
// allemaal deze lijst.
export const POSTS: Post[] = ALLE_POSTS.filter(p => !p.draft || process.env.NODE_ENV !== 'production')

export function getPost(slug: string): Post | undefined {
  return POSTS.find(p => p.slug === slug)
}

// Leestijd uit het aantal woorden van de tekst: 220 woorden per minuut,
// afgerond op hele minuten, minimaal 1. Afbeeldingsregels, link-URL's en
// losse opmaaktekens (##, -, **) tellen niet mee; de FAQ ook niet.
const WOORDEN_PER_MINUUT = 220

export function woordenAantal(content: string): number {
  return content
    .split('\n')
    .filter(regel => !/^\s*!\[[^\]]*\]\([^)]*\)\s*$/.test(regel))
    .join(' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .split(/\s+/)
    .filter(woord => /[\p{L}\p{N}]/u.test(woord))
    .length
}

export function leestijd(post: Pick<Post, 'content'>): string {
  return `${Math.max(1, Math.round(woordenAantal(post.content) / WOORDEN_PER_MINUUT))} min`
}
