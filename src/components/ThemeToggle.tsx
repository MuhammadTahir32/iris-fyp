import { Moon, Sun } from "lucide-react";
import { useTheme } from "../lib/theme";

const DEFAULT =
  "inline-flex size-40 cursor-pointer items-center justify-center rounded-6 border border-border bg-surface-100 text-ink transition-colors duration-150 ease-out hover:bg-surface-200";

/** Light/dark switch. `className` replaces the default square button style (the pill navbar uses a round one). */
export function ThemeToggle({ className = DEFAULT }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === "dark";
  const Icon = isDark ? Sun : Moon;
  const label = isDark ? "Switch to light theme" : "Switch to dark theme";

  return (
    <button type="button" onClick={toggle} aria-label={label} title={label} className={className}>
      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
    </button>
  );
}
