import { Link, useParams } from "react-router";
import { categoryName, findProduct, mealFor, products } from "../content";
import { Heading } from "../components/Heading";
import { Picture } from "../components/Picture";
import { Stage } from "../components/ProductShot";
import { ProductGrid } from "../components/ProductCard";
import { NotFound } from "./NotFound";
import { AddToCart } from "../components/ProductCard";
import { canBuy, MAX_QTY, useCart } from "../lib/cart";
import { googleReviewUrl, hasGoogleReviews } from "../lib/reviews";
import { useState } from "react";
import { useNavigate } from "react-router";
import type { Product } from "../content";

/** Price, how many, and the two ways to buy: into the cart, or straight to the order. */
function BuyBox({ product }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const cart = useCart();
  const navigate = useNavigate();
  const btn =
    "flex size-12 items-center justify-center text-xl font-semibold text-ink hover:bg-mist disabled:opacity-40";
  return (
    <div className="mt-8 border-t border-line pt-6">
      <p className="font-display text-4xl font-bold">
        Rs {product.price}
        {product.pack && (
          <span className="ml-2 text-base font-medium text-ink-soft">
            {product.pack}
          </span>
        )}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <div
          className="flex items-center overflow-hidden rounded-xl border-[1.5px] border-ink"
          role="group"
          aria-label="How many"
        >
          <button
            type="button"
            className={btn}
            onClick={() => setQty((n) => Math.max(1, n - 1))}
            disabled={qty <= 1}
            aria-label="One less"
          >
            −
          </button>
          <span
            className="w-10 text-center font-display text-lg font-semibold"
            aria-live="polite"
          >
            {qty}
          </span>
          <button
            type="button"
            className={btn}
            onClick={() => setQty((n) => Math.min(MAX_QTY, n + 1))}
            disabled={qty >= MAX_QTY}
            aria-label="One more"
          >
            +
          </button>
        </div>
        <div className="flex w-full gap-3 sm:w-auto sm:flex-1">
          <AddToCart product={product} qty={qty} className="flex-1 px-3" />
        <button
          type="button"
          className="btn btn-ink flex-1 px-3"
          onClick={() => {
            cart.add(product.slug, qty);
            navigate("/cart/");
          }}
        >
          Buy now
        </button>
        </div>
      </div>
      <p className="mt-3 text-sm text-ink-soft">
        Cash on delivery. We call you to confirm the delivery charge before we
        send it.
      </p>
    </div>
  );
}

const CATEGORY_NP: Record<string, string> = {
  pickles: "अरू अचार",
  flour: "अरू पिठो",
  snacks: "अरू खाजा",
  spices: "अरू मसला",
  seasoning: "अरू मसला",
};

export function ProductPage() {
  const { slug } = useParams();
  const product = findProduct(slug);
  if (!product) return <NotFound />;
  const meal = mealFor(product);
  const plate = product.serveImage
    ? { image: product.serveImage, alt: product.serveAlt ?? product.name }
    : meal;
  const related = products.filter(
    (p) => p.category === product.category && p.id !== product.id,
  );
  const others =
    related.length > 0
      ? related
      : products.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <>
      <section className="py-10 sm:py-14">
        <div className="wrap">
          <nav
            className="mb-8 flex flex-wrap items-center gap-2 text-base"
            aria-label="You are here"
          >
            <Link to="/products/">Products</Link>
            <span aria-hidden="true" className="text-ink-soft">
              /
            </span>
            <Link to={`/products/category/${product.category}/`}>
              {categoryName(product.category)}
            </Link>
          </nav>
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
            <div className="relative self-start lg:sticky lg:top-28">
              <Stage
                product={product}
                sizes="(min-width: 1024px) 560px, 90vw"
                eager
                className="aspect-square"
              />
            </div>
            <div className="lg:pt-4">
              {product.badge && (
                <p className="inline-block rounded-lg bg-chilli px-3 pt-1 pb-0.5 font-display font-semibold text-white">
                  {product.badge}
                </p>
              )}
              <h1 className="mt-4 flex flex-col gap-1">
                <span className="text-[3rem] text-ink sm:text-7xl">
                  {product.name}
                </span>
                {product.nameNp && (
                  <span
                    className="text-2xl leading-normal font-medium tracking-normal text-brand sm:text-3xl"
                    lang="ne"
                  >
                    {product.nameNp}
                  </span>
                )}
              </h1>
              {product.pack && (
                <p className="mt-2 font-semibold text-ink-soft">
                  {product.pack}
                </p>
              )}
              <p className="lead mt-5">{product.description}</p>
              {product.ingredients && product.ingredients.length > 0 && (
                <>
                  <p className="mt-8 mb-3 font-semibold">
                    What goes into the jar
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {product.ingredients.map((x) => (
                      <li
                        key={x.text}
                        className="rounded-lg bg-tint px-3 py-1.5"
                      >
                        <span lang="ne" className="font-display font-semibold">
                          {x.np}
                        </span>{" "}
                        <span className="text-ink-soft">{x.text}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {canBuy(product) && <BuyBox product={product} />}
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={`/contact/?product=${product.slug}`}
                  className={`btn ${canBuy(product) ? "btn-outline" : "btn-primary"}`}
                >
                  Ask about this product
                </Link>
                <Link to="/dealership/" className="btn btn-outline">
                  Stock it in your shop
                </Link>
              </div>
              {hasGoogleReviews() && (
                <p className="mt-6">
                  <a
                    href={googleReviewUrl()}
                    target="_blank"
                    rel="noopener"
                    className="font-semibold"
                  >
                    Tried it? Review us on Google
                  </a>
                </p>
              )}
              <p className="mt-6 text-ink-soft">
                No artificial colours, flavours or preservatives.
              </p>
            </div>
          </div>
        </div>
      </section>

      {(meal || product.serve) && (
        <section className="bg-pine text-white">
          <div className={`grid ${plate ? "lg:grid-cols-2" : ""}`}>
            {plate && (
              <Picture
                file={plate.image}
                alt={plate.alt}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="aspect-[4/3] h-full w-full object-cover"
              />
            )}
            <div className="px-5 py-12 sm:px-8 lg:max-w-[42rem] lg:self-center lg:px-16">
              <h2 className="text-[2.5rem] text-white sm:text-[3.5rem]">
                How to eat it
              </h2>
              {product.serve && (
                <p className="mt-4 text-2xl leading-snug">{product.serve}</p>
              )}
              {meal && (
                <p className="mt-4 text-white/85">
                  <strong className="font-semibold text-sun">
                    {meal.title}:
                  </strong>{" "}
                  {meal.text}
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="py-16 sm:py-24">
        <div className="wrap">
          <div className="mb-10">
            <Heading
              np={
                related.length > 0 ? CATEGORY_NP[product.category] : undefined
              }
            >
              {related.length > 0
                ? `More ${categoryName(product.category).toLowerCase()}`
                : "More from our kitchen"}
            </Heading>
          </div>
          <ProductGrid items={others} />
        </div>
      </section>
    </>
  );
}
