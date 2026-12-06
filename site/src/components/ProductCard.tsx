import { Link } from 'react-router';
import { categoryName, npDigits, type Product } from '../content';
import { stageOf } from '../lib/categories';
import { ProductShot } from './ProductShot';

/** The round price seal: रु and the price in Nepali numerals, in chilli red. */
export function PriceSeal({ price, large = false, inverse = false }: { price?: number | null; large?: boolean; inverse?: boolean }) {
  if (price === null || price === undefined) return null;
  return (
    <span
      className={`absolute z-10 flex flex-col items-center justify-center rounded-full font-display shadow-lg ${inverse ? 'bg-white text-chilli' : 'bg-chilli text-white'} ${
        large ? 'top-6 right-6 size-28' : 'top-4 right-4 size-16'
      }`}
    >
      <span className={`leading-none font-semibold ${large ? 'text-lg' : 'text-xs'}`} lang="ne">
        रु
      </span>
      <span className={`leading-none font-bold ${large ? 'text-4xl' : 'text-xl'}`} lang="ne">
        {npDigits(price)}
      </span>
      {large && <span className="mt-1 font-sans text-sm leading-none font-semibold">Rs {price}</span>}
    </span>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const hasPrice = product.price !== null && product.price !== undefined;
  return (
    <li className="product-card">
      <Link to={`/products/${product.slug}/`} className="group block text-ink no-underline hover:text-ink">
        <div className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[2rem] ${stageOf(product.category)}`}>
          <span className="absolute top-4 left-4 z-10 rounded-full bg-white/90 px-3 py-1 text-sm font-semibold text-ink">
            {categoryName(product.category)}
          </span>
          <ProductShot
            product={product}
            sizes="(min-width: 1024px) 300px, (min-width: 640px) 40vw, 80vw"
            className="h-[82%] w-[90%] transition-transform duration-500 group-hover:-translate-y-2 group-hover:scale-[1.04]"
            photoClassName="absolute inset-0 h-full w-full object-cover"
          />
        </div>
        <div className="mt-4 flex items-start justify-between gap-3 px-1">
          <div>
            {product.nameNp && (
              <p className="font-display text-2xl leading-tight font-semibold text-ink group-hover:text-chilli" lang="ne">
                {product.nameNp}
              </p>
            )}
            <p className="font-semibold text-ink-soft group-hover:underline">{product.name}</p>
          </div>
          {hasPrice && <p className="shrink-0 rounded-full border border-line bg-white px-3 py-1 font-display text-lg font-semibold text-ink">Rs {product.price}</p>}
        </div>
      </Link>
    </li>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  if (items.length === 0) return <p className="text-lg text-ink-soft">No products in this category yet.</p>;
  return (
    <ul className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  );
}
