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
      className={`btn ${added ? 'btn-ink' : 'btn-primary'} ${className}`}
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

/** A product on its own colour, then its name, how to eat it, the price and the button. */
export function ProductCard({ product }: { product: Product }) {
  return (
    <li className="product-card flex min-w-0 flex-col">
      <Link to={`/products/${product.slug}/`} className="group block flex-1 text-ink no-underline hover:text-ink">
        <span className="relative block">
          <Stage product={product} sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 50vw" className="aspect-[4/5]" />
          {product.badge && (
            <span className="absolute top-3 left-3 rounded-lg bg-chilli px-2.5 pt-1 pb-0.5 font-display text-sm font-semibold text-white sm:top-4 sm:left-4 sm:text-base">
              {product.badge}
            </span>
          )}
        </span>
        <span className="mt-4 block font-display text-xl leading-tight font-bold text-ink group-hover:underline sm:text-[1.625rem]">{product.name}</span>
        {product.nameNp && (
          <span className="block font-display text-base text-brand sm:text-xl" lang="ne">
            {product.nameNp}
          </span>
        )}
        {product.pack && <span className="block text-base text-ink-soft">{product.pack}</span>}
        {product.serve && <span className="mt-1 block leading-snug text-ink-soft max-sm:hidden">{product.serve}</span>}
      </Link>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        {product.price !== null && product.price !== undefined && <span className="font-display text-xl font-bold sm:text-2xl">Rs {product.price}</span>}
        {canBuy(product) ? (
          <AddToCart product={product} className="min-h-11 px-3 sm:px-5" />
        ) : (
          <a href={`tel:${digits(content.contact.phone)}`} className="btn btn-primary min-h-11 px-3 sm:px-5">
            Call to order<span className="sr-only"> {product.name}</span>
          </a>
        )}
      </div>
    </li>
  );
}

export function ProductGrid({ items }: { items: Product[] }) {
  if (items.length === 0) return <p className="text-lg text-ink-soft">No products in this category yet.</p>;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14 lg:grid-cols-3 lg:gap-x-8">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </ul>
  );
}
