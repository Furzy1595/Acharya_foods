import { cutoutFor, type Product } from '../content';
import { stageOf } from '../lib/categories';
import { Picture } from './Picture';

interface Props {
  product: Product;
  /** How wide it is shown, for the browser to pick the right file. */
  sizes: string;
  eager?: boolean;
  className?: string;
  /** Next to text that already names the product: hidden from screen readers. */
  decorative?: boolean;
}

/** The product alone, cut out of its photo; falls back to the photo when there is no cut-out yet. */
export function ProductShot({ product, sizes, eager = false, className = '', decorative = false }: Props) {
  const alt = decorative ? '' : `${product.name} — Acharya Foods`;
  const cut = cutoutFor(product.image);
  if (!cut) return <Picture file={product.image} alt={alt} sizes={sizes} eager={eager} className={className} decorative={decorative} />;
  const largest = cut.variants[cut.variants.length - 1];
  return (
    <img
      className={className}
      src={largest.src}
      srcSet={cut.variants.map((v) => `${v.src} ${v.w}w`).join(', ')}
      sizes={sizes}
      width={cut.width}
      height={cut.height}
      alt={alt}
      aria-hidden={decorative || undefined}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
    />
  );
}

export function hasCutout(product: Product) {
  return Boolean(cutoutFor(product.image));
}

/** The product standing on the floor of its stage, in the colour of its kind. A photo fills the stage instead. */
export function Stage({ product, sizes, eager, decorative, className = '' }: Props) {
  const cut = cutoutFor(product.image);
  const slim = cut && cut.width / cut.height < 0.7; // a jar casts a narrower shadow than a packet
  return (
    <span className={`stage relative block overflow-hidden ${stageOf(product.category)} ${className}`}>
      {cut && <span className={`floor-shadow ${slim ? 'w-[50%]' : 'w-[78%]'}`} aria-hidden="true" />}
      <ProductShot
        product={product}
        sizes={sizes}
        eager={eager}
        decorative={decorative}
        className={cut ? 'stage-product absolute inset-x-[7%] bottom-0 h-[86%] w-[86%] object-contain object-bottom' : 'absolute inset-0 h-full w-full object-cover'}
      />
    </span>
  );
}
