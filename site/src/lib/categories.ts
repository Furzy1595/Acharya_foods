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

/** The soft "stage" colour a product stands on. */
const STAGE: Record<string, string> = {
  pickles: 'bg-stage-pickles',
  spices: 'bg-stage-spices',
  flour: 'bg-stage-flour',
  snacks: 'bg-stage-snacks',
  seasoning: 'bg-stage-seasoning',
};

export function categoryNp(category: Category | string): string | undefined {
  return NP[typeof category === 'string' ? category : category.slug];
}

export function stageOf(slug: string) {
  return STAGE[slug] ?? 'bg-tint';
}

export function productsIn(slug: string) {
  return products.filter((p) => p.category === slug);
}

/** One product from each kind, best-sellers first. */
export function featured(count: number) {
  const ordered = [...products.filter((p) => p.badge), ...products.filter((p) => !p.badge)];
  const picked: typeof products = [];
  for (const p of ordered) {
    if (picked.length >= count) break;
    if (!picked.some((q) => q.category === p.category) && p.image) picked.push(p);
  }
  return picked;
}
