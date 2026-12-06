import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, npDigits, products, type Product } from '../content';
import { Heading } from '../components/Heading';
import { Picture } from '../components/Picture';
import { PriceSeal, ProductGrid } from '../components/ProductCard';
import { categoryLook, categoryNp, featured, productsIn } from '../lib/categories';

export function Home() {
  const { hero, story } = content.home;
  const { dealership, contact, nepali, site } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);
  const showcase = featured(5);
  const spotlight = featured(2);

  return (
    <>
      {/* Mustard, the colour of the oil every jar is made with, woven with the dhaka motif. */}
      <section className="weave overflow-hidden bg-mustard">
        <div className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-20">
          <div>
            {hero.eyebrowNp && (
              <p className="font-display text-xl text-ink sm:text-2xl" lang="ne">
                {hero.eyebrowNp}
              </p>
            )}
            <h1 className="mt-2">
              <span
                className="settle block origin-bottom-left text-[clamp(6.5rem,26vw,13.5rem)] leading-[0.95] text-chilli"
                lang="ne"
              >
                {hero.bigNp}
              </span>
              {hero.restNp && (
                <span className="block text-[clamp(2.4rem,9vw,4.5rem)] leading-[1.05] text-forest" lang="ne">
                  {hero.restNp}
                </span>
              )}
              <span className="mt-6 block max-w-[22ch] text-[1.75rem] leading-tight text-forest sm:text-[2.1rem]">
                {hero.title}
              </span>
            </h1>
            <p className="mt-4 max-w-[34rem] text-lg text-forest sm:text-xl">{hero.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products/" className="btn btn-ink">
                See our products
              </Link>
              <Link to="/dealership/" className="btn btn-outline text-forest">
                Become a dealer
              </Link>
            </div>
          </div>
          <Showcase items={showcase} stamp={hero.stampNp} ring={hero.stampText ?? ''} year={site.established} />
        </div>
      </section>

      <Facts />

      <section className="py-16 sm:py-24" aria-labelledby="kinds-title">
        <div className="wrap">
          <h2 id="kinds-title" className="heading flex flex-col gap-1">
            <span className="text-2xl text-chilli sm:text-3xl" lang="ne">
              के खोज्दै हुनुहुन्छ?
            </span>
            <span className="text-[2rem] leading-[1.1] sm:text-[2.6rem]">Find your jar</span>
          </h2>
          <CategoryTiles />
        </div>
      </section>

      {spotlight.length > 0 && (
        <section className="pb-16 sm:pb-24" aria-label="Customer favourites">
          <div className="wrap grid gap-5 lg:grid-cols-2">
            {spotlight.map((p) => (
              <Spotlight key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <section className="border-t border-line py-16 sm:py-24" id="products">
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

      <section className="bg-mustard-soft py-16 sm:py-24" id="story">
        <div className="wrap grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <Picture
              file={hero.image}
              alt={hero.imageAlt}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="aspect-[4/3] w-full rounded-[2rem] object-cover"
            />
            <p
              className="absolute -bottom-6 left-6 rounded-[1.25rem] bg-leaf px-5 py-3 font-display text-4xl leading-none text-white sm:text-5xl"
              lang="ne"
            >
              {npDigits(site.established)}
            </p>
          </div>
          <div className="pt-6 lg:pt-0">
            <Heading np={nepali?.story}>{story.title}</Heading>
            <p className="mt-6 text-xl leading-relaxed text-ink">{story.lead}</p>
            <div className="mt-4 max-w-[38rem] space-y-4 text-lg text-ink-soft">
              {story.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
        {story.steps.length > 0 && (
          <div className="wrap mt-14">
            <ol className="grid gap-4 md:grid-cols-3">
              {story.steps.map((step, i) => (
                <li key={step.text} className="flex gap-4 rounded-[1.5rem] bg-white p-6">
                  <span
                    className="flex size-12 shrink-0 items-center justify-center rounded-full bg-chilli font-display text-2xl text-white"
                    lang="ne"
                    aria-hidden="true"
                  >
                    {npDigits(i + 1)}
                  </span>
                  <span>
                    <span className="block font-display text-2xl text-ink" lang="ne">
                      {step.np}
                    </span>
                    <span className="block text-ink-soft">{step.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>

      <section className="bg-forest py-16 text-white sm:py-24" id="dealership">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <Heading np={nepali?.dealership} light>
              {dealership.title}
            </Heading>
            <p className="mt-5 max-w-[34rem] text-lg text-white/85">{dealership.intro.replace(/ Here.s what you get:?$/, '')}</p>
            <Link to="/dealership/" className="btn btn-mustard mt-8">
              Apply for dealership
            </Link>
            <p className="mt-3 text-white/75">We get back to you within 48 hours.</p>
          </div>
          <Benefits dark />
        </div>
      </section>

      <section className="py-16 sm:py-24" id="contact">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="font-display text-6xl text-chilli sm:text-7xl" lang="ne">
              {nepali?.contact ?? 'नमस्ते'}
            </p>
            <h2 className="mt-3 text-[2rem] sm:text-[2.6rem]">{contact.title}</h2>
            <p className="lead mt-4">{contact.intro}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href={`tel:${digits(contact.phone)}`} className="flex flex-col rounded-[1.5rem] bg-leaf p-6 text-white no-underline hover:bg-leaf-deep hover:text-white">
              <span className="text-white/85">Call us</span>
              <span className="font-display text-2xl">{contact.phone}</span>
            </a>
            <Link to="/contact/" className="flex flex-col rounded-[1.5rem] border-2 border-ink p-6 text-ink no-underline hover:bg-ink hover:text-white">
              <span>Send a message</span>
              <span className="font-semibold break-all">{contact.email}</span>
            </Link>
            <Link to="/support/" className="flex flex-col rounded-[1.5rem] bg-mustard-soft p-6 text-ink no-underline hover:bg-mustard hover:text-ink">
              <span className="font-display text-xl">Help with a product</span>
              <span className="text-ink-soft">A damaged jar, a question</span>
            </Link>
            <div className="flex flex-col rounded-[1.5rem] bg-tint p-6">
              <span className="font-display text-xl">Visit us</span>
              <span className="text-ink-soft">{contact.addressLine.replace(/, Nepal$/, '')}</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * The product shelf in the hero: one product from each kind, turning every few seconds like
 * a shop's window display. Stops while the visitor points at it, focuses it, or prefers less motion.
 */
function Showcase({ items, stamp, ring, year }: { items: Product[]; stamp?: string[]; ring: string; year: number }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % items.length), 5000);
    return () => window.clearInterval(timer);
  }, [paused, items.length]);

  if (items.length === 0) return null;
  const current = items[index];

  return (
    <div
      className="relative mx-auto w-full max-w-[32rem] pb-10 lg:pb-0"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <figure className="rotate-[1.5deg] rounded-[2rem] bg-white p-3 shadow-[0_30px_60px_-30px_rgb(15_42_27/0.55)]">
        <div className="relative overflow-hidden rounded-[1.5rem] bg-tint">
          {items.map((p, i) => (
            <Link
              key={p.id}
              to={`/products/${p.slug}/`}
              className={`block transition-opacity duration-700 ${i === index ? 'relative opacity-100' : 'pointer-events-none absolute inset-0 opacity-0'}`}
              aria-hidden={i === index ? undefined : true}
              tabIndex={i === index ? undefined : -1}
            >
              <Picture
                file={p.image}
                alt={`${p.name} — Acharya Foods`}
                sizes="(min-width: 1024px) 500px, 100vw"
                eager={i === 0}
                className="aspect-square w-full object-cover"
              />
              <PriceSeal price={p.price} />
            </Link>
          ))}
        </div>
        <figcaption className="flex items-center justify-between gap-3 px-2 pt-3 pb-1">
          <span>
            {current.nameNp && (
              <span className="block font-display text-2xl leading-tight text-ink" lang="ne">
                {current.nameNp}
              </span>
            )}
            <span className="block font-semibold text-ink-soft">{current.name}</span>
          </span>
          {items.length > 1 && (
            <span className="flex shrink-0 gap-1.5" role="group" aria-label="Choose a product to show">
              {items.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  className="flex size-7 cursor-pointer items-center justify-center rounded-full"
                  aria-label={`Show ${p.name}`}
                  aria-pressed={i === index}
                  onClick={() => setIndex(i)}
                >
                  <span className={`block h-2.5 rounded-full transition-all ${i === index ? 'w-6 bg-chilli' : 'w-2.5 bg-ink/30'}`} />
                </button>
              ))}
            </span>
          )}
        </figcaption>
      </figure>
      {stamp && <Stamp lines={stamp} ring={ring} year={year} />}
    </div>
  );
}

/** A few true numbers, worked out from the content so they never go stale. */
function Facts() {
  const { site } = content;
  const years = new Date().getFullYear() - site.established;
  const facts = [
    { value: npDigits(years), en: `${years} years`, text: 'of family recipes' },
    { value: npDigits(products.length), en: `${products.length} products`, text: 'made in our kitchen' },
    { value: npDigits(categories.length), en: `${categories.length} kinds`, text: 'pickles, spices, flour and more' },
    { value: npDigits(0), en: 'Zero', text: 'artificial colours or preservatives' },
  ];
  return (
    <section className="bg-forest text-white" aria-label="Acharya Foods in numbers">
      <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-10 lg:grid-cols-4">
        {facts.map((f) => (
          <li key={f.text} className="flex items-center gap-4">
            <span className="font-display text-5xl leading-none text-mustard sm:text-6xl" lang="ne" aria-hidden="true">
              {f.value}
            </span>
            <span className="leading-snug">
              <strong className="block font-semibold text-white">{f.en}</strong>
              <span className="text-white/80">{f.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every kind of product as a big coloured tile with a photo: the first thing to choose. */
function CategoryTiles() {
  return (
    <ul className="mt-10 grid auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:auto-rows-[17rem] lg:grid-cols-4">
      {categories.map((c, i) => {
        const items = productsIn(c.slug);
        const look = categoryLook(c.slug);
        const shown = items.find((p) => p.image);
        const photo = shown?.image;
        const big = i === 0;
        return (
          <li key={c.slug} className={big ? 'sm:col-span-2 lg:row-span-2' : ''}>
            <Link
              to={`/products/category/${c.slug}/`}
              className={`group relative flex h-full overflow-hidden rounded-[2rem] no-underline ${look.bg} ${look.text}`}
            >
              <span className="relative z-10 flex flex-col justify-between p-6 sm:p-7">
                <span>
                  {categoryNp(c) && (
                    <span className={`block font-display leading-none ${big ? 'text-6xl sm:text-7xl' : 'text-4xl'}`} lang="ne">
                      {categoryNp(c)}
                    </span>
                  )}
                  <span className={`mt-2 block font-display ${big ? 'text-3xl' : 'text-2xl'}`}>{c.name}</span>
                </span>
                <span className={`font-semibold ${look.soft}`}>
                  {items.length} {items.length === 1 ? 'product' : 'products'}
                  <span className="sr-only"> in {c.name}</span>
                </span>
              </span>
              {photo && (
                <span
                  className={`absolute right-0 bottom-0 overflow-hidden rounded-tl-[2rem] ring-8 ring-white/20 ${
                    big ? 'w-[58%] sm:w-[52%] lg:w-[64%]' : 'w-[50%] lg:w-[60%]'
                  }`}
                >
                  <Picture
                    file={photo}
                    alt={`${shown?.name} — Acharya Foods`}
                    sizes="(min-width: 1024px) 360px, 50vw"
                    className="aspect-square w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** A favourite, shown large in its category's colour. */
function Spotlight({ product }: { product: Product }) {
  const look = categoryLook(product.category);
  return (
    <article className={`grid overflow-hidden rounded-[2rem] sm:grid-cols-[1.1fr_1fr] ${look.bg} ${look.text}`}>
      <div className="flex flex-col justify-center gap-3 p-7 sm:p-9">
        <p className={`font-semibold ${look.soft}`}>{product.badge ?? 'A family favourite'}</p>
        <h3 className="flex flex-col">
          {product.nameNp && (
            <span className="text-4xl leading-tight sm:text-5xl" lang="ne">
              {product.nameNp}
            </span>
          )}
          <span className="text-2xl">{product.name}</span>
        </h3>
        <p className={look.soft}>{product.description}</p>
        <Link
          to={`/products/${product.slug}/`}
          className="btn mt-2 self-start border-2 border-current bg-transparent text-current hover:bg-white hover:text-forest"
        >
          See this product
        </Link>
      </div>
      <div className="relative min-h-64">
        <Picture
          file={product.image}
          alt={`${product.name} — Acharya Foods`}
          sizes="(min-width: 1024px) 300px, 100vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <PriceSeal price={product.price} />
      </div>
    </article>
  );
}

function Stamp({ lines, ring, year }: { lines: string[]; ring: string; year: number }) {
  // Like a real rubber stamp: words on the top arc, the year on the bottom arc, both reading upright.
  return (
    <svg
      className="absolute -top-6 -left-3 size-28 -rotate-12 drop-shadow-[0_10px_16px_rgb(15_42_27/0.3)] sm:size-36 lg:-top-10 lg:-left-12"
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <defs>
        <path id="stamp-top" d="M27,100 A73,73 0 0,1 173,100" />
        <path id="stamp-bottom" d="M16,100 A84,84 0 0,0 184,100" />
      </defs>
      <circle cx="100" cy="100" r="97" fill="#B3261E" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.6" />
      <text fontFamily="Mukta, sans-serif" fontWeight="700" fontSize="15" letterSpacing="2.2" fill="#FFFFFF">
        <textPath href="#stamp-top" startOffset="50%" textAnchor="middle">
          {ring}
        </textPath>
      </text>
      <text fontFamily="Mukta, sans-serif" fontWeight="700" fontSize="15" letterSpacing="3" fill="#FFFFFF">
        <textPath href="#stamp-bottom" startOffset="50%" textAnchor="middle">
          {`SINCE ${year}`}
        </textPath>
      </text>
      <circle cx="21" cy="100" r="3" fill="#E9B124" />
      <circle cx="179" cy="100" r="3" fill="#E9B124" />
      <circle cx="100" cy="100" r="62" fill="none" stroke="#E9B124" strokeWidth="2" strokeDasharray="3 5" strokeLinecap="round" />
      {lines.map((line, i) => (
        <text
          key={line}
          x="100"
          y={lines.length === 1 ? 110 : 98 + i * 30}
          textAnchor="middle"
          fontFamily="'Rozha One', serif"
          fontSize={i === 0 ? 32 : 27}
          fill="#FFFFFF"
        >
          {line}
        </text>
      ))}
    </svg>
  );
}

export function Benefits({ dark = false }: { dark?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {content.dealership.benefits.map((b) => (
        <li
          key={b.title}
          className={`rounded-[1.5rem] border-t-4 border-mustard p-6 ${dark ? 'bg-white/[0.07]' : 'bg-mustard-soft'}`}
        >
          <strong className={`block font-display text-xl font-normal ${dark ? 'text-white' : 'text-ink'}`}>{b.title}</strong>
          <span className={dark ? 'text-white/80' : 'text-ink-soft'}>{b.text.charAt(0).toUpperCase() + b.text.slice(1)}.</span>
        </li>
      ))}
    </ul>
  );
}

export function ContactDetails() {
  const { contact } = content;
  return (
    <dl className="mt-8 divide-y divide-line border-y border-line">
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
