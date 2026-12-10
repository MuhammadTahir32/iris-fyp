import { Section } from "../components/Section";
import { SECTION_IDS } from "../content/site";
import { SUPERVISORS, TEAM, TEAM_INTRO, slugify } from "../content/team";

// All optimised photos, keyed by file name (e.g. "muizz-usman-320.avif") -> hashed URL.
const PHOTOS = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../assets/team/*.{avif,webp}", { eager: true, query: "?url", import: "default" }),
  ).map(([path, url]) => [path.split("/").pop()!, url]),
);

function Portrait({ name }: { name: string }) {
  const s = slugify(name);
  const src = (size: number, ext: string) => PHOTOS[`${s}-${size}.${ext}`];
  if (!src(320, "webp")) return <div className="aspect-square w-full rounded-12 bg-surface-100" aria-hidden="true" />;
  const sizes = "(min-width: 1024px) 260px, (min-width: 768px) 40vw, 45vw";
  return (
    <picture>
      <source type="image/avif" srcSet={`${src(320, "avif")} 320w, ${src(640, "avif")} 640w`} sizes={sizes} />
      <img
        src={src(320, "webp")}
        srcSet={`${src(320, "webp")} 320w, ${src(640, "webp")} 640w`}
        sizes={sizes}
        width={320}
        height={320}
        loading="lazy"
        decoding="async"
        alt={`Portrait of ${name}`}
        className="block aspect-square h-auto w-full rounded-12 bg-surface-100 object-cover"
      />
    </picture>
  );
}

export function Team() {
  return (
    <Section id={SECTION_IDS.team} title={TEAM_INTRO.title} className="bg-surface-200">
      <p className="body-lg mt-24 max-w-3xl">{TEAM_INTRO.lead}</p>

      <ul className="mt-48 grid grid-cols-2 gap-x-16 gap-y-32 md:mt-64 md:gap-x-24 lg:grid-cols-4">
        {TEAM.map((m) => (
          <li key={m.name} className="flex flex-col">
            <Portrait name={m.name} />
            <h3 className="heading-sm mt-16">{m.name}</h3>
            <p className="body-sm mt-4 text-ink-muted">{m.title}</p>
            <a
              href={m.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="label mt-8 self-start underline underline-offset-4 transition-colors duration-150 ease-out hover:text-ink"
            >
              LinkedIn
              <span className="sr-only"> profile of {m.name} (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-48 grid gap-24 border-t border-border pt-32 md:mt-64 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-48">
        <h3 className="heading-xs">{TEAM_INTRO.supervisorsHeading}</h3>
        <div>
          <ul className="flex flex-col gap-16 md:flex-row md:gap-48">
            {SUPERVISORS.map((s) => (
              <li key={s.name}>
                <p className="heading-xs">{s.name}</p>
                <p className="body-sm mt-4 text-ink-muted">{s.role}</p>
              </li>
            ))}
          </ul>
          <p className="body-sm mt-24">{TEAM_INTRO.programme}</p>
        </div>
      </div>
    </Section>
  );
}
