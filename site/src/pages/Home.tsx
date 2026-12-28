import { useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, products, type Product } from '../content';
import { Heading } from '../components/Heading';
import { Picture } from '../components/Picture';
import { AddToCart, ProductGrid } from '../components/ProductCard';
import { hasCutout, ProductShot } from '../components/ProductShot';
import { canBuy } from '../lib/cart';
import { googleMapEmbedUrl, googleMapsUrl, googleReviewUrl, hasGoogleReviews } from '../lib/reviews';

export function Home() {
  const { hero } = content.home;
  const { contact, nepali } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);
  const best = products.find((p) => p.badge && p.image);

  return (
    <>
      {/* Hero: the word for pickle on the wall, the jars on the shelf in front of it. */}
      <section className="overflow-hidden bg-brand text-white">
        <div className="wrap grid gap-x-10 lg:min-h-[min(40rem,calc(100svh-11rem))] lg:grid-cols-[1fr_1.1fr]">
          <div className="self-center pt-10 pb-8 sm:pt-14 lg:py-16">
            <h1 className="text-[clamp(2.25rem,4.4vw,3.9rem)] text-white">{hero.title}</h1>
            <p className="mt-5 max-w-[32rem] text-lg text-white sm:text-xl">{hero.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products/" className="btn btn-sun">
                See our products
              </Link>
              <Link to="/dealership/" className="btn btn-ghost-light max-md:hidden">
                Become a dealer
              </Link>
            </div>
          </div>
          <HeroShelf word={hero.bigNp} />
        </div>
      </section>
      <OrderShelf />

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

      {best && <BestSeller product={best} />}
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

/** Three jars on the shelf, the best-seller in the middle, the Nepali word behind them. They rise into place once. */
function HeroShelf({ word }: { word: string }) {
  const jars = products.filter((p) => p.category === 'pickles' && hasCutout(p));
  const centre = jars.find((p) => p.badge) ?? jars[0];
  const [left, right] = jars.filter((p) => p !== centre);
  const row = [left, centre, right].filter((p): p is Product => Boolean(p));
  return (
    <div className="relative flex h-[19rem] items-end justify-center sm:h-[26rem] lg:h-auto">
      <span
        className="absolute top-0 left-1/2 -translate-x-1/2 font-display text-[clamp(7rem,38vw,15rem)] leading-[1.25] font-extrabold whitespace-nowrap text-leaf lg:top-[2%] lg:text-[clamp(13rem,18.5vw,17.5rem)] lg:left-[54%] before:content-[attr(data-word)]"
        lang="ne"
        data-word={word}
        aria-hidden="true"
      />
      {row.map((p, i) => {
        const middle = p === centre;
        return (
          <div
            key={p.id}
            className={`rise relative ${middle ? 'z-10 h-[78%] lg:h-[27rem]' : 'h-[68%] lg:h-[23.5rem]'} ${middle ? '-mx-3 sm:-mx-4' : ''}`}
            style={{ animationDelay: `${i * 110}ms` }}
          >
            <span className="floor-shadow w-full" aria-hidden="true" />
            <ProductShot product={p} sizes="(min-width: 1024px) 230px, 130px" eager className="relative h-full w-auto max-w-none" />
          </div>
        );
      })}
    </div>
  );
}

/** The shelf the jars stand on: its edge carries the three ways to order, like shop labels. */
function OrderShelf() {
  const { contact } = content;
  const cell = 'block h-full py-4 text-coal no-underline hover:text-coal hover:underline sm:px-6 sm:py-5';
  const label = (title: string, text: string) => (
    <>
      <span className="block font-display text-lg font-semibold">{title}</span>
      <span className="block">{text}</span>
    </>
  );
  return (
    <div className="relative z-10 bg-sun">
      <ul className="wrap grid divide-y divide-coal/20 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:[&>li:first-child>a]:pl-0">
        <li>
          <Link to="/products/" className={cell}>
            {label('Order online', 'Cash on delivery')}
          </Link>
        </li>
        <li>
          <a href={`tel:${digits(contact.phone)}`} className={cell}>
            {label('Order by phone', contact.phone)}
          </a>
        </li>
        <li>
          <Link to="/dealership/" className={cell}>
            {label('For shops and dealers', 'Wholesale prices')}
          </Link>
        </li>
      </ul>
    </div>
  );
}

/** The best-seller up close: its photo to the edge of the screen, and what goes into the jar. */
function BestSeller({ product }: { product: Product }) {
  return (
    <section className="grid bg-stage-spices lg:grid-cols-2" aria-labelledby="best-title">
      <Picture
        file={product.image}
        alt={`${product.name} with its ingredients on a wooden table`}
        sizes="(min-width: 1024px) 50vw, 100vw"
        className="aspect-[4/3] h-full w-full object-cover lg:aspect-auto lg:min-h-[36rem]"
      />
      <div className="px-5 py-12 sm:px-8 sm:py-16 lg:max-w-[40rem] lg:self-center lg:px-16">
        <h2 id="best-title" className="text-[2rem] sm:text-[2.75rem]">
          {product.name}, {product.badge?.charAt(0).toLowerCase()}
          {product.badge?.slice(1)}
        </h2>
        {product.nameNp && (
          <p className="mt-2 font-display text-xl font-medium sm:text-2xl" lang="ne">
            {product.nameNp}
          </p>
        )}
        <p className="mt-5 text-lg sm:text-xl">{product.description}</p>
        {product.ingredients && product.ingredients.length > 0 && (
          <ul className="mt-8 grid grid-cols-2 gap-x-6 border-t border-coal/25">
            {product.ingredients.map((x) => (
              <li key={x.text} className="border-b border-coal/25 py-3">
                <span className="block font-display text-lg font-semibold" lang="ne">
                  {x.np}
                </span>
                {x.text}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          {canBuy(product) && <AddToCart product={product} label={`Add to cart, Rs ${product.price}`} />}
          <Link to={`/products/${product.slug}/`} className="font-semibold text-ink">
            More about it
          </Link>
        </div>
      </div>
    </section>
  );
}

/** Our story: the kitchen table, the words, and how a jar is made in three steps. */
function Story() {
  const { hero, story } = content.home;
  return (
    <section className="py-16 sm:py-24" id="story">
      <div className="wrap">
        <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
          <Picture
            file={story.image ?? hero.image}
            alt={story.imageAlt ?? hero.imageAlt}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="aspect-[4/3] w-full object-cover lg:aspect-square"
          />
          <div>
            <Heading np={content.nepali?.story}>{story.title}</Heading>
            <p className="mt-6 text-xl leading-relaxed text-ink">{story.lead}</p>
            <div className="mt-4 max-w-[38rem] space-y-4 text-lg text-ink-soft">
              {story.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
        {story.steps.length > 0 && (
          <ol className="mt-14 grid gap-8 border-t-2 border-ink pt-8 sm:grid-cols-3 sm:gap-10">
            {story.steps.map((step) => (
              <li key={step.text}>
                <span className="block font-display text-2xl leading-normal font-semibold text-brand sm:text-[1.75rem]" lang="ne">
                  {step.np}
                </span>
                <span className="block text-lg text-ink">{step.text}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

/** Dealers: our packets on their shelf, and what they get. */
function DealerBand() {
  const { dealership, nepali } = content;
  const packs = products.filter((p) => p.category !== 'pickles' && hasCutout(p)).slice(0, 4);
  return (
    <section className="overflow-hidden bg-coal pt-16 pb-16 text-white sm:pt-24 sm:pb-20" id="dealership">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div>
          <Heading np={nepali?.dealership} light>
            {dealership.title}
          </Heading>
          <p className="mt-5 max-w-[34rem] text-lg text-white/85">{dealership.intro.replace(/ Here.s what you get:?$/, '')}</p>
          <Link to="/dealership/" className="btn btn-sun mt-8">
            Apply for dealership
          </Link>
          <p className="mt-4 text-white/85">We get back to you within 48 hours.</p>
        </div>
        {packs.length > 0 && (
          <div className="self-end" aria-hidden="true">
            <div className="flex items-end bg-stage-snacks px-3 pt-8 sm:px-6 sm:pt-14">
              {packs.map((p) => (
                <ProductShot key={p.id} product={p} sizes="(min-width: 1024px) 200px, 25vw" decorative className="h-auto w-1/4" />
              ))}
            </div>
            <span className="shelf-edge" />
          </div>
        )}
      </div>
      <div className="wrap mt-14">
        <Benefits light />
      </div>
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

/** What a dealer gets, as a plain list: side by side on the dark band, one under the other beside the form. */
export function Benefits({ light = false }: { light?: boolean }) {
  return (
    <ul className={`grid gap-x-8 ${light ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2'}`}>
      {content.dealership.benefits.map((b) => (
        <li key={b.title} className={`border-t py-5 ${light ? 'border-white/30' : 'border-line'}`}>
          <strong className={`block font-display text-lg font-semibold ${light ? 'text-white' : 'text-ink'}`}>{b.title}</strong>
          <span className={light ? 'text-white/85' : 'text-ink-soft'}>{b.text.charAt(0).toUpperCase() + b.text.slice(1)}.</span>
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
