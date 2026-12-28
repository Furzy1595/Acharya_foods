import type { ReactNode } from 'react';

interface Props {
  as?: 'h1' | 'h2';
  /** The same heading in Nepali, shown under the English. */
  np?: string;
  children: ReactNode;
  /** For dark backgrounds. */
  light?: boolean;
  id?: string;
}

/** A heading in two languages: English large, Nepali under it as an equal voice. */
export function Heading({ as: Tag = 'h2', np, children, light = false, id }: Props) {
  return (
    <Tag id={id} className="flex flex-col gap-1">
      <span className={`text-[2.5rem] sm:text-[3.5rem] ${light ? 'text-white' : 'text-ink'}`}>{children}</span>
      {np && (
        <span className={`text-2xl leading-normal font-medium tracking-normal sm:text-[1.75rem] ${light ? 'text-sun' : 'text-brand'}`} lang="ne">
          {np}
        </span>
      )}
    </Tag>
  );
}
