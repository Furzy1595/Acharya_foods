import { Link } from 'react-router';
import { categoryName, npDigits, type Product } from '../content';
import { Picture } from './Picture';

/** The round price seal on a product photo: रु and the price in Nepali numerals, in chilli red. */
export function PriceSeal({ price, large = false }: { price?: number | null; large?: boolean }) {
  if (price === null || price === undefined) return null;
  return (
    <span
      className={`absolute flex flex-col items-center justify-center rounded-full bg-chilli text-white ring-4 ring-white ${
        large ? 'top-4 right-4 size-28' : 'top-3 right-3 size-[4.5rem]'
      }`}
    >
      <span className={`font-display leading-none ${large ? 'text-lg' : 'text-sm'}`} lang="ne">
        रु
      </span>
      <span className={`font-display leading-none ${large ? 'text-4xl' : 'text-2xl'}`} lang="ne">
        {npDigits(price)}
      </span>
      {large && <span className="mt-1 text-sm font-semibold leading-none">Rs {price}</span>}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const hasPrice = product.price !== null && product.price !== undefined;
  return (
    <li className="product-card">
      <Link to={`/products/${product.slug}/`} className="group block text-ink no-underline hover:text-ink">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-tint">
          <Picture
            file={product.image}
            alt={`${product.name} — Acharya Foods`}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 100vw"
            className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
          <span className="absolute top-4 left-4 rounded-full bg-white/95 px-3 py-1 text-sm font-semibold text-ink">
            {categoryName(product.category)}
          </span>
          <PriceSeal price={product.price} />
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-3 px-1">
          <div>
            {product.nameNp && (
              <p className="font-display text-2xl leading-tight text-ink group-hover:text-chilli" lang="ne">
                {product.nameNp}
              </p>
            )}
            <p className="font-semibold text-ink-soft group-hover:underline">{product.name}</p>
          </div>
          {hasPrice && <p className="shrink-0 font-semibold text-ink">Rs {product.price}</p>}
        </div>
      </Link>
    </li>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  if (items.length === 0) return <p className="text-lg text-ink-soft">No products in this category yet.</p>;
  return (
    <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  );
}
