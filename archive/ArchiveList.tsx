import Link from "next/link";
import { lstatSync } from "node:fs";
import { join } from "node:path";
import ArchiveFilters from "@/archive/ArchiveFilters";
import type { ArchiveEntry } from "@/app/archive/entries";

const downloadPath = "/downloads/Arc-Hive.dmg";
const titleStyle = { textDecoration: "none" };

function ArcHive({ size }: { size: number }) {
  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
        <h2>
          <a className="archive-item" style={titleStyle} href={downloadPath} download="Arc-Hive.dmg" title="Download Arc Hive for Mac">
            Arc Hive
          </a>
        </h2>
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
          {" · "}DMG · {(size / 1_000_000).toFixed(1)} MB
        </span>
      </p>
      <div className="archive-entry-meta" style={{ marginTop: 5 }}>
        Apple silicon · macOS 13 or later
      </div>
    </div>
  );
}

function Project({ entry }: { entry: ArchiveEntry }) {
  const direct = entry.url && !entry.description && !entry.photos.length;
  const summary = entry.summary || entry.description?.split("\n")[0] || entry.category;
  return (
    <>
      <div>
        <h2>
          {direct && entry.url?.startsWith("/") ? (
            <Link className="archive-item" style={titleStyle} prefetch={false} href={entry.url}>
              {entry.title}
            </Link>
          ) : direct ? (
            <a className="archive-item" style={titleStyle} href={entry.url} target="_blank" rel="noopener noreferrer">
              {entry.title}
              <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
                <path d="M2 14 14 2M3 2h11v11" />
              </svg>
            </a>
          ) : (
            <Link className="archive-item" style={titleStyle} href={"/archive/" + encodeURIComponent(entry.slug)}>{entry.title}</Link>
          )}
        </h2>
        {summary && <p className="archive-item-info">{summary}</p>}
      </div>
      {entry.date && <time dateTime={entry.date}>{entry.date.slice(0, 4)}</time>}
    </>
  );
}

export default function ArchiveList({ entries }: { entries: ArchiveEntry[] }) {
  const projects = entries.map(entry => ({
    id: entry.slug,
    subject: entry.slug === "battery-dashboard" ? "Energy" : entry.category,
    content: <Project entry={entry} />,
  }));
  const diskImage = lstatSync(join(process.cwd(), "public", downloadPath), { throwIfNoEntry: false });
  if (diskImage?.isFile() && diskImage.size > 0) {
    projects.push({
      id: "arc-hive",
      subject: "Photography",
      content: <ArcHive size={diskImage.size} />,
    });
  }
  return <ArchiveFilters projects={projects} />;
}
