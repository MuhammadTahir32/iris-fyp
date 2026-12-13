import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Section } from "../components/Section";
import type { LanyardMember } from "../components/ui/team-lanyard";
import { SECTION_IDS } from "../content/site";
import { LANYARD, SUPERVISORS, TEAM, TEAM_INTRO, slugify } from "../content/team";

// The lanyard rail (spring physics) is its own chunk; the prerendered HTML and no-JS visitors get the grid.
const TeamLanyard = lazy(() => import("../components/ui/team-lanyard"));

/** True once the team section is within about a screen of the viewport, so the rail never competes with page load. */
function useNear<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, near] as const;
}

// All optimised photos, keyed by file name (e.g. "muizz-usman-320.avif") -> hashed URL.
const PHOTOS = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>("../assets/team/*.{avif,webp}", { eager: true, query: "?url", import: "default" }),
  ).map(([path, url]) => [path.split("/").pop()!, url]),
);

function photoOf(name: string): LanyardMember["photo"] {
  const s = slugify(name);
  const at = (size: number, ext: string) => PHOTOS[`${s}-${size}.${ext}`];
  const webp320 = at(320, "webp");
  if (!webp320) return undefined;
  return {
    webp320,
    avif320: at(320, "avif") ?? webp320,
    webp640: at(640, "webp") ?? webp320,
    avif640: at(640, "avif") ?? webp320,
  };
}

/** All six badges hang equally: the four students, then the two supervisors (a silhouette shows only if a photo is missing). */
const BADGES: LanyardMember[] = [
  ...TEAM.map((m) => ({
    id: slugify(m.name),
    name: m.name,
    role: m.title,
    org: LANYARD.org,
    back: LANYARD.studentBack,
    photo: photoOf(m.name),
    linkedin: m.linkedin,
  })),
  ...SUPERVISORS.map((m) => ({
    id: slugify(m.name),
    name: m.name,
    role: m.role,
    org: LANYARD.org,
    back: LANYARD.supervisorBack,
    photo: photoOf(m.name),
    linkedin: m.linkedin,
    tone: "alert" as const,
  })),
];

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

/** The plain grid: prerendered HTML, no JavaScript, and the moment before the rail arrives. */
function TeamGrid() {
  return (
    <>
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
        <ul className="flex flex-col gap-16 md:flex-row md:gap-48">
          {SUPERVISORS.map((s) => (
            <li key={s.name}>
              <p className="heading-xs">{s.name}</p>
              <p className="body-sm mt-4 text-ink-muted">{s.role}</p>
              <a
                href={s.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="label mt-8 inline-block underline underline-offset-4 transition-colors duration-150 ease-out hover:text-ink"
              >
                LinkedIn
                <span className="sr-only"> profile of {s.name} (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export function Team() {
  const [ref, near] = useNear<HTMLParagraphElement>();
  return (
    <Section id={SECTION_IDS.team} title={TEAM_INTRO.title} className="bg-surface-200">
      {/* The lanyard instruction once the rail is on its way; the plain grid (no JavaScript) gets a line that fits it. */}
      <p ref={ref} className="body-lg mt-24 max-w-3xl">
        {near ? LANYARD.labels.caption : TEAM_INTRO.lead}
      </p>
      {near ? (
        <Suspense fallback={<TeamGrid />}>
          <TeamLanyard items={BADGES} labels={LANYARD.labels} />
        </Suspense>
      ) : (
        <TeamGrid />
      )}
    </Section>
  );
}
