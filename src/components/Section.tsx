import type { ReactNode } from "react";

type Props = {
  id: string;
  title: string;
  children?: ReactNode;
  className?: string;
  headingClassName?: string;
};

/** A page section: anchor target (focusable for skip/anchor links), consistent padding and width. */
export function Section({ id, title, children, className = "", headingClassName = "" }: Props) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      tabIndex={-1}
      className={`scroll-mt-64 py-48 outline-none md:py-80 lg:py-96 ${className}`}
    >
      <div className="mx-auto max-w-6xl px-16 md:px-48">
        <h2 id={headingId} className={`heading-lg ${headingClassName}`}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/** Centred page-width wrapper with the site gutters (16px phones, 48px from 768px). */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-16 md:px-48 ${className}`}>{children}</div>;
}
