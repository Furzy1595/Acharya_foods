import { content } from '../content';
import { FormPage, FormTitle } from '../components/FormPage';
import { Heading } from '../components/Heading';
import { InquiryForm } from '../components/InquiryForm';
import { Benefits } from './Home';

export function Dealership() {
  const { dealership, nepali } = content;
  return (
    <FormPage
      formId="apply"
      side={
        <>
          <Heading as="h1" np={nepali?.dealership}>
            {dealership.title}
          </Heading>
          <p className="lead mt-5">{dealership.intro}</p>
          <a className="btn btn-primary mt-6 lg:hidden" href="#apply">
            Fill in the application
          </a>
          <div className="mt-8">
            <Benefits />
          </div>
        </>
      }
      form={
        <>
          <FormTitle>{dealership.formTitle}</FormTitle>
          <p className="mb-6 text-ink-soft">{dealership.formIntro}</p>
          <InquiryForm type="dealer" />
        </>
      }
    />
  );
}
