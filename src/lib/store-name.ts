/**
 * Editorial copy in src/lib/site.ts names the store directly. Anywhere that
 * copy is shown — section headings, intro paragraphs, image alt text — it is
 * rewritten with the name saved in Admin → Store Settings, so a rename never
 * leaves the old name in one place and the new one in another.
 *
 * Keep the copy itself in src/lib/site.ts; this only substitutes the name.
 */
export function withStoreName(text: string, name: string): string {
  return text.replaceAll("Palm Paradise", name);
}
