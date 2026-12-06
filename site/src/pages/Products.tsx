import { NavLink, useParams } from 'react-router';
import { categories, categoryName, content, findCategory, products } from '../content';
import { Heading } from '../components/Heading';
import { ProductGrid } from '../components/ProductCard';
import { NotFound } from './NotFound';

export function Products() {
  const { category } = useParams();
  if (category && !categories.some((c) => c.slug === category)) return <NotFound />;
  const shown = category ? products.filter((p) => p.category === category) : products;
  const intro = category ? findCategory(category)?.intro : undefined;
  const chip = ({ isActive }: { isActive: boolean }) => `chip${isActive ? ' active' : ''}`;

  return (
    <section className="py-12 sm:py-16">
      <div className="wrap">
        <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Heading as="h1" np={category ? undefined : content.nepali?.products}>
              {category ? findCategory(category)?.seoName ?? categoryName(category) : 'Our products'}
            </Heading>
            {intro && <p className="lead mt-4">{intro}</p>}
          </div>
          <nav className="flex flex-wrap gap-2" aria-label="Kinds of product">
            <NavLink to="/products/" end className={chip}>
              All
            </NavLink>
            {categories.map((c) => (
              <NavLink key={c.slug} to={`/products/category/${c.slug}/`} className={chip}>
                {c.name}
              </NavLink>
            ))}
          </nav>
        </div>
        <ProductGrid items={shown} />
      </div>
    </section>
  );
}
