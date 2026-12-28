import { useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, findProduct, products, type Product } from '../content';
import { Heading } from '../components/Heading';
import { Picture } from '../components/Picture';
import { AddToCart, ProductGrid } from '../components/ProductCard';
import { hasCutout, ProductShot, Stage } from '../components/ProductShot';
import { canBuy } from '../lib/cart';
import { googleMapEmbedUrl, googleMapsUrl, googleReviewUrl, hasGoogleReviews } from '../lib/reviews';

export function Home() {
  const { hero, promises = [], meals } = content.home;
  const { contact, nepali } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);

  return (
    <>
      {/* The meal, with our jar on the table. On a computer the words sit on the kitchen wall in the photo. */}
      <section className="relative overflow-hidden bg-pine text-white">
        <div className="wrap relative z-10 pt-10 pb-8 sm:pt-14 lg:flex lg:min-h-[min(46rem,calc(100svh-5rem))] lg:flex-col lg:justify-start lg:pt-[clamp(3rem,8vh,6rem)]">
          <h1 className="max-w-[11ch] text-[clamp(3.25rem,7vw,6.5rem)] leading-[0.92] text-white">{hero.title}</h1>
          <p className="mt-5 max-w-[27rem] text-xl leading-snug text-pretty lg:max-w-[min(27rem,35vw)] text-white">{hero.body}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/products/" className="btn btn-sun">
              Shop our products
            </Link>
            <Link to="/dealership/" className="btn btn-ghost-light max-md:hidden lg:max-xl:hidden">
              Become a dealer
            </Link>
          </div>
        </div>
        <Picture file={hero.image} alt={hero.imageAlt} sizes="(min-width: 1310px) 1308px, (min-width: 1024px) 100vw, 170vw" eager className="hero-photo" />
      </section>

      {promises.length > 0 && (
        <ul className="grid grid-cols-2 bg-sun text-ink lg:grid-cols-4">
          {promises.map((p) => (
            <li key={p.text} className="border-ink/15 px-5 py-4 text-center max-lg:odd:border-r max-lg:[&:nth-child(-n+2)]:border-b lg:border-r lg:py-6 lg:last:border-r-0">
              <span className="block font-display text-xl leading-snug font-bold sm:text-2xl" lang="ne">
                {p.np}
              </span>
              <span className="block leading-snug">{p.text}</span>
            </li>
          ))}
        </ul>
      )}

      {/* The shop: every product, straight away, with a filter. */}
      <section className="py-16 sm:py-24" id="products">
        <div className="wrap">
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <Heading np={nepali?.products}>Our products</Heading>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Show one kind of product">
              <button type="button" className="chip" aria-pressed={category === 'all'} onClick={() => setCategory('all')}>
                All
              </button>
              {categories.map((c) => (
                <button key={c.slug} type="button" className="chip" aria-pressed={category === c.slug} onClick={() => setCategory(c.slug)}>
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <ProductGrid items={shown} />
        </div>
      </section>

      {meals && meals.items.length > 0 && <Meals />}
      <Story />
      <DealerBand />
      {hasGoogleReviews() && <Reviews />}

      <section className="py-16 sm:py-24" id="contact">
        <div className="wrap grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <Heading np={nepali?.contact}>{contact.title}</Heading>
            <p className="lead mt-4">{contact.intro}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/contact/" className="btn btn-primary">
                Send a message
              </Link>
              <Link to="/support/" className="btn btn-outline">
                Help with a product
              </Link>
            </div>
          </div>
          <ContactDetails className="self-center" />
        </div>
      </section>
    </>
  );
}

/** Dishes to cook, each with the packet or jar it needs, ready to add. */
function Meals() {
  const { meals } = content.home;
  if (!meals) return null;
  return (
    <section className="bg-mist py-16 sm:py-24" id="meals">
      <div className="wrap">
        <div className="mb-10">
          <Heading np={meals.titleNp}>{meals.title}</Heading>
          {meals.intro && <p className="lead mt-4">{meals.intro}</p>}
        </div>
        <ul className="grid gap-x-8 gap-y-14 md:grid-cols-2">
          {meals.items.map((m) => (
            <li key={m.title}>
              <Picture file={m.image} alt={m.alt} sizes="(min-width: 1312px) 624px, (min-width: 768px) 48vw, 100vw" className="aspect-[4/3] w-full rounded-2xl object-cover" />
              <h3 className="mt-5 flex flex-wrap items-baseline gap-x-3 text-[1.75rem] sm:text-[2.25rem]">
                {m.title}
                {m.np && (
                  <span className="text-xl leading-normal font-medium tracking-normal text-brand sm:text-2xl" lang="ne">
                    {m.np}
                  </span>
                )}
              </h3>
              <p className="mt-1 max-w-[34rem] text-ink-soft">{m.text}</p>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {m.products.map((slug) => {
                  const p = findProduct(slug);
                  return p && <MealProduct key={slug} product={p} />;
                })}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MealProduct({ product }: { product: Product }) {
  return (
    <li className="flex items-center gap-4 py-3">
      <Stage product={product} sizes="64px" decorative className="size-16 shrink-0" />
      <span className="min-w-0 flex-1 leading-tight">
        <Link to={`/products/${product.slug}/`} className="block font-display text-lg font-semibold text-ink no-underline hover:underline sm:text-xl">
          {product.name}
        </Link>
        {canBuy(product) && <span className="text-ink-soft">Rs {product.price}</span>}
      </span>
      {canBuy(product) && <AddToCart product={product} label="Add" className="min-h-11 px-5" />}
    </li>
  );
}

/** Our story: the grinding stone, the words, and how a jar is made in three steps. */
function Story() {
  const { hero, story } = content.home;
  return (
    <section className="bg-pine text-white" id="story">
      <div className="grid lg:grid-cols-2">
        <Picture
          file={story.image ?? hero.image}
          alt={story.imageAlt ?? hero.imageAlt}
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto lg:min-h-[44rem]"
        />
        <div className="px-5 py-14 sm:px-8 sm:py-20 lg:max-w-[42rem] lg:self-center lg:px-16">
          <Heading np={content.nepali?.story} light>
            {story.title}
          </Heading>
          <p className="mt-6 text-xl leading-snug sm:text-2xl">{story.lead}</p>
          <div className="mt-5 space-y-4 text-white/85">
            {story.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {story.steps.length > 0 && (
            <ol className="mt-8 divide-y divide-white/20 border-y border-white/20">
              {story.steps.map((step) => (
                <li key={step.text} className="grid items-baseline gap-x-6 py-3 sm:grid-cols-[13rem_1fr]">
                  <span className="font-display text-2xl font-bold text-sun" lang="ne">
                    {step.np}
                  </span>
                  <span>{step.text}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}

/** Dealers: the whole range side by side, and what they get. */
function DealerBand() {
  const { dealership, nepali } = content;
  const range = products.filter((p) => hasCutout(p));
  const row = [...range.filter((p) => p.category !== 'pickles').slice(0, 2), ...range.filter((p) => p.category === 'pickles'), ...range.filter((p) => p.category !== 'pickles').slice(2, 4)];
  return (
    <section className="overflow-hidden bg-sun pt-16 text-ink sm:pt-24" id="dealership">
      <div className="wrap grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <div>
          <Heading>{dealership.title}</Heading>
          {nepali?.dealership && (
            <p className="mt-1 font-display text-2xl font-medium sm:text-[1.75rem]" lang="ne">
              {nepali.dealership}
            </p>
          )}
          <p className="mt-5 max-w-[34rem] text-xl leading-snug">{dealership.intro.replace(/ Here.s what you get:?$/, '')}</p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to="/dealership/" className="btn btn-ink">
              Apply for dealership
            </Link>
            <span>We get back to you within 48 hours.</span>
          </div>
        </div>
        <Benefits className="lg:self-end" />
      </div>
      {row.length > 0 && (
        <div className="mx-auto mt-14 flex max-w-[76rem] items-end justify-center px-3" aria-hidden="true">
          {row.map((p) => (
            <ProductShot key={p.id} product={p} sizes="(min-width: 1024px) 190px, 24vw" decorative className={`h-auto shrink-0 ${p.category === 'pickles' ? 'w-[20%] sm:w-[13%]' : 'w-[25%] sm:w-[15.5%]'}`} />
          ))}
        </div>
      )}
      <span className="block h-4 bg-pine" aria-hidden="true" />
    </section>
  );
}

/** Google reviews: ask for one, and show where the business is on Google Maps (with its rating). */
function Reviews() {
  const { site } = content;
  return (
    <section className="border-y border-line bg-mist py-16 sm:py-24" id="reviews" aria-labelledby="reviews-title">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16">
        <div>
          <h2 id="reviews-title" className="text-[2.25rem] sm:text-5xl">
            Loved our achar? Tell others on Google.
          </h2>
          <div className="mt-5 flex items-center gap-1 text-sun-deep" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((i) => (
              <svg key={i} viewBox="0 0 24 24" className="size-7" fill="currentColor">
                <path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9L12 2.5Z" />
              </svg>
            ))}
          </div>
          <p className="lead mt-4">
            Every review helps another family find real Nepali achar from {site.place.replace(/, Nepal$/, '')}. It takes a minute, and we read every one.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={googleReviewUrl()} target="_blank" rel="noopener">
              Write a Google review
            </a>
            <a className="btn btn-outline" href={googleMapsUrl()} target="_blank" rel="noopener">
              Read our reviews
            </a>
          </div>
        </div>
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <iframe
            title={`${site.name} on Google Maps`}
            src={googleMapEmbedUrl()}
            className="block aspect-[4/3] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>
    </section>
  );
}

/** What a dealer gets, as a plain list. */
export function Benefits({ className = '' }: { className?: string }) {
  return (
    <ul className={`grid gap-x-8 sm:grid-cols-2 ${className}`}>
      {content.dealership.benefits.map((b) => (
        <li key={b.title} className="border-t border-ink/25 py-4 leading-snug">
          <strong className="block font-display text-xl font-bold">{b.title}</strong>
          {b.text.charAt(0).toUpperCase() + b.text.slice(1)}.
        </li>
      ))}
    </ul>
  );
}

export function ContactDetails({ className = '' }: { className?: string }) {
  const { contact } = content;
  return (
    <dl className={`divide-y divide-line border-y border-line ${className}`}>
      <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
        <dt className="font-semibold text-ink-soft">Visit us</dt>
        <dd>
          {contact.addressName}, {contact.addressLine}
        </dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
        <dt className="font-semibold text-ink-soft">Call us</dt>
        <dd>
          <a className="font-semibold" href={`tel:${digits(contact.phone)}`}>
            {contact.phone}
          </a>
        </dd>
      </div>
      <div className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
        <dt className="font-semibold text-ink-soft">Email us</dt>
        <dd>
          <a className="break-all" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </dd>
      </div>
    </dl>
  );
}
