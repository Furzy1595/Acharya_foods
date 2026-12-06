import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, npDigits, products, type Product } from '../content';
import { Heading } from '../components/Heading';
import { CheckIcon } from '../components/Icons';
import { Picture } from '../components/Picture';
import { PriceSeal, ProductGrid } from '../components/ProductCard';
import { hasCutout, ProductShot } from '../components/ProductShot';
import { categoryNp, featured, productsIn, stageOf } from '../lib/categories';

export function Home() {
  const { hero, story } = content.home;
  const { dealership, contact, nepali, site } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);
  const star = featured(1)[0];

  return (
    <>
      {/* Hero: the promise on the left, the products on a leaf-green sun on the right. */}
      <section className="relative overflow-hidden bg-gradient-to-b from-mist to-white">
        <div className="wrap grid items-center gap-10 pt-10 pb-16 sm:pt-14 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:py-12">
          <div className="relative z-10">
            {hero.eyebrowNp && (
              <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-1.5 font-display text-sm font-medium text-ink shadow-sm sm:text-base" lang="ne">
                <span className="size-2 rounded-full bg-leaf" aria-hidden="true" />
                {hero.eyebrowNp}
              </p>
            )}
            <h1 className="mt-6">
              <span className="block text-[clamp(5rem,20vw,10rem)] leading-[1] font-extrabold tracking-[-0.03em] text-brand" lang="ne">
                {hero.bigNp}
              </span>
              {hero.restNp && (
                <span className="block text-[clamp(2.1rem,7.5vw,3.6rem)] leading-[1.15] font-bold text-ink" lang="ne">
                  {hero.restNp}
                </span>
              )}
              <span className="mt-5 block max-w-[22ch] text-[1.6rem] leading-tight font-semibold text-ink sm:text-[2rem]">{hero.title}</span>
            </h1>
            <p className="mt-4 max-w-[34rem] text-lg text-ink-soft sm:text-xl">{hero.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products/" className="btn btn-primary">
                See our products
              </Link>
              <Link to="/dealership/" className="btn btn-outline">
                Become a dealer
              </Link>
            </div>
          </div>
          <Shelf />
        </div>
      </section>

      <Marquee />
      <Facts />

      <section className="overflow-hidden py-20 sm:py-28" aria-labelledby="kinds-title">
        <CategoryRail />
      </section>

      {star && <Spotlight product={star} />}

      <section className="py-20 sm:py-28" id="products">
        <div className="wrap">
          <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="reveal">
              <Heading np={nepali?.products}>Our products</Heading>
            </div>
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

      {/* Our story: the photo stays in view while the story scrolls past it. */}
      <section className="bg-mist py-20 sm:py-28" id="story">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative">
              <Picture
                file={hero.image}
                alt={hero.imageAlt}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="aspect-[4/5] w-full rounded-[2.5rem] object-cover sm:aspect-[4/3] lg:aspect-[4/5]"
              />
              <p className="absolute -bottom-6 left-6 rounded-3xl bg-brand px-6 py-3 font-display text-5xl leading-none font-extrabold text-white shadow-xl" lang="ne">
                {npDigits(site.established)}
                <span className="mt-1 block font-sans text-sm font-semibold tracking-wide">Since {site.established}</span>
              </p>
            </div>
          </div>
          <div className="pt-4 lg:pt-10">
            <div className="reveal">
              <Heading np={nepali?.story}>{story.title}</Heading>
            </div>
            <p className="reveal mt-6 text-xl leading-relaxed font-medium text-ink">{story.lead}</p>
            <div className="mt-4 max-w-[38rem] space-y-4 text-lg text-ink-soft">
              {story.paragraphs.map((p) => (
                <p key={p} className="reveal">
                  {p}
                </p>
              ))}
            </div>
            {story.steps.length > 0 && (
              <ol className="mt-12 space-y-4">
                {story.steps.map((step, i) => (
                  <li key={step.text} className="reveal flex items-center gap-5 rounded-[2rem] bg-white p-6 shadow-[0_20px_40px_-28px_rgb(13_17_12/0.35)]">
                    <span
                      className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-leaf font-display text-2xl font-bold text-white"
                      lang="ne"
                      aria-hidden="true"
                    >
                      {npDigits(i + 1)}
                    </span>
                    <span>
                      <span className="block font-display text-2xl font-bold text-ink" lang="ne">
                        {step.np}
                      </span>
                      <span className="block text-ink-soft">{step.text}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      {/* Dealers: a full green band, the logo's colour at its boldest. */}
      <section className="relative overflow-hidden bg-brand py-20 text-white sm:py-28" id="dealership">
        <div className="pointer-events-none absolute -right-48 -bottom-48 size-[30rem] rounded-full bg-leaf/35 blur-3xl" aria-hidden="true" />
        <div className="wrap relative grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="reveal">
            <h2 className="flex flex-col gap-1">
              {nepali?.dealership && (
                <span className="text-2xl font-semibold text-sun sm:text-[1.75rem]" lang="ne">
                  {nepali.dealership}
                </span>
              )}
              <span className="text-[2.5rem] text-white sm:text-6xl">{dealership.title}</span>
            </h2>
            <p className="mt-5 max-w-[34rem] text-lg text-white">{dealership.intro.replace(/ Here.s what you get:?$/, '')}</p>
            <Link to="/dealership/" className="btn btn-sun mt-8">
              Apply for dealership
            </Link>
            <p className="mt-3 font-semibold text-white">We get back to you within 48 hours.</p>
          </div>
          <Benefits onColour />
        </div>
      </section>

      <section className="py-20 sm:py-28" id="contact">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="reveal">
            <p className="font-display text-6xl font-extrabold text-brand sm:text-7xl" lang="ne">
              {nepali?.contact ?? 'नमस्ते'}
            </p>
            <h2 className="mt-2 text-[2.25rem] sm:text-5xl">{contact.title}</h2>
            <p className="lead mt-4">{contact.intro}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href={`tel:${digits(contact.phone)}`} className="reveal flex flex-col rounded-[2rem] bg-coal p-7 text-white no-underline transition-transform hover:-translate-y-1 hover:text-white">
              <span className="text-white/75">Call us</span>
              <span className="font-display text-2xl font-semibold">{contact.phone}</span>
            </a>
            <Link to="/contact/" className="reveal flex flex-col rounded-[2rem] bg-brand p-7 text-white no-underline transition-transform hover:-translate-y-1 hover:text-white">
              <span className="text-white">Send a message</span>
              <span className="text-[0.95rem] font-semibold break-all lg:text-[0.9rem]">{contact.email}</span>
            </Link>
            <Link to="/support/" className="reveal flex flex-col rounded-[2rem] bg-sun-soft p-7 text-ink no-underline transition-transform hover:-translate-y-1 hover:text-ink">
              <span className="font-display text-xl font-bold">Help with a product</span>
              <span className="text-ink-soft">A damaged jar, a question</span>
            </Link>
            <div className="reveal flex flex-col rounded-[2rem] bg-mist p-7">
              <span className="font-display text-xl font-bold">Visit us</span>
              <span className="text-ink-soft">{contact.addressLine.replace(/, Nepal$/, '')}</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/**
 * The shelf in the hero: the products themselves, cut out, standing in front of a leaf-green sun,
 * jars in front and packets behind. They rise into place once, when the page opens.
 */
function Shelf() {
  const cut = products.filter(hasCutout);
  const jars = cut.filter((p) => p.category === 'pickles');
  const packs = cut.filter((p) => p.category !== 'pickles');
  const centre = jars.find((p) => p.badge) ?? jars[0];
  const sideJars = jars.filter((p) => p !== centre).slice(0, 2);
  const back = [packs[0], packs.find((p) => p.category !== packs[0]?.category), packs[2]].filter(Boolean) as Product[];
  if (!centre && back.length === 0) return null;

  const backPos = ['left-[4%] h-[44%]', 'left-1/2 -translate-x-1/2 h-[48%] bottom-[34%]!', 'right-[4%] h-[44%]'];
  const frontPos = ['left-[-6%] w-[56%] bottom-[6%]', 'right-[-6%] w-[56%] bottom-[6%]'];

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[38rem]" aria-label="Some of our products" role="img">
      <div className="absolute inset-[-3%] rounded-full bg-tint" aria-hidden="true" />
      <div className="absolute inset-[8%] rounded-full bg-leaf" aria-hidden="true" />
      <svg className="absolute inset-[8%] h-[84%] w-[84%] text-white/15" viewBox="0 0 100 100" aria-hidden="true">
        <path d="M24 70 C30 40 55 24 82 22 C76 50 56 70 24 70Z M30 66 C44 52 58 40 74 30" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <div className="absolute inset-x-[10%] bottom-[5%] h-[8%] rounded-[50%] bg-coal/30 blur-2xl" aria-hidden="true" />
      {back.map((p, i) => (
        <div key={p.id} className={`rise absolute bottom-[26%] ${backPos[i]}`} style={{ animationDelay: `${150 + i * 120}ms` }} aria-hidden="true">
          <ProductShot product={p} sizes="200px" eager className="h-full w-auto" photoClassName="h-full w-auto rounded-2xl" />
        </div>
      ))}
      {sideJars.map((p, i) => (
        <div key={p.id} className={`rise absolute ${frontPos[i]}`} style={{ animationDelay: `${500 + i * 120}ms` }} aria-hidden="true">
          <ProductShot product={p} sizes="280px" eager className="h-auto w-full" photoClassName="h-auto w-full rounded-2xl" />
        </div>
      ))}
      {centre && (
        <div className="rise absolute bottom-[1%] left-1/2 w-[76%] -translate-x-1/2" style={{ animationDelay: '750ms' }} aria-hidden="true">
          <ProductShot product={centre} sizes="(min-width: 1024px) 380px, 66vw" eager className="h-auto w-full" photoClassName="h-auto w-full rounded-2xl" />
        </div>
      )}
    </div>
  );
}

/** A band of words that keeps sliding past: what we make, in both languages. */
function Marquee() {
  const words = categories.flatMap((c) => [categoryNp(c), c.name]).filter(Boolean) as string[];
  const line = (
    <span className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={i} className="flex items-center">
          <span className={`px-6 font-display text-3xl font-bold sm:text-5xl ${i % 2 === 0 ? 'text-leaf' : 'text-white'}`}>{w}</span>
          <svg className="size-6 shrink-0 text-sun sm:size-8" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2 C13 8 16 11 22 12 C16 13 13 16 12 22 C11 16 8 13 2 12 C8 11 11 8 12 2Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className="overflow-hidden bg-coal py-6 sm:py-8" aria-hidden="true">
      <div className="marquee flex w-max">
        {line}
        {line}
      </div>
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
    <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:py-16 lg:grid-cols-4" aria-label="Acharya Foods in numbers">
      {facts.map((f) => (
        <li key={f.text} className="reveal border-l-2 border-leaf pl-5">
          <span className="block font-display text-5xl leading-none font-extrabold text-brand sm:text-6xl" lang="ne" aria-hidden="true">
            {f.value}
          </span>
          <strong className="mt-3 block font-display text-lg font-semibold text-ink">{f.en}</strong>
          <span className="text-ink-soft">{f.text}</span>
        </li>
      ))}
    </ul>
  );
}

/** Every kind of product on a shelf you scroll sideways. */
function CategoryRail() {
  const rail = useRef<HTMLUListElement>(null);
  const move = (dir: number) => {
    const el = rail.current;
    if (el) el.scrollBy({ left: dir * Math.min(el.clientWidth * 0.8, 420), behavior: 'smooth' });
  };
  return (
    <>
      <div className="wrap flex items-end justify-between gap-6">
        <div className="reveal">
          <Heading id="kinds-title" np="के खोज्दै हुनुहुन्छ?">
            Find your jar
          </Heading>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button type="button" className="flex size-12 items-center justify-center rounded-full border-2 border-line bg-white text-ink transition-colors hover:border-ink" onClick={() => move(-1)} aria-label="Scroll left">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="flex size-12 items-center justify-center rounded-full bg-coal text-white transition-colors hover:bg-brand" onClick={() => move(1)} aria-label="Scroll right">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>
      <ul
        ref={rail}
        className="rail mt-10 flex gap-5 overflow-x-auto px-5 pb-4 sm:px-8 xl:px-[max(2rem,calc((100vw-80rem)/2+2rem))]"
        style={{ scrollPaddingInline: 'max(1.25rem, calc((100vw - 80rem) / 2 + 2rem))' }}
      >
        {categories.map((c) => {
          const items = productsIn(c.slug);
          const shown = items.filter(hasCutout).slice(0, 2);
          const fallback = shown.length === 0 ? items.find((p) => p.image) : undefined;
          return (
            <li key={c.slug} className="w-[78vw] max-w-[22rem] shrink-0 sm:w-[22rem]">
              <Link
                to={`/products/category/${c.slug}/`}
                className={`group relative flex h-[28rem] flex-col overflow-hidden rounded-[2.5rem] p-7 text-ink no-underline transition-transform duration-300 hover:-translate-y-1.5 hover:text-ink ${stageOf(c.slug)}`}
              >
                <span className="relative z-10">
                  {categoryNp(c) && (
                    <span className="block font-display text-6xl leading-none font-extrabold text-brand" lang="ne">
                      {categoryNp(c)}
                    </span>
                  )}
                  <span className="mt-3 block font-display text-2xl font-bold">{c.name}</span>
                  <span className="mt-1 block font-medium text-ink-soft">
                    {items.length} {items.length === 1 ? 'product' : 'products'}
                    <span className="sr-only"> in {c.name}</span>
                  </span>
                </span>
                <span className="pointer-events-none absolute inset-x-5 bottom-5 flex h-[52%] items-end justify-center gap-1 transition-transform duration-500 group-hover:scale-[1.04]">
                  {shown.map((p) => (
                    <ProductShot key={p.id} product={p} sizes="220px" decorative className="h-full max-w-[62%] object-bottom" />
                  ))}
                  {fallback && <ProductShot product={fallback} sizes="220px" decorative photoClassName="h-full w-auto rounded-3xl object-cover" />}
                </span>
                <span className="absolute top-7 right-7 flex size-11 items-center justify-center rounded-full bg-white text-ink transition-colors group-hover:bg-coal group-hover:text-white" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/** The best-seller, large, on black, so the jar glows. */
function Spotlight({ product }: { product: Product }) {
  return (
    <section className="overflow-hidden bg-coal text-white" aria-labelledby="spotlight-title">
      <div className="wrap grid items-center gap-8 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-2 lg:order-1">
          <div className="glow absolute inset-[-10%]" aria-hidden="true" />
          <div className="reveal-pic relative">
            <ProductShot
              product={product}
              sizes="(min-width: 1024px) 560px, 100vw"
              className="relative mx-auto h-auto w-full max-w-[34rem]"
              photoClassName="relative w-full rounded-[2rem]"
            />
          </div>
          <PriceSeal price={product.price} large />
        </div>
        <div className="reveal order-1 lg:order-2">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 font-display text-sm font-semibold text-sun">
            <span className="size-2 rounded-full bg-sun" aria-hidden="true" />
            {product.badge ?? 'A family favourite'}
          </p>
          <h2 id="spotlight-title" className="mt-6 flex flex-col">
            {product.nameNp && (
              <span className="text-[clamp(3.25rem,11vw,6rem)] leading-[1.1] font-extrabold text-leaf" lang="ne">
                {product.nameNp}
              </span>
            )}
            <span className="text-[2rem] text-white sm:text-[2.5rem]">{product.name}</span>
          </h2>
          <p className="mt-5 max-w-[32rem] text-lg text-white/80 sm:text-xl">{product.description}</p>
          {product.ingredients && product.ingredients.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {product.ingredients.map((x) => (
                <li key={x.text} className="rounded-full border border-white/15 px-4 py-1.5 text-white/90">
                  <span lang="ne" className="font-display font-semibold text-white">
                    {x.np}
                  </span>{' '}
                  {x.text}
                </li>
              ))}
            </ul>
          )}
          <Link to={`/products/${product.slug}/`} className="btn btn-sun mt-8">
            See this product
          </Link>
        </div>
      </div>
    </section>
  );
}

/** What a dealer gets. On a coloured band the cards are white; on a white page they have a border. */
export function Benefits({ onColour = false }: { onColour?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {content.dealership.benefits.map((b) => (
        <li key={b.title} className={`reveal rounded-[2rem] p-7 ${onColour ? 'bg-white text-ink' : 'border border-line bg-white'}`}>
          <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-leaf text-white" aria-hidden="true">
            <CheckIcon />
          </span>
          <strong className="block font-display text-xl font-bold text-ink">{b.title}</strong>
          <span className="text-ink-soft">{b.text.charAt(0).toUpperCase() + b.text.slice(1)}.</span>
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
