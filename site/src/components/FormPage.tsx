import type { ReactNode } from 'react';

/** Contact, dealership and support: words on the left, the form in a panel on the right. */
export function FormPage({ side, form, formId }: { side: ReactNode; form: ReactNode; formId?: string }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="wrap grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>{side}</div>
        <div id={formId} className="scroll-mt-28 self-start rounded-[2rem] bg-tint p-6 sm:p-10">
          {form}
        </div>
      </div>
    </section>
  );
}

export function FormTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-2 text-3xl">{children}</h2>;
}
