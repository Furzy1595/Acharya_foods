import { Link } from 'react-router';

export function NotFound() {
  return (
    <section className="py-20 sm:py-28">
      <div className="wrap max-w-2xl">
        <p className="font-display text-7xl text-chilli" lang="ne">
          ४०४
        </p>
        <h1 className="mt-4 text-[2.5rem]">This page is not here</h1>
        <p className="lead mt-4">The address may be old or mistyped. Everything we make is on the products page.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/products/" className="btn btn-primary">
            See our products
          </Link>
          <Link to="/" className="btn btn-outline">
            Go to the home page
          </Link>
        </div>
      </div>
    </section>
  );
}
