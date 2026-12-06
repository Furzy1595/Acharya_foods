import { Link, useParams } from "react-router";
import { categoryName, findProduct, products } from "../content";
import { Heading } from "../components/Heading";
import { ProductShot } from "../components/ProductShot";
import { stageOf } from "../lib/categories";
import { PriceSeal, ProductGrid } from "../components/ProductCard";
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
    <div className="mt-8 rounded-2xl border border-line p-5 sm:p-6">
      <p className="font-display text-3xl font-bold">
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
        <AddToCart product={product} qty={qty} className="flex-1" />
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={() => {
            cart.add(product.slug, qty);
            navigate("/cart/");
          }}
        >
          Buy now
        </button>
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
            <div
              className={`relative flex aspect-square items-center justify-center self-start overflow-hidden rounded-[2.5rem] ${stageOf(product.category)}`}
            >
              <ProductShot
                product={product}
                sizes="(min-width: 1024px) 460px, 80vw"
                eager
                className="h-[90%] w-[94%]"
                photoClassName="absolute inset-0 h-full w-full object-cover"
              />
              <PriceSeal price={product.price} large />
            </div>
            <div className="lg:pt-4">
              {product.badge && (
                <p className="inline-block rounded-full bg-sun px-4 py-1 font-display font-semibold text-coal">
                  {product.badge}
                </p>
              )}
              <h1 className="mt-4 flex flex-col gap-1">
                {product.nameNp && (
                  <span
                    className="text-[clamp(3rem,9vw,5rem)] leading-[1] text-brand"
                    lang="ne"
                  >
                    {product.nameNp}
                  </span>
                )}
                <span className="text-[2rem] text-ink sm:text-[2.5rem]">
                  {product.name}
                </span>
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
                        className="rounded-full bg-tint px-4 py-1.5"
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
              <p className="mt-6 border-l-4 border-leaf pl-4 text-ink-soft">
                No artificial colours, flavours or preservatives.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line py-16 sm:py-20">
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
