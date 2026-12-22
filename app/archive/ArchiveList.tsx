import Link from "next/link";
import type { ArchiveEntry } from "./entries";

export default function ArchiveList({ entries }: { entries: ArchiveEntry[] }) {
  return (
    <ul className="archive-list">
      {entries.map(entry => {
        const direct = entry.url && !entry.description && !entry.photos.length;
        const summary = entry.summary || entry.description?.split("\n")[0] || entry.category;
        return (
          <li key={entry.slug} className="archive-row">
            <div>
              <h2>
                {direct ? (
                  <a className="archive-item" href={entry.url} target="_blank" rel="noopener noreferrer">
                    {entry.title}
                    <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                      <path d="M2 14 14 2M3 2h11v11" />
                    </svg>
                  </a>
                ) : (
                  <Link className="archive-item" href={"/archive/" + encodeURIComponent(entry.slug)}>{entry.title}</Link>
                )}
              </h2>
              {summary && <p className="archive-item-info">{summary}</p>}
            </div>
            {entry.date && <time dateTime={entry.date}>{entry.date.slice(0, 4)}</time>}
          </li>
        );
      })}
    </ul>
  );
}
