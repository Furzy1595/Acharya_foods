import { Link } from 'react-router';
import { content } from '../content';
import { FormPage, FormTitle } from '../components/FormPage';
import { Heading } from '../components/Heading';
import { InquiryForm } from '../components/InquiryForm';

export function Support() {
  const { support, nepali } = content;
  return (
    <FormPage
      side={
        <>
          <Heading as="h1" np={nepali?.support}>
            {support.title}
          </Heading>
          <p className="lead mt-5">{support.intro}</p>
          {support.faqs.length > 0 && (
            <div className="mt-10">
              <h2 className="mb-2 text-2xl">Asked often</h2>
              <div className="divide-y divide-line border-y border-line">
                {support.faqs.map((f) => (
                  <details key={f.question} className="faq">
                    <summary>{f.question}</summary>
                    <p className="pb-4 text-ink-soft">{f.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          )}
          <p className="mt-8 text-ink-soft">
            Not about something you bought? <Link to="/contact/">Send us a message</Link> instead.
          </p>
        </>
      }
      form={
        <>
          <FormTitle>Tell us what happened</FormTitle>
          <InquiryForm type="support" />
        </>
      }
    />
  );
}
