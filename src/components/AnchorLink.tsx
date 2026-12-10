import type { AnchorHTMLAttributes, MouseEvent, Ref } from "react";
import { scrollToId } from "../lib/scroll";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  to: string;
  onNavigate?: () => void;
  ref?: Ref<HTMLAnchorElement>;
};

/** In-page link: smooth-scrolls to a section (or jumps, with reduced motion) and moves focus there. */
export function AnchorLink({ to, onNavigate, onClick, children, ref, ...rest }: Props) {
  function handleClick(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (onNavigate) {
      // e.g. closing the mobile menu unlocks scrolling on the next commit; scroll after that.
      onNavigate();
      requestAnimationFrame(() => scrollToId(to));
    } else {
      scrollToId(to);
    }
  }
  return (
    <a ref={ref} href={to === "top" ? "#top" : `#${to}`} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
