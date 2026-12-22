import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { Link, useLocation } from "react-router";
import { content, digits, policyPages, products } from "../content";
import { Picture } from "../components/Picture";
import { CheckIcon, MailIcon, PhoneIcon } from "../components/Icons";
import { canBuy, MAX_QTY, useCart } from "../lib/cart";
import { isConnected, orderText, sendInquiry, type Order } from "../lib/api";
import { googleReviewUrl, hasGoogleReviews } from "../lib/reviews";
import { AddToCart } from "../components/ProductCard";

type Field = "name" | "phone" | "email" | "address" | "city" | "note";
type Values = Record<Field, string> & { payment: string };

const PAYMENTS = [
  {
    value: "Cash on delivery",
    text: "Pay in cash when the parcel reaches you.",
  },
  {
    value: "Pay in advance",
    text: "We send you the payment details when we call to confirm.",
  },
];

const EMPTY: Values = {
  name: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  note: "",
  payment: PAYMENTS[0].value,
};

type Status =
  | { step: "cart"; errors?: Partial<Record<Field, string>>; problem?: string }
  | { step: "sending" }
  | {
      step: "placed";
      order: Order;
      name: string;
      phone: string;
      via: "sent" | "handoff";
    };

/** AF-261206-4821: the date and four random digits, easy to read out on the phone. */
function orderNumber(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `AF-${ymd}-${String(Math.floor(1000 + Math.random() * 9000))}`;
}

export function CartPage() {
  const cart = useCart();
  const location = useLocation();
  const [values, setValues] = useState<Values>(EMPTY);
  const [status, setStatus] = useState<Status>({ step: "cart" });
  const [trap, setTrap] = useState("");
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const { contact } = content;

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  useEffect(() => {
    if (status.step === "placed") {
      window.scrollTo(0, 0);
      doneRef.current?.focus();
    }
  }, [status.step]);

  const set = (key: keyof Values) => (value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  function check(): Partial<Record<Field, string>> {
    const v = Object.fromEntries(
      Object.entries(values).map(([k, x]) => [k, x.trim()]),
    ) as Values;
    const e: Partial<Record<Field, string>> = {};
    if (!v.name) e.name = "Write your name.";
    if (!v.phone) e.phone = "Write a phone number so we can confirm the order.";
    else if (v.phone.replace(/\D/g, "").length < 7)
      e.phone = "This phone number looks too short.";
    if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email))
      e.email =
        "This email address is not complete, for example name@gmail.com.";
    if (!v.address) e.address = "Write the street, tole or a landmark.";
    if (!v.city) e.city = "Write the town and district.";
    return e;
  }

  async function placeOrder(event: FormEvent) {
    event.preventDefault();
    if (status.step === "sending" || cart.lines.length === 0) return;
    const errors = check();
    const first = Object.keys(errors)[0];
    if (first) {
      setStatus({
        step: "cart",
        errors,
        problem:
          Object.keys(errors).length > 1
            ? "A few answers are missing. They are marked in red above."
            : undefined,
      });
      requestAnimationFrame(() =>
        formRef.current
          ?.querySelector<HTMLElement>(`[data-field="${first}"]`)
          ?.focus(),
      );
      return;
    }
    const v = Object.fromEntries(
      Object.entries(values).map(([k, x]) => [k, x.trim()]),
    ) as Values;
    const order: Order = {
      number: orderNumber(),
      lines: cart.lines.map((l) => ({
        slug: l.product.slug,
        name: l.product.name,
        qty: l.qty,
        price: l.product.price ?? 0,
      })),
      subtotal: cart.subtotal,
      address: v.address,
      city: v.city,
      payment: v.payment,
    };
    setStatus({ step: "sending" });
    const result = isConnected()
      ? await sendInquiry(
          {
            type: "order",
            name: v.name,
            phone: v.phone,
            ...(v.email && { email: v.email }),
            ...(v.note && { message: v.note }),
            order,
          },
          { page: location.pathname, startedAt: startedAt.current, trap },
        )
      : ({ ok: false, reason: "not-connected" } as const);
    if (!result.ok && result.reason === "refused") {
      setStatus({
        step: "cart",
        problem:
          result.message ||
          "The order could not be accepted. Check what you wrote and try again.",
      });
      return;
    }
    cart.clear();
    setValues(EMPTY);
    setStatus({
      step: "placed",
      order,
      name: v.name,
      phone: v.phone,
      via: result.ok ? "sent" : "handoff",
    });
  }

  if (status.step === "placed") {
    const { order } = status;
    const text = `Order ${order.number}\n${orderText(order)}\n\nName: ${status.name}\nPhone: ${status.phone}\nDeliver to: ${order.address}, ${order.city}\nPayment: ${order.payment}`;
    return (
      <section className="py-12 sm:py-16">
        <div className="wrap max-w-3xl">
          <div
            ref={doneRef}
            tabIndex={-1}
            role="status"
            className="focus:outline-none"
          >
            <Steps at={3} />
            <span className="mt-10 inline-flex size-16 items-center justify-center rounded-full bg-leaf text-white">
              <CheckIcon />
            </span>
            <h1 className="mt-5 text-[2.5rem] sm:text-5xl">
              {status.via === "sent"
                ? "Thank you, your order is in"
                : "Almost done: send us your order"}
            </h1>
            <p className="mt-4 text-lg text-ink-soft">
              Your order number is{" "}
              <strong className="text-ink">{order.number}</strong>.{" "}
              {status.via === "sent"
                ? `We will call you on ${status.phone} to confirm the delivery charge and the day it reaches you.`
                : "Our website could not send it just now. Press one of the buttons below and the order is sent with everything filled in."}
            </p>
          </div>
          {status.via === "handoff" && (
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                className="btn btn-primary"
                href={`mailto:${contact.email}?subject=${encodeURIComponent(`Order ${order.number}`)}&body=${encodeURIComponent(text)}`}
              >
                <MailIcon /> Send by email
              </a>
              <a
                className="btn btn-outline"
                href={`tel:${digits(contact.phone)}`}
              >
                <PhoneIcon /> Call {contact.phone}
              </a>
            </div>
          )}
          <OrderSummary
            lines={order.lines.map((l) => ({
              name: l.name,
              qty: l.qty,
              price: l.price,
            }))}
            subtotal={order.subtotal}
          />
          <dl className="mt-6 grid gap-1 text-ink-soft sm:grid-cols-[9rem_1fr]">
            <dt className="font-semibold text-ink">Deliver to</dt>
            <dd>
              {order.address}, {order.city}
            </dd>
            <dt className="font-semibold text-ink">Payment</dt>
            <dd>{order.payment}</dd>
          </dl>
          {hasGoogleReviews() && (
            <div className="mt-10 rounded-2xl bg-mist p-6 sm:p-8">
              <p className="font-display text-xl font-bold">
                Enjoyed it? Tell others.
              </p>
              <p className="mt-1 text-ink-soft">
                When your order arrives, a short Google review helps other
                families find us.
              </p>
              <a
                className="btn btn-outline mt-4"
                href={googleReviewUrl()}
                target="_blank"
                rel="noopener"
              >
                Write a Google review
              </a>
            </div>
          )}
          <Link to="/products/" className="btn btn-ink mt-8">
            Keep shopping
          </Link>
        </div>
      </section>
    );
  }

  const errors = status.step === "cart" ? (status.errors ?? {}) : {};
  const sending = status.step === "sending";

  return (
    <section className="py-12 sm:py-16">
      <div className="wrap">
        <Steps at={cart.lines.length ? 2 : 1} />
        <h1 className="mt-8 text-[2.5rem] sm:text-5xl">Your cart</h1>

        {!cart.ready ? (
          <p className="mt-6 text-lg text-ink-soft">Opening your cart…</p>
        ) : cart.lines.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
            <div>
              <ul
                className="divide-y divide-line border-y border-line"
                aria-label="Products in your cart"
              >
                {cart.lines.map(({ product, qty }) => (
                  <li key={product.slug} className="flex gap-4 py-5">
                    <Link
                      to={`/products/${product.slug}/`}
                      className="block size-24 shrink-0 overflow-hidden rounded-xl bg-mist sm:size-28"
                    >
                      <Picture
                        file={product.image}
                        alt={product.name}
                        sizes="120px"
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                      <div>
                        <Link
                          to={`/products/${product.slug}/`}
                          className="font-display text-lg font-semibold text-ink no-underline hover:underline"
                        >
                          {product.name}
                        </Link>
                        {product.nameNp && (
                          <p className="font-display text-brand" lang="ne">
                            {product.nameNp}
                          </p>
                        )}
                        <p className="text-ink-soft">
                          Rs {product.price}
                          {product.pack ? ` · ${product.pack}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Quantity
                          name={product.name}
                          qty={qty}
                          onChange={(n) => cart.setQty(product.slug, n)}
                        />
                        <p className="w-20 text-right font-display text-lg font-bold">
                          Rs {(product.price ?? 0) * qty}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="self-start rounded-lg p-2 text-ink-soft hover:bg-mist hover:text-ink"
                      onClick={() => cart.remove(product.slug)}
                      aria-label={`Remove ${product.name}`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="size-5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        aria-hidden="true"
                      >
                        <path d="M6 6l12 12M18 6L6 18" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex items-center justify-between font-display text-xl">
                <span className="font-semibold">Products</span>
                <span className="font-bold">Rs {cart.subtotal}</span>
              </div>
              <p className="mt-2 text-ink-soft">
                Delivery is added after we call you: it depends on where you are
                in Nepal. You pay nothing now.
              </p>
              <Link to="/products/" className="mt-6 inline-block font-semibold">
                ← Add more products
              </Link>
            </div>

            <form
              ref={formRef}
              onSubmit={placeOrder}
              noValidate
              className="self-start rounded-3xl bg-tint p-6 sm:p-8"
              aria-labelledby="checkout-title"
            >
              <h2 id="checkout-title" className="text-3xl">
                Delivery details
              </h2>
              <p className="mt-1 mb-6 text-ink-soft">
                We call you to confirm before we send anything.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  name="name"
                  label="Your name"
                  value={values.name}
                  onChange={set("name")}
                  error={errors.name}
                  autoComplete="name"
                  required
                />
                <Input
                  name="phone"
                  label="Phone"
                  type="tel"
                  value={values.phone}
                  onChange={set("phone")}
                  error={errors.phone}
                  autoComplete="tel"
                  required
                />
                <div className="sm:col-span-2">
                  <Input
                    name="email"
                    label="Email"
                    hint="(for a copy of your order)"
                    type="email"
                    value={values.email}
                    onChange={set("email")}
                    error={errors.email}
                    autoComplete="email"
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    name="address"
                    label="Street, tole or landmark"
                    value={values.address}
                    onChange={set("address")}
                    error={errors.address}
                    autoComplete="street-address"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <Input
                    name="city"
                    label="Town and district"
                    value={values.city}
                    onChange={set("city")}
                    error={errors.city}
                    autoComplete="address-level2"
                    required
                  />
                </div>
              </div>
              <fieldset className="mt-6">
                <legend className="field-legend">
                  How would you like to pay?
                </legend>
                <div className="grid gap-3">
                  {PAYMENTS.map((p) => (
                    <label
                      key={p.value}
                      className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-line bg-white p-4 has-[:checked]:border-brand"
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={p.value}
                        checked={values.payment === p.value}
                        onChange={() => set("payment")(p.value)}
                        className="mt-1.5 size-4 accent-brand"
                      />
                      <span>
                        <span className="block font-semibold text-ink">
                          {p.value}
                        </span>
                        <span className="text-ink-soft">{p.text}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="field mt-6">
                <label htmlFor="order-note">
                  Note for us <span className="field__hint">(optional)</span>
                </label>
                <textarea
                  id="order-note"
                  rows={3}
                  maxLength={1000}
                  value={values.note}
                  onChange={(e) => set("note")(e.target.value)}
                />
              </div>
              <div className="trap" aria-hidden="true">
                <label>
                  Leave this empty
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={trap}
                    onChange={(e) => setTrap(e.target.value)}
                  />
                </label>
              </div>
              {status.step === "cart" && status.problem && (
                <p className="field__error mt-4" role="alert">
                  {status.problem}
                </p>
              )}
              <div className="mt-6 flex items-center justify-between border-t border-line pt-5 font-display text-xl">
                <span className="font-semibold">To pay for products</span>
                <span className="font-bold">Rs {cart.subtotal}</span>
              </div>
              <button
                type="submit"
                className="btn btn-primary mt-5 w-full"
                disabled={sending || cart.lines.length === 0}
              >
                {sending ? "Placing your order…" : "Place order"}
              </button>
              {/* New tabs, so what is typed in the form is not lost. */}
              {content.policies && (
                <div className="mt-3 text-sm text-ink-soft">
                  <p>{content.policies.checkoutNote}</p>
                  <ul className="flex flex-wrap gap-x-4">
                    {policyPages.map((p) => (
                      <li key={p.slug}>
                        <a
                          href={`/${p.slug}/`}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex min-h-11 items-center font-semibold"
                        >
                          {p.name}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="mt-3 text-sm text-ink-soft">
                We use your details only for this order. Rather talk? Call{" "}
                <a
                  href={`tel:${digits(contact.phone)}`}
                  className="font-semibold whitespace-nowrap"
                >
                  {contact.phone}
                </a>
                .
              </p>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}

/** Cart → Details → Done, so the visitor knows how far along they are. */
function Steps({ at }: { at: 1 | 2 | 3 }) {
  const steps = ["Cart", "Delivery details", "Order placed"];
  return (
    <ol
      className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-semibold"
      aria-label="Order steps"
    >
      {steps.map((s, i) => (
        <li
          key={s}
          className="flex items-center gap-3"
          aria-current={i + 1 === at ? "step" : undefined}
        >
          <span
            className={`flex size-7 items-center justify-center rounded-full font-display ${i + 1 <= at ? "bg-coal text-white" : "border border-line text-ink-soft"}`}
          >
            {i + 1}
          </span>
          <span className={i + 1 <= at ? "text-ink" : "text-ink-soft"}>
            {s}
          </span>
          {i < steps.length - 1 && (
            <span className="h-px w-6 bg-line" aria-hidden="true" />
          )}
        </li>
      ))}
    </ol>
  );
}

function Quantity({
  name,
  qty,
  onChange,
}: {
  name: string;
  qty: number;
  onChange: (n: number) => void;
}) {
  const btn =
    "flex size-10 items-center justify-center text-xl font-semibold text-ink hover:bg-mist disabled:opacity-40";
  return (
    <div className="flex items-center overflow-hidden rounded-xl border-[1.5px] border-ink">
      <button
        type="button"
        className={btn}
        onClick={() => onChange(qty - 1)}
        aria-label={`One less ${name}`}
      >
        −
      </button>
      <span
        className="w-8 text-center font-display font-semibold"
        aria-live="polite"
      >
        <span className="sr-only">{name}: </span>
        {qty}
      </span>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(qty + 1)}
        disabled={qty >= MAX_QTY}
        aria-label={`One more ${name}`}
      >
        +
      </button>
    </div>
  );
}

function OrderSummary({
  lines,
  subtotal,
}: {
  lines: { name: string; qty: number; price: number }[];
  subtotal: number;
}) {
  return (
    <table className="mt-8 w-full border-y border-line text-left">
      <caption className="sr-only">Your order</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Product</th>
          <th scope="col">Price</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-line">
        {lines.map((l) => (
          <tr key={l.name}>
            <td className="py-3">
              {l.qty} × {l.name}
            </td>
            <td className="py-3 text-right font-semibold">
              Rs {l.qty * l.price}
            </td>
          </tr>
        ))}
        <tr>
          <th scope="row" className="py-3 font-display text-lg">
            Products
          </th>
          <td className="py-3 text-right font-display text-lg font-bold">
            Rs {subtotal}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function EmptyCart() {
  const picks = products.filter(canBuy).slice(0, 3);
  return (
    <div className="mt-6">
      <p className="text-lg text-ink-soft">
        Your cart is empty. Add a jar or two and come back here to order.
      </p>
      <Link to="/products/" className="btn btn-primary mt-6">
        See our products
      </Link>
      {picks.length > 0 && (
        <ul className="mt-12 grid gap-6 sm:grid-cols-3">
          {picks.map((p) => (
            <li key={p.slug} className="flex flex-col gap-3">
              <Link
                to={`/products/${p.slug}/`}
                className="block aspect-square overflow-hidden rounded-2xl bg-mist"
              >
                <Picture
                  file={p.image}
                  alt={p.name}
                  sizes="300px"
                  className="h-full w-full object-cover"
                />
              </Link>
              <p className="font-display text-lg font-semibold">
                {p.name} · Rs {p.price}
              </p>
              <AddToCart
                product={p}
                className="min-h-11 w-full text-[0.8rem]"
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Input({
  name,
  label,
  hint,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  required = false,
}: {
  name: Field;
  label: ReactNode;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
}) {
  const id = useId();
  return (
    <div className={`field ${error ? "field--error" : ""}`}>
      <label htmlFor={id}>
        {label}{" "}
        {required ? (
          <span className="field__required">(needed)</span>
        ) : (
          hint && <span className="field__hint">{hint}</span>
        )}
      </label>
      <input
        id={id}
        data-field={name}
        type={type}
        autoComplete={autoComplete}
        maxLength={200}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <p id={`${id}-error`} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
