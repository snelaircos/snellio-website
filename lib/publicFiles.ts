// Bestanden in /public controleren tijdens de build (alleen server-side).
// Gedeeld door de blog-index, de artikelpagina en het gegenereerde og:image,
// zodat een afbeelding die (nog) niet bestaat nergens als kapotte <img> of
// als og:image opduikt. Pagina's zijn statisch: na het toevoegen van een
// bestand is een nieuwe build nodig.
import { existsSync, openSync, readSync, closeSync } from 'fs'
import path from 'path'
import type { Post } from './posts'

export function publicFileExists(src: string): boolean {
  return existsSync(path.join(process.cwd(), 'public', src))
}

// Afmetingen uit de PNG-header (IHDR), voor width/height op de <img> (geen
// layout-shift) en om staande telefoon-screenshots smaller te tonen.
export function pngSize(src: string): { width: number; height: number } | null {
  try {
    const fd = openSync(path.join(process.cwd(), 'public', src), 'r')
    const buf = Buffer.alloc(24)
    readSync(fd, buf, 0, 24, 0)
    closeSync(fd)
    if (buf.toString('ascii', 1, 4) !== 'PNG') return null
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
  } catch { return null }
}

// De afbeelding van een post, maar alleen als het bestand er echt is. De
// afmetingen komen uit het bestand zelf, niet uit lib/posts.ts, zodat een
// later aangeleverde screenshot met andere maten geen verkeerde width/height
// in schema en <img> zet.
export function bestaandBeeld(post: Post): NonNullable<Post['image']> | null {
  if (!post.image || !publicFileExists(post.image.src)) return null
  const size = pngSize(post.image.src)
  return size ? { ...post.image, ...size } : post.image
}

// Gegenereerd og:image (1200×630) voor posts zonder eigen afbeelding.
export function ogBeeldPad(slug: string): string {
  return `/og/blog/${slug}`
}
