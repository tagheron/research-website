import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import PhotoGallery from "../../projects/PhotoGallery";
import { getArchiveEntries } from "../entries";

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
  if (entry.slug === "battery-dashboard") redirect("/battery-dashboard");
  return (
    <main className="site-page archive-detail">
      <header className="archive-header">
        <Link className="back-link" href="/archive">← Project Archive</Link>
        <h1>{entry.title}</h1>
        <p className="archive-entry-meta">{[entry.category, entry.location, entry.date].filter(Boolean).join(" · ")}</p>
      </header>
      {(entry.description || entry.summary) && <p className="archive-description">{entry.description || entry.summary}</p>}
      {entry.url && <a href={entry.url} target="_blank" rel="noopener noreferrer">Open website <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2 14 14 2M3 2h11v11"/></svg></a>}
      <PhotoGallery title={entry.title} photos={entry.photos} />
    </main>
  );
}
