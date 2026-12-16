"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import { useLanding } from "./landing-shell";
import { projects } from "./projects";
import { FILL, NUDGE, NUDGE_STAGGER, ROW_DROP, ROW_STAGGER } from "./prompt-timing";

/**
 * The work list. Hovering a project (mouse only) fills it and makes it the
 * active project for the rest of the page; clicking one with a page opens it.
 *
 * The hover zone is the whole list, as wide as its widest project (plus the
 * fill's padding) and with no dead gaps: the pointer's height alone picks
 * the row, split at the midpoints between rows. So moving from one project
 * toward the next, even diagonally past a short name, never drops the hover.
 */
export function ProjectList() {
  const { hovered, page, hoverProject, leaveProjects } = useLanding();
  const router = useRouter();

  // A click anywhere in the hover zone opens the hovered project's page (if
  // it has one), matching the generous hover. Links handle their own clicks.
  function open(e: MouseEvent<HTMLUListElement>) {
    if ((e.target as Element).closest("a")) return;
    const slug = projects.find((p) => p.name === hovered)?.slug;
    if (slug) router.push(`/work/${slug}`);
  }

  function pickRow(e: PointerEvent<HTMLUListElement>) {
    if (e.pointerType !== "mouse") return;
    const rows = [...e.currentTarget.children] as HTMLElement[];
    let i = 0;
    while (i < rows.length - 1) {
      const here = rows[i].getBoundingClientRect();
      const next = rows[i + 1].getBoundingClientRect();
      if (e.clientY < (here.bottom + next.top) / 2) break;
      i++;
    }
    if (projects[i].name !== hovered) hoverProject(projects[i].name, rows[i]);
  }

  return (
    <ul
      inert={page !== null} // hidden on project pages
      onPointerMove={pickRow}
      onPointerLeave={leaveProjects}
      onClick={open}
      className="ml-[22px] flex w-fit flex-col gap-2 pr-2 text-2xl/[1.06] font-medium text-muted transition-colors duration-(--dim) ease-out dimmed:text-ink night:text-mist night:dimmed:text-white"
    >
      {projects.map(({ name, slug }, i) => {
        const active = hovered === name;
        return (
          <li
            key={name}
            // A small indent push that runs down the list while the prompt shows
            className="motion-reduce:animate-none prompting:animate-[nudge_var(--nudge)_ease-in-out_both]"
            style={
              {
                "--nudge": `${NUDGE}ms`,
                animationDelay: `${i * NUDGE_STAGGER}ms`,
              } as CSSProperties
            }
          >
            {/* Drops out on a project page, each row a beat after the one above */}
            <span
              className="relative block w-fit transition-[opacity,filter,translate] duration-300 ease-out project:translate-y-4 project:opacity-0 project:blur-[2px] project:ease-in"
              style={{
                transitionDuration: page ? `${ROW_DROP}ms` : undefined,
                transitionDelay: `${page ? i * ROW_STAGGER : 200 + i * ROW_STAGGER}ms`,
              }}
            >
              {/* Fill: 4px of padding each side, so the text sits 4px in */}
              <span
                aria-hidden
                className={`absolute inset-y-0 left-0 -right-2 rounded-[8px] bg-chip night:bg-white/10 transition-opacity ${active ? "opacity-100" : "opacity-0"}`}
                style={{ transitionDuration: `${FILL}ms` }}
              />
              <span
                className={`relative block transition-[color,translate] ${active ? "translate-x-1 text-ink night:text-white" : ""}`}
                style={{ transitionDuration: `${FILL}ms` }}
              >
                {slug ? (
                  <Link href={`/work/${slug}`} className="outline-none">
                    {name}
                  </Link>
                ) : (
                  name
                )}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
