import type { ReactNode } from 'react';

interface Props {
  as?: 'h1' | 'h2';
  /** The same heading in Nepali, shown in chilli red above the English. */
  np?: string;
  children: ReactNode;
  /** For dark backgrounds. */
  light?: boolean;
}

/** A heading in two languages: Nepali in chilli red, English large under it. */
export function Heading({ as: Tag = 'h2', np, children, light = false }: Props) {
  return (
    <Tag className="heading flex flex-col gap-1">
      {np && (
        <span className={`text-2xl sm:text-3xl ${light ? 'text-mustard' : 'text-chilli'}`} lang="ne">
          {np}
        </span>
      )}
      <span className={`text-[2rem] leading-[1.1] sm:text-[2.6rem] ${light ? 'text-white' : 'text-ink'}`}>{children}</span>
    </Tag>
  );
}
