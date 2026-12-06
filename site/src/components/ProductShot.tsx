import { cutoutFor, type Product } from '../content';
import { Picture } from './Picture';

interface Props {
  product: Product;
  /** How wide it is shown, for the browser to pick the right file. */
  sizes: string;
  eager?: boolean;
  /** Classes for the cut-out image (size and position inside its stage). */
  className?: string;
  /** Classes for the photo used when there is no cut-out. */
  photoClassName?: string;
  /** Next to text that already names the product: hidden from screen readers. */
  decorative?: boolean;
}

/** The product alone, cut out of its photo; falls back to the photo when there is no cut-out yet. */
export function ProductShot({ product, sizes, eager = false, className = '', photoClassName = '', decorative = false }: Props) {
  const alt = decorative ? '' : `${product.name} — Acharya Foods`;
  const cut = cutoutFor(product.image);
  if (!cut) return <Picture file={product.image} alt={alt} sizes={sizes} eager={eager} className={photoClassName} decorative={decorative} />;
  const largest = cut.variants[cut.variants.length - 1];
  return (
    <img
      className={`cutout object-contain ${className}`}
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
