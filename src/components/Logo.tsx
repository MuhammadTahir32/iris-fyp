type LogoProps = { className?: string; width?: number };

/** The I.R.I.S. logo; swaps the light/dark file with the theme (CSS only, no flash). */
export function Logo({ className = "", width = 120 }: LogoProps) {
  const height = Math.round((width * 256) / 742);
  return (
    <span className={`inline-block ${className}`} style={{ width, height }}>
      <img src="/iris-logo-light.svg" alt="I.R.I.S." width={width} height={height} className="block dark:hidden" />
      <img src="/iris-logo-dark.svg" alt="I.R.I.S." width={width} height={height} className="hidden dark:block" />
    </span>
  );
}
