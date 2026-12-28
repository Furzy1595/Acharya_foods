import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { content } from '../content';
import { FormPage, FormTitle } from '../components/FormPage';
import { Heading } from '../components/Heading';
import { InquiryForm } from '../components/InquiryForm';
import { ContactDetails } from './Home';

export function Contact() {
  const { contact, nepali } = content;
  const [params] = useSearchParams();
  // Read after the page has loaded: the saved HTML file is the same for every visitor.
  const [productSlug, setProductSlug] = useState<string>();
  useEffect(() => setProductSlug(params.get('product') ?? undefined), [params]);

  return (
    <FormPage
      side={
        <>
          <Heading as="h1" np={nepali?.contact}>
            {contact.title}
          </Heading>
          <p className="lead mt-5">{contact.intro}</p>
          <ContactDetails className="mt-8" />
          <p className="mt-8 text-ink-soft">
            A problem with something you bought? <Link to="/support/">Tell us here</Link>. Want to sell our products?{' '}
            <Link to="/dealership/">Apply for dealership</Link>.
          </p>
        </>
      }
      form={
        <>
          <FormTitle>Send a message</FormTitle>
          <InquiryForm type="customer" productSlug={productSlug} />
        </>
      }
    />
  );
}
