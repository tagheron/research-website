import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PhotoGallery from "../../projects/PhotoGallery";
import { archiveSubjects, getArchiveEntries } from "../entries";
import "@/archive/project-media.css";

/* eslint-disable @next/next/no-img-element */

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return getArchiveEntries().map(entry => ({ slug: entry.slug }));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = getArchiveEntries().find(item => item.slug === slug);
  return entry ? { title: entry.title, description: entry.description || entry.summary || undefined } : {};
}

export default async function ArchiveEntryPage({ params }: Props) {
  const { slug } = await params;
  const entry = getArchiveEntries().find(item => item.slug === slug);
  if (!entry) notFound();
  const download = entry.download;
  const action = entry.slug === "battery-dashboard" ? "Open dashboard" : "Open website";
  return (
    <main className="site-page archive-detail">
      <header className="archive-header archive-detail-brand">
        <Link className="archive-brand-title" href="/archive">Project Archive</Link>
        <Link className="back-link" href="/">← Theo Heron</Link>
      </header>
      <Link className="archive-detail-back" href="/archive">← All projects</Link>
      <p className="archive-detail-category">{archiveSubjects(entry).join(" · ")}</p>
      <h1>{entry.title}</h1>
      {(entry.description || entry.summary) && <p className="archive-description">{entry.description || entry.summary}</p>}
      {(entry.url || download || (entry.slug === "dynamics" && entry.demo)) && (
        <div className="archive-detail-actions">
          {entry.slug === "dynamics" && entry.demo && (
            <a href={entry.demo} target="_blank" rel="noopener noreferrer">Open library ↗︎</a>
          )}
          {entry.url && (entry.url.startsWith("/") ? (
            <Link href={entry.url} prefetch={false}>{action} ↗</Link>
          ) : (
            <a href={entry.url} target="_blank" rel="noopener noreferrer">{action} ↗</a>
          ))}
          {download && (
            <>
              <a href={download.path} download={download.filename}>Download for Mac ↓</a>
              <span className="archive-entry-meta">{download.format} · {(download.size / 1_000_000).toFixed(1)} MB</span>
            </>
          )}
        </div>
      )}
      {download && <p className="archive-entry-meta">{download.requirements}{entry.version && " · v" + entry.version}</p>}
      {download?.installation && <p className="archive-entry-meta">{download.installation}</p>}
      {entry.demo ? (
        <figure className="archive-detail-preview">
          <div className={entry.slug === "dynamics" ? "archive-demo archive-dynamics" : entry.slug === "memories" ? "archive-demo archive-places" : entry.slug === "tally" ? "archive-demo archive-tally" : "archive-demo"}>
            <iframe
              {...(entry.slug === "memories" ? { "aria-label": "Memories interactive demo" } : { title: entry.title + " interactive demo" })}
              src={entry.demo}
              allow={entry.slug === "tally" ? "clipboard-write" : undefined}
              sandbox={entry.slug === "dynamics" ? "allow-scripts allow-downloads allow-forms" : "allow-scripts"}
              referrerPolicy="no-referrer"
              aria-describedby="archive-demo-note"
            />
          </div>
          <figcaption id="archive-demo-note" className="archive-demo-note">
            {entry.slug === "dynamics" ? (
              <>This preview uses sample papers and resets on reload.{" "}
              <a href={entry.demo} target="_blank" rel="noopener noreferrer">Open your library in a new tab</a>
              {" "}to keep your work in this browser. Your library starts empty.</>
            ) : entry.slug === "memories" ? (
              <>Interactive demo · Drag the map or open a photo stack. This sample library resets when you reload.</>
            ) : entry.slug === "tally" ? (
              <>Interactive demo · Change 14.7, select a unit or click ƒx to see the equation.{" "}
              <a href={entry.demo} target="_blank" rel="noopener noreferrer">Open full demo</a></>
            ) : (
              <>Interactive demo · Sample files only. {({
                cabinet: "Search for Dunes in Drives, then try a blocked eject or compare destinations in Space plan.",
                perch: "Turn on Context groups, then switch the active app to see its group appear first.",
                convert: "Click Recording.wav and choose Convert, or try reordering files in Combine to PDF.",
                shelf: "Click the bookmark in the menu bar. Open Transit atlas and read Station labels, or try Session handoff in Formats.",
                pad: "Click the couch icon to open Pad. Drag a sample file into the tray, then drag the group into Project.",
              } as Record<string, string>)[entry.slug]}{" "}
              <a href={entry.demo} target="_blank" rel="noopener noreferrer">Open full demo</a></>
            )}
          </figcaption>
        </figure>
      ) : entry.preview && (
        <figure className="archive-detail-preview">
          <img src={entry.preview.src} alt={entry.preview.alt} width={entry.preview.width} height={entry.preview.height} />
        </figure>
      )}
      <PhotoGallery title={entry.title} photos={entry.photos} />
    </main>
  );
}
