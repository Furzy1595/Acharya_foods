// How each kind of product looks on the site. The names and intros come from content/site.json;
// this only adds colour and the Nepali word, so a new category from the business system still works.
import { products, type Category, type Product } from '../content';

const NP: Record<string, string> = {
  pickles: 'अचार',
  spices: 'मसला',
  flour: 'पिठो',
  snacks: 'खाजा',
  seasoning: 'स्वाद',
};

/** The "stage" colour a product stands on. */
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

/** The three pickles stand on the colour of their own label. */
const LABEL: Record<string, string> = {
  'mango-pickle': 'bg-label-mango',
  'chilli-pickle': 'bg-label-chilli',
  'mixed-vegetable-pickle': 'bg-label-mixed',
};

export function stageOf(product: Product) {
  return LABEL[product.slug] ?? STAGE[product.category] ?? 'bg-tint';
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
