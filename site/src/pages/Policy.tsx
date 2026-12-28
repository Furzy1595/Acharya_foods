import { Link } from 'react-router';
import { content, digits, policyPages, type PolicyPage } from '../content';
import { Heading } from '../components/Heading';

/** Something only the owner can fill in, written in the content as "[Owner: what is missing]". */
const GAP = /(\[Owner:[^\]]*\])/;

/** A line of a policy. Gaps stand out, so a draft can never be mistaken for the final wording. */
function Words({ text }: { text: string }) {
  return text.split(GAP).map((part, i) =>
    GAP.test(part) ? (
      <mark key={i} className="rounded bg-sun-soft px-1 font-semibold text-ink">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** Privacy, refund and return, delivery, terms: every word comes from "policies" in content/site.json. */
export function Policy({ policy }: { policy: PolicyPage }) {
  const { contact, policies } = content;
  const others = policyPages.filter((p) => p.slug !== policy.slug);
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap">
        <div className="max-w-3xl">
          <Heading as="h1" np={policy.titleNp}>
            {policy.title}
          </Heading>
          <p className="lead mt-5">
            <Words text={policy.intro} />
          </p>
          {policies?.updated && (
            <p className="mt-3 text-ink-soft">
              <Words text={policies.updated} />
            </p>
          )}

          {policy.sections.map((s) => (
            <section key={s.heading} className="mt-10">
              <h2 className="text-2xl">{s.heading}</h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-3">
                  <Words text={p} />
                </p>
              ))}
              {s.list && (
                <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-brand">
                  {s.list.map((item) => (
                    <li key={item}>
                      <Words text={item} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {policies && (
            <section className="mt-12 rounded-2xl bg-tint p-6 sm:p-8">
              <h2 className="text-2xl">{policies.businessTitle}</h2>
              <address className="mt-3 not-italic">
                {contact.addressLine}
                <br />
                <a href={`tel:${digits(contact.phone)}`}>{contact.phone}</a>
                <br />
                <a className="break-all" href={`mailto:${contact.email}`}>
                  {contact.email}
                </a>
              </address>
              <dl className="mt-4 space-y-2">
                {policies.business.map((row) => (
                  <div key={row.label}>
                    <dt className="inline font-semibold">{row.label}: </dt>
                    <dd className="inline">
                      <Words text={row.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <nav className="mt-10" aria-label="Other policies">
            <ul className="flex flex-wrap gap-3">
              {others.map((p) => (
                <li key={p.slug}>
                  <Link className="chip" to={`/${p.slug}/`}>
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
