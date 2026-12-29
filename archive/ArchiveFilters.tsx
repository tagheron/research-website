"use client";

import { useState, type ReactNode } from "react";
import styles from "./archive-filters.module.css";

type Project = { id: string; subjects: string[]; content: ReactNode };

export default function ArchiveFilters({ projects }: { projects: Project[] }) {
  const [subject, setSubject] = useState<string | null>(null);
  const subjects = Array.from(new Set(projects.flatMap(project => project.subjects)));
  const visible = projects.filter(project => !subject || project.subjects.includes(subject));

  return (
    <>
      {subjects.length > 1 && (
        <nav className={styles.filters} aria-label="Project disciplines">
          <button type="button" aria-pressed={subject === null} onClick={() => setSubject(null)}>All</button>
          {subjects.map(item => (
            <button key={item} type="button" aria-pressed={subject === item} onClick={() => setSubject(item)}>
              {item}
            </button>
          ))}
        </nav>
      )}
      <ul className={styles.grid} aria-live="polite" aria-relevant="additions removals">
        {visible.map(({ id, content }) => <li key={id}>{content}</li>)}
      </ul>
    </>
  );
}
