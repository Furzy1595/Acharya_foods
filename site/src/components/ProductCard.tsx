import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { categoryName, content, digits, npDigits, type Product } from '../content';
import { Picture } from './Picture';
import { canBuy, useCart } from '../lib/cart';
import { CheckIcon } from './Icons';

/** "Add to cart", which says "Added" for a moment so the visitor sees it worked. */
export function AddToCart({ product, qty = 1, className = '', label = 'Add to cart' }: { product: Product; qty?: number; className?: string; label?: string }) {
  const cart = useCart();
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1800);
    return () => window.clearTimeout(t);
  }, [added]);
  return (
    <button
      type="button"
      className={`btn ${added ? 'btn-primary' : 'btn-ink'} ${className}`}
      onClick={() => {
        cart.add(product.slug, qty);
        setAdded(true);
      }}
    >
      {added ? (
        <>
          <CheckIcon /> Added
        </>
      ) : (
        label
      )}
      <span className="sr-only"> {product.name}</span>
    </button>
  );
}

/** The round price seal: रु and the price in Nepali numerals, in the jar-lid yellow. */
export function PriceSeal({ price, large = false, inverse = false }: { price?: number | null; large?: boolean; inverse?: boolean }) {
  if (price === null || price === undefined) return null;
  return (
    <span
      className={`absolute z-10 flex flex-col items-center justify-center rounded-full font-display shadow-lg ${inverse ? 'bg-white text-brand' : 'bg-sun text-coal'} ${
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

/** A shop-style card: the photo, the name in both languages, the price, and a way to order. */
export function ProductCard({ product }: { product: Product }) {
  const hasPrice = product.price !== null && product.price !== undefined;
  return (
    <li className="product-card reveal flex flex-col">
      <Link to={`/products/${product.slug}/`} className="group block flex-1 text-ink no-underline hover:text-ink">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-mist">
          <Picture
            file={product.image}
            alt={`${product.name} — Acharya Foods`}
            sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 50vw"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          />
          {product.badge && (
            <span className="absolute top-3 left-3 rounded-md bg-coal px-2.5 py-1 font-display text-[0.7rem] font-semibold tracking-[0.12em] text-white uppercase sm:text-xs">
              {product.badge}
            </span>
          )}
        </div>
        <p className="mt-4 font-display text-[0.7rem] font-semibold tracking-[0.18em] text-ink-soft uppercase sm:text-xs">{categoryName(product.category)}</p>
        <p className="mt-1 font-display text-lg leading-snug font-semibold text-ink group-hover:underline sm:text-xl">{product.name}</p>
        {product.nameNp && (
          <p className="font-display text-base font-medium text-brand sm:text-lg" lang="ne">
            {product.nameNp}
          </p>
        )}
        {hasPrice && (
          <p className="mt-2 font-display text-lg font-bold text-ink">
            Rs {product.price}
            {product.pack && <span className="ml-2 text-sm font-medium text-ink-soft">{product.pack}</span>}
          </p>
        )}
      </Link>
      {canBuy(product) ? (
        <AddToCart product={product} className="mt-4 min-h-11 w-full px-3 text-[0.75rem] sm:text-[0.85rem]" />
      ) : (
        <a href={`tel:${digits(content.contact.phone)}`} className="btn btn-ink mt-4 min-h-11 w-full px-3 text-[0.75rem] sm:text-[0.85rem]">
          Call to order<span className="sr-only"> {product.name}</span>
        </a>
      )}
    </li>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  if (items.length === 0) return <p className="text-lg text-ink-soft">No products in this category yet.</p>;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-3 xl:gap-x-8">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  );
}
