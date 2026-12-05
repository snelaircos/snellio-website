// Icoon en tint per blogcategorie. Gebruikt op de blogkaart als er geen
// eigen afbeelding is, en in het gegenereerde og:image (app/og/blog). Kleuren
// uit de huisstijl (app/layout.tsx :root). Alleen <path>-elementen, zodat het
// icoon ook in next/og (Satori) rendert.

export interface CategorieStijl {
  kleur: string
  paden: string[]
}

const STIJLEN: Record<string, CategorieStijl> = {
  // Document met regels
  Regelgeving: {
    kleur: '#006d8f',
    paden: ['M7 3h7l5 5v13H7z', 'M14 3v5h5', 'M10 12h6', 'M10 16h6'],
  },
  // Steeksleutel
  Praktijk: {
    kleur: '#12a87a',
    paden: ['M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z'],
  },
  // Telefoon met QR-code
  Product: {
    kleur: '#0abbd6',
    paden: [
      'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z',
      'M9.5 6.5h2v2h-2z', 'M12.5 6.5h2v2h-2z', 'M9.5 9.5h2v2h-2z', 'M13.5 10.5h1v1h-1z',
      'M11 18h2',
    ],
  },
  // Klok
  Efficiëntie: {
    kleur: '#0090b8',
    paden: ['M12 3a9 9 0 1 1 0 18a9 9 0 0 1 0-18z', 'M12 7v5l3 2'],
  },
}

const STANDAARD: CategorieStijl = STIJLEN.Regelgeving

export function categorieStijl(categorie: string): CategorieStijl {
  return STIJLEN[categorie] ?? STANDAARD
}

export function CategorieIcoon({ categorie, size = 40, kleur }: { categorie: string; size?: number; kleur?: string }) {
  const stijl = categorieStijl(categorie)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={kleur ?? stijl.kleur}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {stijl.paden.map(d => <path key={d} d={d} />)}
    </svg>
  )
}
