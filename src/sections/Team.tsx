import { useEffect, useRef, useState } from "react";
import { Section } from "../components/Section";
import type { LanyardMember } from "../components/ui/team-lanyard";
import { SECTION_IDS } from "../content/site";
import { LANYARD, SUPERVISORS, TEAM, TEAM_INTRO, slugify } from "../content/team";

type Rail = typeof import("../components/ui/team-lanyard").default;

/**
 * The lanyard rail (spring physics) is its own chunk. It is fetched once the page has loaded and gone quiet, or at
 * once if the section comes within a screen of the viewport first, and replaces the plain grid when it is ready.
 * Until then .team-wait in index.css keeps the grid out of sight and holds the rail's exact space, so nobody sees
 * one team section turn into another. No Suspense: React keeps a fallback up for ~300 ms even when the chunk is fast.
 * "failed" (the chunk didn't load) shows the grid for good.
 */
function useRail<T extends Element>() {
  const ref = useRef<T>(null);
  const [rail, setRail] = useState<Rail | "failed" | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let started = false;
    let gone = false;
    const start = () => {
      if (started || gone) return;
      started = true;
      import("../components/ui/team-lanyard").then(
        (mod) => !gone && setRail(() => mod.default),
        () => !gone && setRail("failed"),
      );
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) start();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);

    // Safari has no requestIdleCallback: a short wait after load does the same job.
    const whenQuiet = () => {
      if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 2000 });
      else setTimeout(start, 500);
    };
    if (document.readyState === "complete") whenQuiet();
    else window.addEventListener("load", whenQuiet, { once: true });

    return () => {
      gone = true;
      io.disconnect();
      window.removeEventListener("load", whenQuiet);
    };
  }, []);
  return [ref, rail] as const;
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

/** The plain grid: for visitors without JavaScript, or when the rail can't load. */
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
  const [ref, Rail] = useRail<HTMLDivElement>();
  const lead = <p className="body-lg mt-24 max-w-3xl">{TEAM_INTRO.lead}</p>;
  const caption = "body-lg mt-24 max-w-3xl";
  return (
    <Section id={SECTION_IDS.team} title={TEAM_INTRO.title} className="bg-surface-200">
      <div ref={ref}>
        {Rail === "failed" ? (
          <>
            {lead}
            <TeamGrid />
          </>
        ) : Rail ? (
          <>
            <p className={caption}>{LANYARD.labels.caption}</p>
            <Rail items={BADGES} labels={LANYARD.labels} />
          </>
        ) : (
          // Prerendered. With JavaScript: the instruction and the rail's empty space. Without: the lead and the grid.
          <>
            <p className={`team-wait-caption ${caption}`}>{LANYARD.labels.caption}</p>
            <div className="team-wait">
              <div className="team-wait-space">
                {lead}
                <TeamGrid />
              </div>
            </div>
          </>
        )}
      </div>
    </Section>
  );
}
