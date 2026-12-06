import { Link, useParams } from 'react-router';
import { categoryName, findProduct, products } from '../content';
import { Heading } from '../components/Heading';
import { ProductShot } from '../components/ProductShot';
import { stageOf } from '../lib/categories';
import { PriceSeal, ProductGrid } from '../components/ProductCard';
import { NotFound } from './NotFound';

const CATEGORY_NP: Record<string, string> = {
  pickles: 'अरू अचार',
  flour: 'अरू पिठो',
  snacks: 'अरू खाजा',
  spices: 'अरू मसला',
  seasoning: 'अरू मसला',
};

export function ProductPage() {
  const { slug } = useParams();
  const product = findProduct(slug);
  if (!product) return <NotFound />;
  const related = products.filter((p) => p.category === product.category && p.id !== product.id);
  const others = related.length > 0 ? related : products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <>
      <section className="py-10 sm:py-14">
        <div className="wrap">
          <nav className="mb-8 flex flex-wrap items-center gap-2 text-base" aria-label="You are here">
            <Link to="/products/">Products</Link>
            <span aria-hidden="true" className="text-ink-soft">
              /
            </span>
            <Link to={`/products/category/${product.category}/`}>{categoryName(product.category)}</Link>
          </nav>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className={`relative flex aspect-square items-center justify-center self-start overflow-hidden rounded-[2.5rem] ${stageOf(product.category)}`}>
              <ProductShot
                product={product}
                sizes="(min-width: 1024px) 460px, 80vw"
                eager
                className="h-[90%] w-[94%]"
                photoClassName="absolute inset-0 h-full w-full object-cover"
              />
              <PriceSeal price={product.price} large />
            </div>
            <div className="lg:pt-4">
              {product.badge && (
                <p className="inline-block rounded-full bg-mustard px-4 py-1 font-display font-semibold text-cocoa">{product.badge}</p>
              )}
              <h1 className="mt-4 flex flex-col gap-1">
                {product.nameNp && (
                  <span className="text-[clamp(3rem,9vw,5rem)] leading-[1] text-chilli" lang="ne">
                    {product.nameNp}
                  </span>
                )}
                <span className="text-[2rem] text-ink sm:text-[2.5rem]">{product.name}</span>
              </h1>
              {product.pack && <p className="mt-2 font-semibold text-ink-soft">{product.pack}</p>}
              <p className="lead mt-5">{product.description}</p>
              {product.ingredients && product.ingredients.length > 0 && (
                <>
                  <p className="mt-8 mb-3 font-semibold">What goes into the jar</p>
                  <ul className="flex flex-wrap gap-2">
                    {product.ingredients.map((x) => (
                      <li key={x.text} className="rounded-full bg-mustard-soft px-4 py-1.5">
                        <span lang="ne" className="font-display font-semibold">
                          {x.np}
                        </span>{' '}
                        <span className="text-ink-soft">{x.text}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={`/contact/?product=${product.slug}`} className="btn btn-primary">
                  Ask about this product
                </Link>
                <Link to="/dealership/" className="btn btn-outline">
                  Stock it in your shop
                </Link>
              </div>
              <p className="mt-6 border-l-4 border-mustard pl-4 text-ink-soft">No artificial colours, flavours or preservatives.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
        <div className="wrap">
          <div className="mb-10">
            <Heading np={related.length > 0 ? CATEGORY_NP[product.category] : undefined}>
              {related.length > 0 ? `More ${categoryName(product.category).toLowerCase()}` : 'More from our kitchen'}
            </Heading>
          </div>
          <ProductGrid items={others} />
        </div>
      </section>
    </>
  );
}
