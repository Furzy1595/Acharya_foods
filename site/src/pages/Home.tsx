import { useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, npDigits, products, type Product } from '../content';
import { Heading } from '../components/Heading';
import { CheckIcon } from '../components/Icons';
import { Picture } from '../components/Picture';
import { PriceSeal, ProductGrid } from '../components/ProductCard';
import { hasCutout, ProductShot } from '../components/ProductShot';
import { boldOf, categoryNp, featured, productsIn, stageOf } from '../lib/categories';

export function Home() {
  const { hero, story } = content.home;
  const { dealership, contact, nepali, site } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);
  const star = featured(1)[0];

  return (
    <>
      <section className="relative overflow-hidden bg-night text-white">
        <div className="wrap grid items-center gap-6 pt-12 pb-10 sm:pt-16 lg:min-h-[40rem] lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:pt-10 lg:pb-12">
          <div className="relative z-10">
            {hero.eyebrowNp && (
              <p className="font-display text-xl font-semibold text-mustard sm:text-2xl" lang="ne">
                {hero.eyebrowNp}
              </p>
            )}
            <h1 className="mt-3">
              <span className="block text-[clamp(5.5rem,22vw,11rem)] leading-[0.85] text-mustard" lang="ne">
                {hero.bigNp}
              </span>
              {hero.restNp && (
                <span className="block text-[clamp(2.4rem,9vw,4.25rem)] leading-[1.05] text-white" lang="ne">
                  {hero.restNp}
                </span>
              )}
              <span className="mt-5 block max-w-[20ch] text-[1.8rem] leading-tight font-bold text-white/90 sm:text-[2.2rem]">
                {hero.title}
              </span>
            </h1>
            <p className="mt-4 max-w-[34rem] text-lg text-white/80 sm:text-xl">{hero.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products/" className="btn btn-mustard">
                See our products
              </Link>
              <Link to="/dealership/" className="btn btn-ghost-light">
                Become a dealer
              </Link>
            </div>
          </div>
          <Shelf />
        </div>
        <Facts />
        <div className="dhaka" aria-hidden="true" />
      </section>

      <section className="py-20 sm:py-28" aria-labelledby="kinds-title">
        <div className="wrap">
          <Heading id="kinds-title" np="के खोज्दै हुनुहुन्छ?">
            Find your jar
          </Heading>
          <CategoryTiles />
        </div>
      </section>

      {star && <Spotlight product={star} />}

      <section className="py-20 sm:py-28" id="products">
        <div className="wrap">
          <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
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

      <section className="bg-tint py-20 sm:py-28" id="story">
        <div className="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative">
            <Picture
              file={hero.image}
              alt={hero.imageAlt}
              sizes="(min-width: 1024px) 580px, 100vw"
              className="aspect-[4/3] w-full rounded-[2.5rem] object-cover"
            />
            <p className="absolute -bottom-7 left-7 rounded-[1.5rem] bg-mustard px-6 py-3 font-display text-5xl leading-none font-extrabold text-night" lang="ne">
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
          <div className="wrap mt-16">
            <ol className="grid gap-4 md:grid-cols-3">
              {story.steps.map((step, i) => (
                <li key={step.text} className="flex gap-4 rounded-[2rem] bg-white p-7">
                  <span
                    className="flex size-12 shrink-0 items-center justify-center rounded-full bg-chilli font-display text-2xl font-bold text-white"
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
          </div>
        )}
      </section>

      <section className="relative overflow-hidden bg-mustard py-20 sm:py-28" id="dealership">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <h2 className="flex flex-col gap-1">
              {nepali?.dealership && (
                <span className="text-2xl font-bold text-chilli-deep sm:text-[1.75rem]" lang="ne">
                  {nepali.dealership}
                </span>
              )}
              <span className="text-[2.5rem] text-night sm:text-6xl">{dealership.title}</span>
            </h2>
            <p className="mt-5 max-w-[34rem] text-lg text-night/85">{dealership.intro.replace(/ Here.s what you get:?$/, '')}</p>
            <Link to="/dealership/" className="btn btn-ink mt-8">
              Apply for dealership
            </Link>
            <p className="mt-3 font-semibold text-night/80">We get back to you within 48 hours.</p>
          </div>
          <Benefits onColour />
        </div>
      </section>

      <section className="py-20 sm:py-28" id="contact">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="font-display text-6xl font-extrabold text-chilli sm:text-7xl" lang="ne">
              {nepali?.contact ?? 'नमस्ते'}
            </p>
            <h2 className="mt-2 text-[2.25rem] sm:text-5xl">{contact.title}</h2>
            <p className="lead mt-4">{contact.intro}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href={`tel:${digits(contact.phone)}`} className="flex flex-col rounded-[2rem] bg-night p-7 text-white no-underline hover:bg-night-2 hover:text-white">
              <span className="text-white/80">Call us</span>
              <span className="font-display text-2xl font-bold">{contact.phone}</span>
            </a>
            <Link to="/contact/" className="flex flex-col rounded-[2rem] bg-leaf p-7 text-white no-underline hover:bg-leaf-deep hover:text-white">
              <span className="text-white/85">Send a message</span>
              <span className="font-semibold break-all">{contact.email}</span>
            </Link>
            <Link to="/support/" className="flex flex-col rounded-[2rem] bg-mustard-soft p-7 text-ink no-underline hover:bg-mustard hover:text-ink">
              <span className="font-display text-xl font-bold">Help with a product</span>
              <span className="text-ink-soft">A damaged jar, a question</span>
            </Link>
            <div className="flex flex-col rounded-[2rem] bg-tint p-7">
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
 * The shelf in the hero: the products themselves, cut out and grouped under a warm light,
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
    <div className="relative mx-auto aspect-square w-full max-w-[36rem]" aria-label="Some of our products" role="img">
      <div className="glow absolute inset-[-12%]" aria-hidden="true" />
      <div className="absolute inset-x-[6%] bottom-[6%] h-[10%] rounded-[50%] bg-black/35 blur-2xl" aria-hidden="true" />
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
    <div className="border-t border-white/10">
      <ul className="wrap grid grid-cols-2 gap-x-6 gap-y-8 py-9 lg:grid-cols-4" aria-label="Acharya Foods in numbers">
        {facts.map((f) => (
          <li key={f.text} className="flex items-center gap-4">
            <span className="font-display text-5xl leading-none font-extrabold text-mustard sm:text-6xl" lang="ne" aria-hidden="true">
              {f.value}
            </span>
            <span className="leading-snug">
              <strong className="block font-display text-lg font-bold text-white">{f.en}</strong>
              <span className="text-white/75">{f.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Every kind of product as a soft coloured stage with its products standing on it. */
function CategoryTiles() {
  return (
    <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
      {categories.map((c, i) => {
        const items = productsIn(c.slug);
        const shown = items.filter(hasCutout).slice(0, 3);
        const fallback = shown.length === 0 ? items.find((p) => p.image) : undefined;
        const big = i < 2;
        return (
          <li key={c.slug} className={big ? 'lg:col-span-3' : 'lg:col-span-2'}>
            <Link
              to={`/products/category/${c.slug}/`}
              className={`group relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-[2.5rem] p-7 text-ink no-underline hover:text-ink sm:p-8 ${stageOf(c.slug)} ${big ? 'lg:min-h-[24rem]' : ''}`}
            >
              <span className="relative z-10">
                {categoryNp(c) && (
                  <span className={`block font-display leading-none font-extrabold text-chilli ${big ? 'text-6xl' : 'text-5xl'}`} lang="ne">
                    {categoryNp(c)}
                  </span>
                )}
                <span className="mt-1 block font-display text-2xl font-bold">{c.name}</span>
                <span className="mt-1 block font-semibold text-ink-soft">
                  {items.length} {items.length === 1 ? 'product' : 'products'}
                  <span className="sr-only"> in {c.name}</span>
                </span>
              </span>
              <span className="pointer-events-none absolute inset-x-6 bottom-5 flex h-[55%] items-end justify-end gap-1 transition-transform duration-500 group-hover:-translate-y-2">
                {shown.map((p) => (
                  <ProductShot key={p.id} product={p} sizes="220px" decorative className="h-full max-w-[60%] object-bottom" />
                ))}
                {fallback && (
                  <ProductShot product={fallback} sizes="220px" decorative photoClassName="h-full w-auto rounded-3xl object-cover" />
                )}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** The best-seller, large, on its category's colour. */
function Spotlight({ product }: { product: Product }) {
  const look = boldOf(product.category);
  return (
    <section className={`overflow-hidden ${look.bg} ${look.text}`} aria-labelledby="spotlight-title">
      <div className="wrap grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-2 lg:order-1">
          <div className="glow absolute inset-[-10%] opacity-60" aria-hidden="true" />
          <ProductShot
            product={product}
            sizes="(min-width: 1024px) 560px, 100vw"
            className="relative mx-auto h-auto w-full max-w-[34rem]"
            photoClassName="relative w-full rounded-[2rem]"
          />
          <PriceSeal price={product.price} large inverse={look.bg === 'bg-chilli'} />
        </div>
        <div className="order-1 lg:order-2">
          <p className={`font-display text-xl font-bold ${look.soft}`}>{product.badge ?? 'A family favourite'}</p>
          <h2 id="spotlight-title" className="mt-2 flex flex-col">
            {product.nameNp && (
              <span className="text-[clamp(3.5rem,12vw,6.5rem)] leading-[0.95]" lang="ne">
                {product.nameNp}
              </span>
            )}
            <span className="text-[2rem] sm:text-[2.5rem]">{product.name}</span>
          </h2>
          <p className={`mt-5 max-w-[32rem] text-lg sm:text-xl ${look.soft}`}>{product.description}</p>
          {product.ingredients && product.ingredients.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {product.ingredients.map((x) => (
                <li key={x.text} className="rounded-full bg-white/15 px-4 py-1.5">
                  <span lang="ne" className="font-display font-bold">
                    {x.np}
                  </span>{' '}
                  {x.text}
                </li>
              ))}
            </ul>
          )}
          <Link to={`/products/${product.slug}/`} className="btn mt-8 bg-white text-night hover:bg-mustard hover:text-night">
            See this product
          </Link>
        </div>
      </div>
    </section>
  );
}

/** What a dealer gets. On a coloured band the cards are white; on a white page they are tinted. */
export function Benefits({ onColour = false }: { onColour?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {content.dealership.benefits.map((b) => (
        <li key={b.title} className={`rounded-[2rem] p-7 ${onColour ? 'bg-white' : 'bg-tint'}`}>
          <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-chilli text-white" aria-hidden="true">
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
