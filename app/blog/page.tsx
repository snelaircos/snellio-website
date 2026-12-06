import type { Metadata } from 'next'
import { buildMetadata }  from '@/lib/metadata'
import { breadcrumbSchema } from '@/lib/schemas'
import JsonLd    from '@/components/seo/JsonLd'
import Container from '@/components/ui/Container'
import Image     from 'next/image'
import Button    from '@/components/ui/Button'
import { POSTS, leestijd } from '@/lib/posts'
import { bestaandBeeld } from '@/lib/publicFiles'
import { CategorieIcoon, categorieStijl } from '@/lib/blogCategorie'

export const metadata: Metadata = buildMetadata({
  title:       'Blog, Tips & kennis voor HVAC-installateurs',
  description: 'Praktische artikelen over HVAC, koeltechniek, BRL 100-wetgeving, F-gassen en bedrijfsvoering voor installateurs. Kennisbank van Snellio.',
  path:        '/blog',
})

// Eén gedeelde bron voor index, artikel-pagina én sitemap — kan nooit meer
// uit elkaar lopen (dode kaarten). Zie lib/posts.ts.
const posts = POSTS.map(p => ({
  slug:     p.slug,
  title:    p.title,
  excerpt:  p.description,
  category: p.category,
  readTime: leestijd(p),
  // Eigen afbeelding alleen als het bestand er is; anders icoon en tint van
  // de categorie (lib/blogCategorie.tsx).
  beeld:    bestaandBeeld(p),
}))

export default function BlogPage() {
  return (
    <>
      <JsonLd schema={breadcrumbSchema([
        { name: 'Home', href: '/' },
        { name: 'Blog', href: '/blog' },
      ])} />

      <section className="pt-32 pb-8 px-[5%] text-center">
        <Container>
          <p className="font-mono text-[.65rem] text-[var(--accent)] uppercase tracking-[.14em] mb-3">Kennisbank</p>
          <h1 className="font-outfit font-black text-[var(--text)] tracking-tight leading-tight mb-5"
              style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            Tips & kennis voor<br />
            <span className="text-[var(--accent)]">HVAC-installateurs</span>
          </h1>
          <p className="text-[var(--text2)] text-lg max-w-lg mx-auto">
            Regelgeving, software-tips en praktijkverhalen uit de koeltechniek.
          </p>
        </Container>
      </section>

      <section className="py-16 px-[5%]">
        <div className="mx-auto max-w-5xl grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <article
              key={post.slug}
              className="reveal group flex flex-col bg-[var(--navy3)] border border-[var(--border)] rounded-2xl overflow-hidden hover:border-[rgba(10,187,214,.25)] transition-all duration-300 hover:-translate-y-1"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              {post.beeld ? (
                <div className="relative h-40 overflow-hidden border-b border-[var(--border)] bg-white">
                  <Image
                    src={post.beeld.src}
                    alt={post.beeld.alt}
                    fill
                    sizes="(min-width: 1024px) 330px, (min-width: 768px) 46vw, 92vw"
                    className="object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  className="h-40 flex items-center justify-center border-b border-[var(--border)]"
                  style={{ background: `linear-gradient(135deg, ${categorieStijl(post.category).kleur}14, ${categorieStijl(post.category).kleur}33)` }}
                >
                  <span className="flex items-center justify-center w-20 h-20 rounded-2xl bg-white/80 ring-1 ring-[var(--border)]">
                    <CategorieIcoon categorie={post.category} size={40} />
                  </span>
                </div>
              )}
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-xs font-mono text-[var(--accent)] bg-[rgba(10,187,214,.1)] px-2.5 py-1 rounded-full">
                    {post.category}
                  </span>
                  <span className="text-xs text-[var(--muted2)]">{post.readTime} lezen</span>
                </div>
                <h2 className="font-outfit font-bold text-[var(--text)] text-[1rem] leading-snug mb-3 group-hover:text-[var(--accent)] transition-colors">
                  {post.title}
                </h2>
                <p className="text-[var(--muted2)] text-sm leading-relaxed flex-1 mb-5">
                  {post.excerpt}
                </p>
                <Button href={`/blog/${post.slug}`} variant="ghost" size="sm">
                  Lees meer →
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
