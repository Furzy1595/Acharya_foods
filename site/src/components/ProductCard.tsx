import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { content, digits, type Product } from '../content';
import { Stage } from './ProductShot';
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

/** The price as a paper tag clipped to the shelf edge. */
export function PriceTag({ product, large = false }: { product: Product; large?: boolean }) {
  if (product.price === null || product.price === undefined) return null;
  return (
    <span
      className={`price-tag absolute z-10 bg-white font-display font-bold text-ink ${
        large ? '-bottom-4 left-6 px-5 py-2.5 text-3xl sm:left-8' : '-bottom-3 left-3 px-3 py-1 text-lg sm:left-5 sm:text-xl'
      }`}
    >
      Rs {product.price}
    </span>
  );
}

/** A product on the shop's shelf: it stands on the yellow edge, its price clipped under it. */
export function ProductCard({ product }: { product: Product }) {
  return (
    <li className="product-card flex min-w-0 flex-col">
      <Link to={`/products/${product.slug}/`} className="group block flex-1 text-ink no-underline hover:text-ink">
        <span className="relative block">
          <Stage product={product} sizes="(min-width: 1024px) 380px, (min-width: 640px) 45vw, 50vw" className="aspect-[4/5] sm:aspect-square" />
          {product.badge && (
            <span className="absolute top-3 left-3 rounded-full bg-coal px-3 py-1 font-display text-xs font-medium text-white sm:left-5 sm:text-sm">{product.badge}</span>
          )}
          <span className="shelf-edge" aria-hidden="true" />
          <PriceTag product={product} />
        </span>
        <span className="block px-3 pt-6 sm:px-5">
          <span className="block font-display text-base leading-snug font-semibold text-ink group-hover:underline sm:text-xl">{product.name}</span>
          {product.nameNp && (
            <span className="block font-display text-base text-brand sm:text-lg" lang="ne">
              {product.nameNp}
            </span>
          )}
          {product.pack && <span className="block text-sm text-ink-soft">{product.pack}</span>}
        </span>
      </Link>
      <div className="px-3 pt-4 sm:px-5">
        {canBuy(product) ? (
          <AddToCart product={product} className="min-h-11 w-full px-3 sm:w-auto sm:px-6" />
        ) : (
          <a href={`tel:${digits(content.contact.phone)}`} className="btn btn-ink min-h-11 w-full px-3 sm:w-auto sm:px-6">
            Call to order<span className="sr-only"> {product.name}</span>
          </a>
        )}
      </div>
    </li>
  );
}

/** Products side by side with no gaps, so each row reads as one long shelf. */
export function ProductGrid({ items }: { items: Product[] }) {
  if (items.length === 0) return <p className="text-lg text-ink-soft">No products in this category yet.</p>;
  return (
    <ul className="grid grid-cols-2 gap-y-12 sm:gap-y-16 lg:grid-cols-3">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  );
}
