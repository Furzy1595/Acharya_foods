// How each kind of product looks on the site. The names and intros come from content/site.json;
// this only adds colour and the Nepali word, so a new category from the business system still works.
import { products, type Category } from '../content';

const NP: Record<string, string> = {
  pickles: 'अचार',
  spices: 'मसला',
  flour: 'पिठो',
  snacks: 'खाजा',
  seasoning: 'स्वाद',
};

/** Background and text classes for a category's tile. Each pair passes WCAG AA. */
const LOOK: Record<string, { bg: string; text: string; soft: string }> = {
  pickles: { bg: 'bg-chilli', text: 'text-white', soft: 'text-white/85' },
  spices: { bg: 'bg-mustard', text: 'text-forest', soft: 'text-forest/80' },
  flour: { bg: 'bg-wheat', text: 'text-forest', soft: 'text-forest/80' },
  snacks: { bg: 'bg-leaf', text: 'text-white', soft: 'text-white/85' },
  seasoning: { bg: 'bg-forest', text: 'text-white', soft: 'text-white/80' },
};
const FALLBACK = { bg: 'bg-forest', text: 'text-white', soft: 'text-white/80' };

export function categoryNp(category: Category | string): string | undefined {
  const slug = typeof category === 'string' ? category : category.slug;
  return NP[slug];
}

export function categoryLook(slug: string) {
  return LOOK[slug] ?? FALLBACK;
}

export function productsIn(slug: string) {
  return products.filter((p) => p.category === slug);
}

/** One product from each kind, best-sellers first: what the home page shows off. */
export function featured(count: number) {
  const ordered = [...products.filter((p) => p.badge), ...products.filter((p) => !p.badge)];
  const picked: typeof products = [];
  for (const p of ordered) {
    if (picked.length >= count) break;
    if (!picked.some((q) => q.category === p.category) && p.image) picked.push(p);
  }
  return picked;
}
