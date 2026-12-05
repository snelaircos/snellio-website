import { ImageResponse } from 'next/og'
import { POSTS, getPost } from '@/lib/posts'
import { CategorieIcoon, categorieStijl } from '@/lib/blogCategorie'

// Gegenereerd og:image (1200×630) voor blogposts zonder eigen afbeelding:
// titel, categorie met icoon en tint. Wordt in app/blog/[slug] alleen
// gebruikt als bestaandBeeld() niets vindt; een aangeleverde screenshot
// vervangt deze kaart dus vanzelf. Zelfde palet als app/opengraph-image.tsx.
// Een route handler en geen opengraph-image.tsx in app/blog/[slug]: die
// file-conventie zou ook de eigen afbeeldingen van posts overschrijven.

export const runtime = 'nodejs'
export const dynamicParams = false

export function generateStaticParams() {
  return POSTS.map(p => ({ slug: p.slug }))
}

export async function GET(_req: Request, { params }: { params: { slug: string } }) {
  const post = getPost(params.slug)
  if (!post) return new Response('Niet gevonden', { status: 404 })
  const { kleur } = categorieStijl(post.category)

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: 'linear-gradient(135deg, #ffffff 0%, #f4f7fa 55%, #e8f1f7 100%)',
          padding: '64px 84px 72px',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* Merk */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #0abbd6, #0090b8)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: 34,
              fontWeight: 800,
            }}
          >
            S
          </div>
          <div style={{ display: 'flex', color: '#0f2133', fontSize: 38, fontWeight: 800 }}>Snellio</div>
          <div style={{ display: 'flex', color: '#5f7791', fontSize: 28, marginLeft: 8 }}>Blog</div>
        </div>

        {/* Categorie en titel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: 16,
                background: '#ffffff',
                border: `2px solid ${kleur}55`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CategorieIcoon categorie={post.category} size={40} />
            </div>
            <div style={{ display: 'flex', color: kleur, fontSize: 30, fontWeight: 700 }}>{post.category}</div>
          </div>
          <div
            style={{
              display: 'flex',
              color: '#0f2133',
              fontSize: post.title.length > 70 ? 50 : 58,
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-1px',
              maxWidth: 1030,
            }}
          >
            {post.title}
          </div>
        </div>

        {/* Onderbalk */}
        <div style={{ display: 'flex', color: '#0090b8', fontSize: 26, fontWeight: 700 }}>snellio.nl/blog</div>

        {/* Accentlijn in de tint van de categorie */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 10,
            background: `linear-gradient(90deg, ${kleur}, #0090b8)`,
            display: 'flex',
          }}
        />
      </div>
    ),
    { width: 1200, height: 630 },
  )
}
