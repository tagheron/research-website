"use client";

import { useState, type ReactNode } from "react";
import styles from "./archive-filters.module.css";

type Project = { id: string; subject: string; content: ReactNode };

export default function ArchiveFilters({ projects }: { projects: Project[] }) {
  const [checked, setChecked] = useState<string[]>([]);
  const subjects = Array.from(new Set(projects.map(project => project.subject)));
  const visible = projects.filter(project => !checked.length || checked.includes(project.subject));

  return (
    <>
      {subjects.length > 1 && (
        <fieldset className={styles.filters} aria-label="Filter projects by subject">
          {subjects.map(subject => (
            <label key={subject}>
              <input
                type="checkbox"
                autoComplete="off"
                value={subject}
                checked={checked.includes(subject)}
                onChange={event => {
                  const selected = event.currentTarget.checked;
                  setChecked(previous => selected
                    ? [...previous, subject]
                    : previous.filter(item => item !== subject));
                }}
              />
              {subject}
            </label>
          ))}
        </fieldset>
      )}
      <ul className="archive-list" aria-live="polite" aria-relevant="additions removals">
        {visible.map(({ id, content }) => (
          <li key={id} className="archive-row">{content}</li>
        ))}
      </ul>
    </>
  );
}
