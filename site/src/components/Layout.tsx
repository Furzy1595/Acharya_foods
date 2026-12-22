import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router';
import logo from '../assets/logo.png';
import { categories, content, digits, policyPages } from '../content';
import { seoFor } from '../seo';
import { CloseIcon, MenuIcon, PhoneIcon } from './Icons';
import { featured } from '../lib/categories';
import { CartProvider, useCart } from '../lib/cart';
import { googleReviewUrl, hasGoogleReviews } from '../lib/reviews';

const NAV = [
  { to: '/products/', label: 'Products' },
  { to: '/#story', label: 'Our story', hash: true },
  { to: '/dealership/', label: 'Dealership' },
  { to: '/support/', label: 'Support' },
  { to: '/contact/', label: 'Contact' },
];

const navLink = ({ isActive }: { isActive: boolean }) =>
  `block rounded-lg px-3 py-2 font-display text-[0.95rem] font-semibold no-underline transition-colors hover:text-brand lg:text-[0.8rem] lg:tracking-[0.14em] lg:uppercase xl:px-4 ${
    isActive ? 'active text-brand' : 'text-ink'
  }`;

export function Layout() {
  return (
    <CartProvider>
      <Shell />
    </CartProvider>
  );
}

/** The cart in the header, with how many items are in it. */
function CartButton() {
  const { count } = useCart();
  return (
    <Link to="/cart/" className="btn btn-ink relative min-h-11 px-3.5 text-[0.8rem] sm:px-4">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 7h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9L5 7Z" />
        <path d="M9 10V6a3 3 0 0 1 6 0v4" />
      </svg>
      <span className="hidden sm:inline">Cart</span>
      <span className="sr-only sm:hidden">Cart</span>
      <span aria-live="polite">
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 flex min-w-6 items-center justify-center rounded-full bg-leaf px-1.5 text-xs leading-6 font-bold text-white">
            {count}
            <span className="sr-only"> {count === 1 ? 'item' : 'items'}</span>
          </span>
        )}
      </span>
    </Link>
  );
}

function Shell() {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { site, contact, social } = content;
  const tel = `tel:${digits(contact.phone)}`;
  const onDealership = location.pathname.startsWith('/dealership');

  // New page: close the phone menu, set the tab title, go to the top (or to the part asked for).
  useEffect(() => {
    setMenuOpen(false);
    const seo = seoFor(location.pathname);
    document.title = seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', seo.description);
    if (location.hash) {
      const target = document.getElementById(location.hash.slice(1));
      if (target) {
        target.scrollIntoView();
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  // Escape closes the phone menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const socials = [
    { label: 'Facebook', url: social.facebook },
    { label: 'Instagram', url: social.instagram },
    { label: 'TikTok', url: social.tiktok },
    { label: 'WhatsApp', url: contact.whatsapp ? `https://wa.me/${digits(contact.whatsapp).replace('+', '')}` : '' },
  ].filter((s) => s.url);

  return (
    <>
      <a
        className="absolute -top-16 left-2 z-50 rounded-full bg-coal px-4 py-2 font-semibold text-white no-underline focus:top-2"
        href="#main"
      >
        Skip to the page
      </a>

      <p className="bg-brand px-4 py-2 text-center font-display text-[0.8rem] font-medium text-white sm:text-sm">
        <span lang="ne">{site.taglineNp}</span>
        <span className="mx-2" aria-hidden="true">
          ·
        </span>
        Call to order{' '}
        <a href={tel} className="font-semibold whitespace-nowrap text-white underline hover:text-white">
          {contact.phone}
        </a>
      </p>

      <header className="site-header sticky top-0 z-40 border-b border-line bg-paper/95 backdrop-blur-md">
        <div className="scroll-bar absolute inset-x-0 bottom-[-1px] h-[3px] origin-left bg-leaf" aria-hidden="true" />
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4 lg:h-20">
          <Link to="/" className="shrink-0">
            <img src={logo} alt={`${site.name}, home`} width={900} height={591} className="h-12 w-auto lg:h-14" />
          </Link>

          <nav
            id="site-nav"
            aria-label="Main"
            className={`${
              menuOpen ? 'block' : 'hidden'
            } absolute inset-x-0 top-full border-b border-line bg-white px-5 pb-5 pt-2 shadow-[0_12px_24px_-16px_rgb(15_42_27/0.35)] lg:static lg:block lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
          >
            <ul className="flex flex-col gap-1 lg:flex-row lg:items-center">
              {NAV.map((item) => (
                <li key={item.to}>
                  {item.hash ? (
                    <Link to={item.to} onClick={() => setMenuOpen(false)} className={navLink({ isActive: false })}>
                      {item.label}
                    </Link>
                  ) : (
                    <NavLink to={item.to} className={navLink}>
                      {item.label}
                    </NavLink>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <CartButton />
            <a href={tel} className="btn btn-primary min-h-11 px-4 text-[0.8rem] sm:px-5">
              <PhoneIcon />
              <span className="sm:hidden">Call</span>
              <span className="hidden tracking-[0.04em] sm:inline">{contact.phone}</span>
            </a>
            <button
              type="button"
              className="inline-flex size-11 items-center justify-center rounded-xl border-[1.5px] border-ink text-ink lg:hidden"
              aria-expanded={menuOpen}
              aria-controls="site-nav"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <CloseIcon /> : <MenuIcon />}
              <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main">
        <Outlet />
      </main>

      <footer className="site-footer bg-coal text-white/85">
        <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.2fr_1fr_1.7fr]">
          <div>
            <Link to="/" className="font-display text-3xl text-white no-underline hover:text-white">
              {site.name}
            </Link>
            {site.taglineNp && (
              <p className="mt-1 font-display text-xl font-semibold text-leaf" lang="ne">
                {site.taglineNp}
              </p>
            )}
            <p className="mt-4 max-w-xs">{site.footerBlurb}</p>
          </div>
          {/* Footer titles are labels, not headings, so each page's own headings stay its outline. */}
          <nav aria-labelledby="footer-explore">
            <p id="footer-explore" className="mb-3 font-display text-lg font-semibold text-leaf">
              Explore
            </p>
            <ul className="space-y-1.5">
              <li>
                <Link className="text-white/85 no-underline hover:text-white hover:underline" to="/">
                  Home
                </Link>
              </li>
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link className="text-white/85 no-underline hover:text-white hover:underline" to={item.to}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-categories">
            <p id="footer-categories" className="mb-3 font-display text-lg font-semibold text-leaf">
              Our products
            </p>
            <ul className="space-y-1.5">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link className="text-white/85 no-underline hover:text-white hover:underline" to={`/products/category/${c.slug}/`}>
                    {c.seoName ?? c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-popular">
            <p id="footer-popular" className="mb-3 font-display text-lg font-semibold text-leaf">
              Popular
            </p>
            <ul className="space-y-1.5">
              {featured(5).map((p) => (
                <li key={p.slug}>
                  <Link className="text-white/85 no-underline hover:text-white hover:underline" to={`/products/${p.slug}/`}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div>
            <p className="mb-3 font-display text-lg font-semibold text-leaf">Get in touch</p>
            <address className="space-y-2 not-italic">
              <p className="font-semibold text-white">{contact.addressName}</p>
              <p>
                <a
                  className="text-white/85 no-underline hover:text-white hover:underline"
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${contact.addressName}, ${contact.addressLine}`)}`}
                  rel="noopener"
                >
                  {contact.addressLine}
                </a>
              </p>
              <p>
                Call or WhatsApp{' '}
                <a className="font-semibold whitespace-nowrap text-white hover:text-leaf" href={tel}>
                  {contact.phone}
                </a>
              </p>
              {hasGoogleReviews() && (
                <p>
                  <a className="font-semibold text-white hover:text-leaf" href={googleReviewUrl()} target="_blank" rel="noopener">
                    Review us on Google
                  </a>
                </p>
              )}
              <p>
                <a className="break-all text-[0.95rem] text-white hover:text-leaf" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </p>
            </address>
            {socials.length > 0 && (
              <ul className="flex flex-wrap gap-3 pt-3">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a className="text-white hover:text-leaf" href={s.url} rel="noopener me">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="site-footer__bottom border-t border-white/15">
          {policyPages.length > 0 && (
            <nav className="wrap pt-5" aria-label="Policies">
              <ul className="flex flex-wrap gap-x-6">
                {policyPages.map((p) => (
                  <li key={p.slug}>
                    <Link className="inline-flex min-h-11 items-center text-white/85 no-underline hover:text-white hover:underline" to={`/${p.slug}/`}>
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <div className="wrap flex flex-col gap-1 py-5 text-sm sm:flex-row sm:justify-between">
            <span>
              © {__BUILD_YEAR__} {site.name}. All rights reserved.
            </span>
            <span>Made with care in {site.place}</span>
          </div>
        </div>
      </footer>
      {/* Room for the phone bar, so it never covers the end of the page. */}
      <div className="h-[calc(4.5rem+env(safe-area-inset-bottom))] bg-coal md:hidden" aria-hidden="true" />

      {/* Phones: the two things people come for, always under the thumb. */}
      <nav
        className="mobile-bar fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-white px-3 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] md:hidden"
        aria-label="Quick contact"
      >
        <a className="btn btn-primary min-h-12 px-3 text-base whitespace-nowrap" href={tel}>
          <PhoneIcon /> Call us
        </a>
        <Link className="btn btn-sun min-h-12 px-3 text-base whitespace-nowrap" to={onDealership ? '/contact/' : '/dealership/'}>
          {onDealership ? 'Send a message' : 'Become a dealer'}
        </Link>
      </nav>
    </>
  );
}
