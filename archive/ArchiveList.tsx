import Link from "next/link";
import ArchiveFilters from "@/archive/ArchiveFilters";
import { archiveSubjects, type ArchiveEntry } from "@/app/archive/entries";
import styles from "./archive-filters.module.css";

/* Screenshots are already rendered and sized for the archive rather than optimized at request time. */
/* eslint-disable @next/next/no-img-element */

function ProjectCard({ entry }: { entry: ArchiveEntry }) {
  const preview = entry.preview || entry.photos[0];
  const description = entry.summary || entry.description?.split("\n")[0];
  const platform = [entry.platform, entry.version ? "v" + entry.version : undefined].filter(Boolean).join(" · ");
  return (
    <article className={styles.card}>
      {preview && (
        <div className={styles.scene}>
          <img className={styles.preview} src={preview.src} srcSet={entry.preview?.cardSrcSet} sizes={entry.preview?.cardSrcSet ? "(min-width: 1000px) 250px, (min-width: 760px) 31vw, (min-width: 480px) 46vw, 92vw" : undefined} alt={preview.alt} loading="lazy" decoding="async" />
        </div>
      )}
      <div className={styles.details}>
        <div className={styles.category}>{archiveSubjects(entry).join(" · ")}</div>
        <h2 className={styles.title}>
          <Link className={styles.projectLink} href={"/archive/" + encodeURIComponent(entry.slug)}>
            {entry.title}
          </Link>
        </h2>
        {description && <p className={styles.description}>{description}</p>}
        {(platform || entry.date) && (
          <div className={styles.metadata}>
            <span>{platform}</span>
            {entry.date && <time dateTime={entry.date}>{entry.date.slice(0, 4)}</time>}
          </div>
        )}
      </div>
    </article>
  );
}

export default function ArchiveList({ entries }: { entries: ArchiveEntry[] }) {
  return <ArchiveFilters projects={entries.map(entry => ({
    id: entry.slug,
    subjects: archiveSubjects(entry),
    content: <ProjectCard entry={entry} />,
  }))} />;
}
