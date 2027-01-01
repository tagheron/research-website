"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import s from "./compact.module.css";

/* Use the archive's pre-rendered responsive images and original menu bar glyphs. */
/* eslint-disable @next/next/no-img-element */
type Project = {
  slug: string;
  title: string;
  href: string;
  subject: string;
  summary?: string;
  platform: string;
  date?: string;
  version?: string;
  demo?: string;
  image?: { src: string; alt: string };
  srcSet?: string;
};

const utilities = [
  {
    slug: "perch",
    description: "Groups of apps I often use together.",
    hint: "Choose an app from a group, or search by name.",
    icon: "data:image/png;base64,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",
  },
  {
    slug: "convert",
    description: "File conversion, compression and PDF merging.",
    hint: "Click the arrows for Convert. Drag a sample file onto them for Auto Drop.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIxOCIgdmlld0JveD0iMCAwIDIwIDE4IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIxLjkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgYXJpYS1oaWRkZW49InRydWUiPjxwYXRoIGQ9Ik0yIDUuNUgxNy41TDE0IDJNMTggMTIuNUgyLjVMNiAxNiIvPjwvc3ZnPg==",
  },
  {
    slug: "shelf",
    description: "Project summaries and reusable chat formats.",
    hint: "Open a project to read its summaries, or switch to Formats.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNNCAzLjJRNCAxIDYuMiAxaDcuNlExNiAxIDE2IDMuMnYxMi42NWMwIC45NS0uODggMS4zNi0xLjYxLjg1bC0zLjk0LTIuODNxLS40NS0uMzItLjkgMEw1LjYxIDE2LjdjLS43My41MS0xLjYxLjEwLTEuNjEtLjg1WiIvPjwvc3ZnPg==",
  },
  {
    slug: "pad",
    description: "A temporary place for files from different folders.",
    hint: "Click a sample file to add it to Pad, then drag it into Project.",
    icon: "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMHB0IiBoZWlnaHQ9IjE4cHQiIHZpZXdCb3g9IjAgMCAyMCAxOCIgZmlsbD0iYmxhY2siIGFyaWEtaGlkZGVuPSJ0cnVlIj48cGF0aCBkPSJNMi41NSA2LjE1IFY1LjUgUTIuNTUgMy4yNSA0LjggMy4yNSBIOCBROS40IDMuMjUgOS40IDQuNyBWOC45IEg0LjgyIFE0LjcyIDYuNyAyLjU1IDYuMTUgWiBNMTcuNDUgNi4xNSBWNS41IFExNy40NSAzLjI1IDE1LjIgMy4yNSBIMTIgUTEwLjYgMy4yNSAxMC42IDQuNyBWOC45IEgxNS4xOCBRMTUuMjggNi43IDE3LjQ1IDYuMTUgWiBNLjUgOC44IEExLjU4IDEuNTggMCAwIDEgMy42NiA4LjggUTMuNjYgMTAuMTUgNC45NSAxMC4xNSBIMTUuMDUgUTE2LjM0IDEwLjE1IDE2LjM0IDguOCBBMS41OCAxLjU4IDAgMCAxIDE5LjUgOC44IFYxMC45IFExOS41IDEzLjE2IDE3LjMgMTMuNDggVjE0IFExNy4zIDE0LjggMTYuNSAxNC44IEgxNS40OCBRMTQuNjggMTQuOCAxNC42OCAxNCBWMTMuNSBINS4zMiBWMTQgUTUuMzIgMTQuOCA0LjUyIDE0LjggSDMuNSBRMi43IDE0LjggMi43IDE0IFYxMy40OCBRLjUgMTMuMTYgLjUgMTAuOSBaIi8+PC9zdmc+",
  },
];

function collectTools(entries: Project[]) {
  return utilities.flatMap(tool => {
    const entry = entries.find(item => item.slug === tool.slug);
    if (!entry?.demo) return [];
    // The approved preview can be newer than the public Mac download.
    const preview = entry.slug === "convert" && ["3.5.1", "3.5.2"].includes(entry.version ?? "");
    return [{
      ...tool,
      title: entry.title,
      href: entry.href,
      demo: preview ? "/demos/convert-3.5.3.html" : entry.demo,
      note: preview ? "Preview 3.5.3 · " + tool.hint : tool.hint,
    }];
  });
}

type Tool = ReturnType<typeof collectTools>[number];
type View = { kind: "photo"; item: Project } | { kind: "demo"; item: Tool };

export default function ArchiveList({ entries }: { entries: Project[] }) {
  const tools = collectTools(entries);
  const projects = entries.filter(entry => !tools.some(tool => tool.slug === entry.slug));
  const [view, setView] = useState<View | null>(null);
  const modal = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = modal.current;
    if (view && dialog && !dialog.open) dialog.showModal();
  }, [view]);

  return (
    <>
      <ul className={s.projects} aria-label="Projects">
        {projects.map(project => (
          <li className={s.project} key={project.slug} data-project={project.slug}>
            {project.image && (
              <button type="button" aria-haspopup="dialog" className={s.enlarge}
                aria-label={"Enlarge " + project.title + " screenshot"}
                onClick={() => setView({ kind: "photo", item: project })}>
                <img src={project.image.src} alt={project.image.alt} srcSet={project.srcSet}
                  sizes={project.srcSet ? "(max-width: 760px) min(86vw, 448px), 260px" : undefined} />
              </button>
            )}
            <div className={s.details}>
              <div className={s.subject}>{project.subject}</div>
              <h2><Link href={project.href} prefetch={false}>{project.title}</Link></h2>
              {project.summary && <p>{project.summary}</p>}
              {(project.platform || project.date) && (
                <div className={s.meta}>
                  <span>{project.platform}</span>
                  {project.date && <time dateTime={project.date}>{project.date.slice(0, 4)}</time>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {tools.length > 0 && (
        <section className={s.utilities} aria-labelledby="toolsTitle">
          <h2 id="toolsTitle">Menu bar tools</h2>
          <ul className={s.tools}>
            {tools.map(tool => (
              <li key={tool.slug} data-tool={tool.slug}>
                <a href={tool.href} className={s.tool} aria-haspopup="dialog"
                  aria-label={"Open " + tool.title + " demo"} aria-describedby={"about-" + tool.slug}
                  onClick={event => {
                    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
                    event.preventDefault();
                    setView({ kind: "demo", item: tool });
                  }}>
                  <img className={s.icon} src={tool.icon} alt="" width="19" height="18" />
                  <span className={s.work}>{tool.title}</span>
                  <span id={"about-" + tool.slug} className={s.description}>{tool.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <dialog ref={modal} className={view?.kind === "photo" ? s.photo : s.demo}
        onClose={() => setView(null)} aria-label={view?.item.title}
        onClick={event => {
          if (event.target !== event.currentTarget) return;
          const rect = event.currentTarget.getBoundingClientRect();
          if (event.clientX < rect.left || event.clientX > rect.right ||
              event.clientY < rect.top || event.clientY > rect.bottom) event.currentTarget.close();
        }}>
        {view?.kind === "photo" && (
          <>
            <div className={s.caption}>
              <Link href={view.item.href} onClick={() => modal.current?.close()}>{view.item.title}</Link>
              <button type="button" aria-label="Close screenshot" className={s.closePhoto}
                onClick={() => modal.current?.close()}>×</button>
            </div>
            <button type="button" className={s.shrink} onClick={() => modal.current?.close()}
              aria-label="Return to archive">
              <img alt={view.item.image?.alt} src={view.item.image?.src} />
            </button>
          </>
        )}
        {view?.kind === "demo" && (
          <>
            <div className={s.demoHeader}>
              <div className={s.choices} role="group" aria-label="Choose demo">
                {tools.map(tool => (
                  <button type="button" key={tool.slug} aria-pressed={tool.slug === view.item.slug}
                    onClick={() => setView({ kind: "demo", item: tool })}>{tool.title}</button>
                ))}
              </div>
              <button type="button" className={s.close} aria-label="Close demo"
                onClick={() => modal.current?.close()}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor"
                  strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" /></svg>
              </button>
            </div>
            <div className={s.stage}>
              <iframe key={view.item.slug} src={view.item.demo} sandbox="allow-scripts"
                title={view.item.title + " interactive demo"} referrerPolicy="no-referrer" />
            </div>
            <div className={s.demoFooter}>
              <span aria-live="polite">{view.item.note}</span>
              <Link href={view.item.href} prefetch={false}
                onClick={() => modal.current?.close()}>Project page ↗</Link>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
