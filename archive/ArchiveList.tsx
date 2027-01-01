"use client";

import { useState } from "react";
import Link from "next/link";
import s from "./compact.module.css";

/* Use the archive's pre-rendered responsive images and original menu bar glyphs. */
/* eslint-disable @next/next/no-img-element */
type Project = {
  slug: string;
  title: string;
  href: string;
  subjects: string[];
  summary?: string;
  platform?: string;
  date?: string;
  version?: string;
  demo?: string;
  image?: { src: string; alt: string };
  srcSet?: string;
};

// Convert birdhouse, Filled Lucide, ISC license in SVG. https://filledlucide.dev/icons/birdhouse/
const utilities = [
  {
    slug: "convert",
    description: "Convert files or combine them into one PDF.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCI+PHBhdGggZD0iTTE4LjE4NSAxN2gxLjgxNWExIDEgMCAxIDEgMCAyaC03djNhMSAxIDAgMSAxLTIgMHYtM2gtN2ExIDEgMCAxIDEgMC0yaDEuODE1bC0xLjM2NS04aC0xLjQ1YTEgMSAwIDAgMS0uNTgzLTEuODEybDcuODM0LTUuNjI1YTMgMyAwIDAgMSAzLjQ5OCAwbDcuODM0IDUuNjI1YTEgMSAwIDAgMS0uNTgzIDEuODEyaC0xLjQ1ek05IDEwYTMgMyAwIDEgMCA2IDAgMyAzIDAgMSAwLTYgMHoiLz48IS0tIGh0dHBzOi8vZmlsbGVkbHVjaWRlLmRldi9pY29ucy9iaXJkaG91c2UvCklTQyBMaWNlbnNlCgpDb3B5cmlnaHQgKGMpIDIwMjYgTHVjaWRlIEljb25zIGFuZCBDb250cmlidXRvcnMKQ29weXJpZ2h0IChjKSAyMDI2IExpbnVzLXNjaCAoRmlsbGVkIEx1Y2lkZSkKClBlcm1pc3Npb24gdG8gdXNlLCBjb3B5LCBtb2RpZnksIGFuZC9vciBkaXN0cmlidXRlIHRoaXMgc29mdHdhcmUgZm9yIGFueQpwdXJwb3NlIHdpdGggb3Igd2l0aG91dCBmZWUgaXMgaGVyZWJ5IGdyYW50ZWQsIHByb3ZpZGVkIHRoYXQgdGhlIGFib3ZlCmNvcHlyaWdodCBub3RpY2UgYW5kIHRoaXMgcGVybWlzc2lvbiBub3RpY2UgYXBwZWFyIGluIGFsbCBjb3BpZXMuCgpUSEUgU09GVFdBUkUgSVMgUFJPVklERUQgIkFTIElTIiBBTkQgVEhFIEFVVEhPUiBESVNDTEFJTVMgQUxMIFdBUlJBTlRJRVMKV0lUSCBSRUdBUkQgVE8gVEhJUyBTT0ZUV0FSRSBJTkNMVURJTkcgQUxMIElNUExJRUQgV0FSUkFOVElFUyBPRgpNRVJDSEFOVEFCSUxJVFkgQU5EIEZJVE5FU1MuIElOIE5PIEVWRU5UIFNIQUxMIFRIRSBBVVRIT1IgQkUgTElBQkxFIEZPUgpBTlkgU1BFQ0lBTCwgRElSRUNULCBJTkRJUkVDVCwgT1IgQ09OU0VRVUVOVElBTCBEQU1BR0VTIE9SIEFOWSBEQU1BR0VTCldIQVRTT0VWRVIgUkVTVUxUSU5HIEZST00gTE9TUyBPRiBVU0UsIERBVEEgT1IgUFJPRklUUywgV0hFVEhFUiBJTiBBTgpBQ1RJT04gT0YgQ09OVFJBQ1QsIE5FR0xJR0VOQ0UgT1IgT1RIRVIgVE9SVElPVVMgQUNUSU9OLCBBUklTSU5HIE9VVCBPRgpPUiBJTiBDT05ORUNUSU9OIFdJVEggVEhFIFVTRSBPUiBQRVJGT1JNQU5DRSBPRiBUSElTIFNPRlRXQVJFLgotLT48L3N2Zz4=",
  },
  {
    slug: "shelf",
    description: "Save project notes and chat formats.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNNCAzLjJRNCAxIDYuMiAxaDcuNlExNiAxIDE2IDMuMnYxMi42NWMwIC45NS0uODggMS4zNi0xLjYxLjg1bC0zLjk0LTIuODNxLS40NS0uMzItLjkgMEw1LjYxIDE2LjdjLS43My41MS0xLjYxLjEwLTEuNjEtLjg1WiIvPjwvc3ZnPg==",
  },
  {
    slug: "pad",
    description: "Drag files from several folders together.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNMi41NSA2LjE1IFY1LjUgUTIuNTUgMy4yNSA0LjggMy4yNSBIOCBROS40IDMuMjUgOS40IDQuNyBWOC45IEg0LjgyIFE0LjcyIDYuNyAyLjU1IDYuMTUgWiBNMTcuNDUgNi4xNSBWNS41IFExNy40NSAzLjI1IDE1LjIgMy4yNSBIMTIgUTEwLjYgMy4yNSAxMC42IDQuNyBWOC45IEgxNS4xOCBRMTUuMjggNi43IDE3LjQ1IDYuMTUgWiBNLjUgOC44IEExLjU4IDEuNTggMCAwIDEgMy42NiA4LjggUTMuNjYgMTAuMTUgNC45NSAxMC4xNSBIMTUuMDUgUTE2LjM0IDEwLjE1IDE2LjM0IDguOCBBMS41OCAxLjU4IDAgMCAxIDE5LjUgOC44IFYxMC45IFExOS41IDEzLjE2IDE3LjMgMTMuNDggVjE0IFExNy4zIDE0LjggMTYuNSAxNC44IEgxNS40OCBRMTQuNjggMTQuOCAxNC42OCAxNCBWMTMuNSBINS4zMiBWMTQgUTUuMzIgMTQuOCA0LjUyIDE0LjggSDMuNSBRMi43IDE0LjggMi43IDE0IFYxMy40OCBRLjUgMTMuMTYgLjUgMTAuOSBaIi8+PC9zdmc+",
  },
  {
    slug: "tally",
    description: "Calculate and convert units from the menu bar.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJibGFjayIgc3Ryb2tlLXdpZHRoPSIyLjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PHBhdGggZD0iTTQgNHYxNk05LjMgNHYxNk0xNC43IDR2MTZNMjAgNHYxNk0xIDE2LjQgMjMgNy42Ii8+PC9zdmc+",
  },
];

const featured = ["battery-dashboard", "memories", "cabinet", "perch"];
const captions: Record<string, string> = {
  "battery-dashboard": "Compare material prices and costs across battery chemistries.",
  memories: "Explore your photos by date or find them on a map.",
  cabinet: "Find files on offline drives and see what takes up space.",
  perch: "Open a group of apps with one click in the menu bar.",
};

const orders = [
  { value: "default", label: "Original order", short: "Sort" },
  { value: "asc", label: "Name A–Z", short: "A–Z" },
  { value: "desc", label: "Name Z–A", short: "Z–A" },
];

export default function ArchiveList({ entries }: { entries: Project[] }) {
  const [filter, setFilter] = useState("");
  const [order, setOrder] = useState("default");
  const subjects = Array.from(new Set(entries.flatMap(entry => entry.subjects)));
  const visible = entries.filter(entry => !filter || entry.subjects.includes(filter));
  const tools = utilities.flatMap(tool => {
    const entry = visible.find(item => item.slug === tool.slug);
    return entry ? [{ ...entry, ...tool }] : [];
  });
  const main = featured.flatMap(slug => visible.filter(item => item.slug === slug));
  const rest = visible.filter(entry =>
    !featured.includes(entry.slug) && !tools.some(tool => tool.slug === entry.slug)
  );
  const projects = [...main, ...rest];
  if (order !== "default") {
    const compare = (a: Project, b: Project) =>
      a.title.localeCompare(b.title, "en", { numeric: true }) * (order === "asc" ? 1 : -1);
    projects.sort(compare);
    tools.sort(compare);
  }
  return (
    <div className={s.collection}>
      <div className={s.controls}>
        <div className={s.subjects} role="group" aria-label="Filter projects by category">
          {["", ...subjects].map(subject => (
            <button key={subject} type="button" aria-pressed={subject === filter}
              data-filter={subject} onClick={() => setFilter(subject)}>
              {subject || "All"}
            </button>
          ))}
        </div>
        <label className={s.sort} title="Sort projects">
          <span aria-hidden="true" data-order="">{orders.find(item => item.value === order)?.short}</span>
          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path d="M4.5 13V3L1.7 5.8M4.5 3l2.8 2.8M11.5 3v10l-2.8-2.8m2.8 2.8 2.8-2.8"
              stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <select aria-label="Sort projects" value={order} onChange={event => setOrder(event.target.value)}>
            {orders.map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
          </select>
        </label>
      </div>
      <span className={s.notice} role="status" data-status="">
        {visible.length} {visible.length === 1 ? "project" : "projects"}{filter && " in " + filter}
      </span>
      {tools.length > 0 && <a className={s.jump} href="#toolsTitle">More menu bar tools ↓</a>}
      {projects.length > 0 && (
        <ul className={s.projects} aria-label="Projects">
          {projects.map(project => (
            <li key={project.slug} data-project={project.slug} data-topics={project.subjects.join("|")}>
              <Link href={project.href} className={s.card} prefetch={false}
                aria-label={project.title} aria-describedby={"about-" + project.slug}>
                {project.image && (
                  <span className={s.art}>
                    <img src={project.image.src} alt="" srcSet={project.srcSet}
                      sizes={project.srcSet ? "(max-width: 579px) 89vw, (max-width: 1019px) 43vw, (max-width: 1240px) 22vw, 273px" : undefined} />
                  </span>
                )}
                <div className={s.caption} id={"about-" + project.slug}>
                  <span className={s.category}>{project.subjects.join(" · ")}</span>
                  <h2 className={s.name}>{project.title}</h2>
                  <span className={s.summary}>
                    {captions[project.slug] ?? project.summary ?? project.subjects.join(" · ")}
                  </span>
                  {(project.platform || project.version || project.date) && (
                    <span className={s.meta}>
                      <span>{[project.platform, project.version && "v" + project.version].filter(Boolean).join(" · ")}</span>
                      {project.date && <span>{project.date}</span>}
                    </span>
                  )}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {tools.length > 0 && (
        <section className={s.utilities} aria-labelledby="toolsTitle">
          <h2 id="toolsTitle">More menu bar tools</h2>
          <ul className={s.tools} data-menu-tools="cards" data-menu-style="minimal">
            {tools.map(tool => (
              <li key={tool.slug} data-tool={tool.slug} data-topics={tool.subjects.join("|")}>
                <Link href={tool.href} className={s.tool} prefetch={false}
                  aria-label={tool.title} aria-describedby={"about-" + tool.slug}>
                  <img className={s.icon} src={tool.icon} alt="" width="22" height="22" />
                  <div className={s.text}>
                    <div className={s.toolHeader}>
                      <h3 className={s.name}>{tool.title}</h3>
                      {tool.version && <span className={s.version}>v{tool.version}</span>}
                    </div>
                    <span className={s.summary} id={"about-" + tool.slug}>{tool.description}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
