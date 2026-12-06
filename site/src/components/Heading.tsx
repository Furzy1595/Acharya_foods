import type { ReactNode } from 'react';

interface Props {
  as?: 'h1' | 'h2';
  /** The same heading in Nepali, shown in chilli red above the English. */
  np?: string;
  children: ReactNode;
  /** For dark backgrounds. */
  light?: boolean;
  id?: string;
}

/** A heading in two languages: Nepali in chilli red, English large under it. */
export function Heading({ as: Tag = 'h2', np, children, light = false, id }: Props) {
  return (
    <Tag id={id} className="heading flex flex-col gap-1">
      {np && (
        <span className={`text-2xl font-semibold sm:text-[1.75rem] ${light ? 'text-mustard' : 'text-chilli'}`} lang="ne">
          {np}
        </span>
      )}
      <span className={`text-[2.25rem] sm:text-5xl ${light ? 'text-white' : 'text-ink'}`}>{children}</span>
    </Tag>
  );
}
