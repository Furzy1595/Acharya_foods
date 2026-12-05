import { useState } from 'react';
import { Link } from 'react-router';
import { categories, content, digits, npDigits, products } from '../content';
import { Heading } from '../components/Heading';
import { Picture } from '../components/Picture';
import { ProductGrid } from '../components/ProductCard';

export function Home() {
  const { hero, story } = content.home;
  const { dealership, contact, nepali, site } = content;
  const [category, setCategory] = useState('all');
  const shown = category === 'all' ? products : products.filter((p) => p.category === category);

  return (
    <>
      {/* The hero is a field of mustard, the colour of the oil every jar is made with. */}
      <section className="overflow-hidden bg-mustard">
        <div className="wrap grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-20">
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

          <div className="relative mx-auto w-full max-w-[34rem] pb-10 lg:pb-0">
            <figure className="rotate-[1.5deg] rounded-[2rem] bg-white p-3 shadow-[0_30px_60px_-30px_rgb(15_42_27/0.55)]">
              <Picture
                file={hero.image}
                alt={hero.imageAlt}
                sizes="(min-width: 1024px) 520px, 100vw"
                eager
                className="aspect-[4/3] w-full rounded-[1.5rem] object-cover"
              />
              {hero.photoCaptionNp && (
                <figcaption className="px-2 pt-3 pb-1 text-right font-display text-xl text-ink" lang="ne">
                  {hero.photoCaptionNp}
                </figcaption>
              )}
            </figure>
            {hero.stampNp && <Stamp lines={hero.stampNp} ring={hero.stampText ?? ''} year={site.established} />}
          </div>
        </div>
      </section>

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

      <section className="bg-mustard-soft py-16 sm:py-24" id="story">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <p className="font-display text-[clamp(5.5rem,18vw,9rem)] leading-none text-leaf" lang="ne">
              {npDigits(site.established)}
            </p>
            <p className="mt-4 max-w-md text-xl leading-relaxed text-ink">{story.lead}</p>
          </div>
          <div>
            <Heading np={nepali?.story}>{story.title}</Heading>
            <div className="mt-6 max-w-[38rem] space-y-4 text-lg text-ink-soft">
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

function Stamp({ lines, ring, year }: { lines: string[]; ring: string; year: number }) {
  // Like a real rubber stamp: words on the top arc, the year on the bottom arc, both reading upright.
  return (
    <svg
      className="absolute -bottom-2 -left-3 size-32 -rotate-12 drop-shadow-[0_10px_16px_rgb(15_42_27/0.3)] sm:size-40 lg:-bottom-8 lg:-left-10"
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
