import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, npDigits, products } from '../content';
import { Heading } from '../components/Heading';
import { CheckIcon } from '../components/Icons';
import { Picture } from '../components/Picture';
import { ProductGrid } from '../components/ProductCard';
import { hasCutout, ProductShot } from '../components/ProductShot';
import { categoryNp, productsIn } from '../lib/categories';
import { googleMapEmbedUrl, googleMapsUrl, googleReviewUrl, hasGoogleReviews } from '../lib/reviews';

export function Home() {
  const { hero, story } = content.home;
  const { dealership, contact, nepali, site } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);

  return (
    <>
      <TrustBar />

      {/* Hero: a big, quiet promise in black and green, the jars beside it. */}
      <section className="relative overflow-hidden bg-white">
        <div className="wrap grid items-center gap-8 pt-10 pb-14 sm:pt-16 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-14">
          <div className="relative z-10">
            {hero.eyebrowNp && (
              <p className="font-display text-base font-medium text-ink-soft sm:text-lg" lang="ne">
                {hero.eyebrowNp}
              </p>
            )}
            <h1 className="mt-5 text-[clamp(2.9rem,9.5vw,6.25rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
              <span className="sr-only">{hero.title}</span>
              <span aria-hidden="true">
                <RotatingWord />
                <span className="block text-ink">{tailOf(hero.title)}</span>
              </span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg text-ink-soft sm:text-xl">{hero.body}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products/" className="btn btn-primary">
                See our products
              </Link>
              <Link to="/dealership/" className="btn btn-outline">
                Become a dealer
              </Link>
            </div>
          </div>
          <div>
            <Shelf />
            {hero.photoCaptionNp && (
              <p className="mt-3 text-center font-display text-base text-ink-soft sm:text-lg">
                <span className="font-semibold text-ink" lang="ne">
                  {hero.photoCaptionNp}
                </span>
                <span className="mx-2 text-leaf" aria-hidden="true">
                  ·
                </span>
                From our kitchen in {site.place.replace(/, Nepal$/, '')} to your table
              </p>
            )}
          </div>
        </div>
      </section>

      <OrderStrip />

      {/* The shop: every product, straight away, with a filter. */}
      <section className="py-16 sm:py-24" id="products">
        <div className="wrap">
          <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="reveal">
              <p className="kicker mb-3">Shop the range</p>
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

      <KindCircles />
      <Handmade />

      {/* Our story, as a promise: the photo stays while the promise scrolls past. */}
      <section className="border-t border-line py-16 sm:py-24" id="story">
        <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative">
              <Picture
                file={hero.image}
                alt={hero.imageAlt}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="aspect-[4/3] w-full rounded-3xl object-cover lg:aspect-[4/5]"
              />
              <p className="absolute top-5 left-5 rounded-xl bg-coal px-5 py-3 font-display text-white shadow-xl">
                <span className="block text-4xl leading-none font-bold" lang="ne">
                  {npDigits(site.established)}
                </span>
                <span className="mt-1 block text-xs font-semibold tracking-[0.18em] uppercase">Since {site.established}</span>
              </p>
            </div>
          </div>
          <div>
            <div className="reveal">
              <p className="kicker mb-3">The Acharya promise</p>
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
              <ol className="mt-10 divide-y divide-line border-y border-line">
                {story.steps.map((step, i) => (
                  <li key={step.text} className="reveal flex items-center gap-5 py-6">
                    <span
                      className="flex size-14 shrink-0 items-center justify-center rounded-full border-[1.5px] border-ink font-display text-xl font-bold text-ink"
                      lang="ne"
                      aria-hidden="true"
                    >
                      {npDigits(i + 1)}
                    </span>
                    <span className="flex-1">
                      <span className="block font-display text-xl font-bold text-ink sm:text-2xl" lang="ne">
                        {step.np}
                      </span>
                      <span className="block text-ink-soft">{step.text}</span>
                    </span>
                    <span className="hidden rounded-md bg-coal px-2.5 py-1 font-display text-xs font-semibold tracking-[0.14em] text-white uppercase sm:block" aria-hidden="true">
                      Step {i + 1}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </section>

      {/* Dealers: the logo's green at its boldest. */}
      <section className="bg-brand py-16 text-white sm:py-24" id="dealership">
        <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="reveal">
            <p className="font-display text-xs font-semibold tracking-[0.22em] text-white uppercase sm:text-[0.8rem]">For shops and stockists</p>
            <h2 className="mt-3 flex flex-col gap-1">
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

      {hasGoogleReviews() && <Reviews />}

      <section className="py-16 sm:py-24" id="contact">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="reveal">
            <p className="font-display text-6xl font-bold text-brand sm:text-7xl" lang="ne">
              {nepali?.contact ?? 'नमस्ते'}
            </p>
            <h2 className="mt-2 text-[2.25rem] sm:text-5xl">{contact.title}</h2>
            <p className="lead mt-4">{contact.intro}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <a href={`tel:${digits(contact.phone)}`} className="reveal flex flex-col rounded-2xl bg-coal p-7 text-white no-underline transition-transform hover:-translate-y-1 hover:text-white">
              <span className="text-white/75">Call us</span>
              <span className="font-display text-2xl font-semibold">{contact.phone}</span>
            </a>
            <Link to="/contact/" className="reveal flex flex-col rounded-2xl bg-brand p-7 text-white no-underline transition-transform hover:-translate-y-1 hover:text-white">
              <span className="text-white">Send a message</span>
              <span className="text-[0.95rem] font-semibold break-all lg:text-[0.9rem]">{contact.email}</span>
            </Link>
            <Link to="/support/" className="reveal flex flex-col rounded-2xl border border-line bg-white p-7 text-ink no-underline transition-transform hover:-translate-y-1 hover:text-ink">
              <span className="font-display text-xl font-bold">Help with a product</span>
              <span className="text-ink-soft">A damaged jar, a question</span>
            </Link>
            <div className="reveal flex flex-col rounded-2xl bg-mist p-7">
              <span className="font-display text-xl font-bold">Visit us</span>
              <span className="text-ink-soft">{contact.addressLine.replace(/, Nepal$/, '')}</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

/** Google reviews: ask for one, and show where the business is on Google Maps (with its rating). */
function Reviews() {
  const { site } = content;
  return (
    <section className="border-y border-line bg-mist py-16 sm:py-24" id="reviews" aria-labelledby="reviews-title">
      <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16">
        <div className="reveal">
          <p className="kicker mb-3">Reviews</p>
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
        <div className="reveal-pic overflow-hidden rounded-3xl border border-line bg-white shadow-[0_20px_40px_-28px_rgb(13_17_12/0.35)]">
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

/** "Pickles, spices & flours — made the old way." gives "made the old way." */
function tailOf(title: string) {
  const parts = title.split(/\s+[—–-]\s+/);
  const tail = parts.length > 1 ? parts[parts.length - 1] : title;
  return tail.charAt(0).toUpperCase() + tail.slice(1);
}

/** The first line of the hero: the kinds of food we make, one after another, in the logo's green. */
function RotatingWord() {
  const words = categories.map((c) => c.name);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (words.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setI((n) => (n + 1) % words.length), 2400);
    return () => window.clearInterval(timer);
  }, [words.length]);
  return (
    <span className="block overflow-hidden pb-[0.08em]">
      <span key={i} className="word-in block text-leaf">
        {words[i]}.
      </span>
    </span>
  );
}

/** A slim black band of short promises, sliding past like a shop's ticker. */
function TrustBar() {
  const { site } = content;
  const points = [
    `Made in ${site.place.replace(/, Nepal$/, '')}`,
    `Since ${site.established}`,
    'No artificial colours',
    'No preservatives',
    'Small batches',
    'Spices ground by hand',
  ];
  const line = (
    <span className="flex shrink-0 items-center">
      {points.map((w) => (
        <span key={w} className="flex items-center">
          <span className="px-5 font-display text-xs font-semibold tracking-[0.2em] text-white uppercase sm:text-[0.8rem]">{w}</span>
          <svg className="size-3.5 shrink-0 text-leaf" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </span>
  );
  return (
    <div className="overflow-hidden bg-coal py-3" aria-hidden="true">
      <div className="marquee flex w-max">
        {line}
        {line}
      </div>
    </div>
  );
}

/** How to buy, in one line: under the hero, like a delivery note in a shop. */
function OrderStrip() {
  const { contact } = content;
  const items = [
    { title: 'Order online', text: 'Cash on delivery', to: '/products/' },
    { title: 'Or order by phone', text: contact.phone, href: `tel:${digits(contact.phone)}` },
    { title: 'For shops and dealers', text: 'Wholesale prices', to: '/dealership/' },
  ];
  return (
    <div className="border-y border-line bg-mist">
      <ul className="wrap grid divide-line py-2 sm:grid-cols-3 sm:divide-x">
        {items.map((it) => {
          const body = (
            <>
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-leaf text-white" aria-hidden="true">
                <CheckIcon />
              </span>
              <span>
                <span className="block font-display text-sm font-semibold tracking-[0.12em] text-ink uppercase">{it.title}</span>
                <span className="block text-ink-soft">{it.text}</span>
              </span>
            </>
          );
          const cls = 'flex items-center gap-3 px-1 py-3 text-ink no-underline sm:justify-center sm:px-4 hover:text-ink';
          return (
            <li key={it.title}>
              {it.href ? (
                <a href={it.href} className={cls}>
                  {body}
                </a>
              ) : it.to ? (
                <Link to={it.to} className={cls}>
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * The jars in the hero, cut out, standing on white in front of one thin green ring,
 * the best-seller in the middle. They rise into place once, when the page opens.
 */
function Shelf() {
  const jars = products.filter((p) => p.category === 'pickles' && hasCutout(p));
  const centre = jars.find((p) => p.badge) ?? jars[0];
  const sides = jars.filter((p) => p !== centre).slice(0, 2);
  if (!centre) return null;
  const sidePos = ['left-[-4%] w-[54%]', 'right-[-4%] w-[54%]'];
  return (
    <div className="relative mx-auto aspect-[1.05] w-full max-w-[38rem]" aria-label="Our pickles" role="img">
      <div className="absolute top-0 left-1/2 aspect-square w-[84%] -translate-x-1/2 rounded-full border-[1.5px] border-leaf" aria-hidden="true" />
      <div className="absolute top-[6%] left-1/2 aspect-square w-[72%] -translate-x-1/2 rounded-full bg-tint" aria-hidden="true" />
      <div className="absolute inset-x-[10%] bottom-[2%] h-[7%] rounded-[50%] bg-coal/25 blur-2xl" aria-hidden="true" />
      {sides.map((p, i) => (
        <div key={p.id} className={`rise absolute bottom-[16%] ${sidePos[i]}`} style={{ animationDelay: `${200 + i * 140}ms` }} aria-hidden="true">
          <ProductShot product={p} sizes="260px" eager className="h-auto w-full" photoClassName="h-auto w-full rounded-2xl" />
        </div>
      ))}
      <div className="rise absolute bottom-[1%] left-1/2 w-[74%] -translate-x-1/2" style={{ animationDelay: '520ms' }} aria-hidden="true">
        <ProductShot product={centre} sizes="(min-width: 1024px) 340px, 60vw" eager className="h-auto w-full" photoClassName="h-auto w-full rounded-2xl" />
      </div>
    </div>
  );
}

/** Each kind of product as a round picture, like the aisles of a shop. */
function KindCircles() {
  return (
    <section className="bg-mist py-16 sm:py-20" aria-labelledby="kinds-title">
      <div className="wrap">
        <div className="reveal text-center">
          <p className="kicker mb-3">Shop by kind</p>
          <h2 id="kinds-title" className="text-[2.25rem] sm:text-5xl">
            What are you looking for?
          </h2>
        </div>
        <ul className="rail mt-10 -mx-5 flex gap-6 overflow-x-auto px-5 pb-2 sm:mx-0 sm:justify-center sm:gap-10 sm:px-0">
          {categories.map((c) => {
            const pic = productsIn(c.slug).find((p) => p.image);
            return (
              <li key={c.slug} className="shrink-0">
                <Link to={`/products/category/${c.slug}/`} className="group flex w-28 flex-col items-center text-center text-ink no-underline hover:text-ink sm:w-36">
                  <span className="block size-28 overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_12px_30px_-14px_rgb(13_17_12/0.35)] ring-2 ring-transparent transition-all duration-300 group-hover:ring-leaf sm:size-36">
                    <Picture file={pic?.image} alt="" decorative sizes="150px" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  </span>
                  <span className="mt-3 font-display text-base font-semibold group-hover:underline sm:text-lg">{c.name}</span>
                  {categoryNp(c) && (
                    <span className="font-display text-sm text-brand" lang="ne">
                      {categoryNp(c)}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Big photo cards for the main kinds, each with its name across the picture. */
function Handmade() {
  const kinds = [...categories].sort((a, b) => productsIn(b.slug).length - productsIn(a.slug).length).slice(0, 3);
  return (
    <section className="py-16 sm:py-24" aria-labelledby="handmade-title">
      <div className="wrap">
        <div className="reveal mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="kicker mb-3">Handmade in {content.site.place.replace(/, Nepal$/, '')}</p>
            <h2 id="handmade-title" className="text-[2.25rem] sm:text-5xl">
              Made with care, from our kitchen
            </h2>
          </div>
          <Link to="/products/" className="btn btn-outline self-start sm:self-auto">
            All products
          </Link>
        </div>
        <ul className="grid gap-5 md:grid-cols-3">
          {kinds.map((c) => {
            const items = productsIn(c.slug);
            const pic = [...items].reverse().find((p) => p.image)?.image;
            return (
              <li key={c.slug} className="reveal-pic">
                <Link
                  to={`/products/category/${c.slug}/`}
                  className="group relative flex aspect-[4/5] items-end overflow-hidden rounded-3xl bg-coal p-6 text-white no-underline hover:text-white"
                >
                  <Picture file={pic} alt="" decorative sizes="(min-width: 768px) 420px, 100vw" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  <span className="absolute inset-0 bg-gradient-to-t from-coal/85 via-coal/25 to-transparent" aria-hidden="true" />
                  <span className="relative flex w-full items-end justify-between gap-4">
                    <span>
                      {categoryNp(c) && (
                        <span className="block font-display text-xl font-semibold text-white" lang="ne">
                          {categoryNp(c)}
                        </span>
                      )}
                      <span className="block font-display text-4xl leading-none font-semibold tracking-[-0.03em] text-white lowercase">{c.name}</span>
                    </span>
                    <span className="shrink-0 rounded-full bg-white px-4 py-2 font-display text-xs font-semibold tracking-[0.14em] text-coal uppercase transition-colors group-hover:bg-leaf group-hover:text-white">
                      Shop now
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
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
