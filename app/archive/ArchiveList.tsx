import Link from "next/link";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import type { ArchiveEntry } from "./entries";

const downloadPath = "/downloads/Arc-Hive.dmg";

export default function ArchiveList({ entries }: { entries: ArchiveEntry[] }) {
  const diskImage = lstatSync(join(process.cwd(), "public", downloadPath), { throwIfNoEntry: false });
  return (
    <ul className="archive-list">
      {diskImage?.isFile() && diskImage.size > 0 && (
        <li className="archive-row">
          <div style={{ width: "100%" }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
              <h2>Arc Hive</h2>
              <span className="archive-entry-meta">v0.5.3</span>
            </div>
            <p className="archive-item-info">Browse photos by date and location, right on your Mac.</p>
            <p>
              <a className="archive-item" href={downloadPath} download="Arc-Hive.dmg">
                Download for Mac
                <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M8 1v10m-4-4 4 4 4-4M2 11v3h12v-3" />
                </svg>
              </a>
              <span className="archive-entry-meta">
                {" · "}DMG · {(diskImage.size / 1_000_000).toFixed(1)} MB
              </span>
            </p>
            <div className="archive-entry-meta" style={{ marginTop: 5 }}>
              Apple silicon · macOS 13 or later
              <details style={{ marginTop: 4 }}>
                <summary style={{ cursor: "pointer", width: "fit-content" }}>Installation help</summary>
                <p>Open the DMG and drag Arc Hive into Applications.</p>
                <p>
                  This version hasn’t been notarized by Apple, so macOS may block it on first launch.{" "}
                  <a href="https://support.apple.com/en-us/102445" target="_blank" rel="noopener noreferrer">Read Apple’s guide</a>
                </p>
              </details>
            </div>
          </div>
        </li>
      )}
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
