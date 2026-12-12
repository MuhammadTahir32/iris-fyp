import type { ReactNode } from "react";

type Props = {
  id: string;
  title: string;
  children?: ReactNode;
  className?: string;
  headingClassName?: string;
};

/** A page section: anchor target (focusable for skip/anchor links), at least one screen tall, full width with the fluid gutter. */
export function Section({ id, title, children, className = "", headingClassName = "" }: Props) {
  const headingId = `${id}-heading`;
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      tabIndex={-1}
      className={`screen-section scroll-mt-64 py-48 outline-none md:py-80 lg:py-96 ${className}`}
    >
      <div className="page-x w-full">
        <h2 id={headingId} className={`heading-lg ${headingClassName}`}>
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}

/** Full-width wrapper with the fluid page gutter (no max width: content uses the whole window). */
export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`page-x w-full ${className}`}>{children}</div>;
}
