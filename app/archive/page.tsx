import type { Metadata } from "next";
import Link from "next/link";
import ArchiveList from "./ArchiveList";
import { archiveSubjects, getArchiveEntries } from "./entries";
import styles from "@/archive/compact.module.css";

export const metadata: Metadata = { title: "Project Archive", description: "Technical projects by Theo Heron." };
export const dynamic = "force-static";

export default function ArchivePage() {
  const entries = getArchiveEntries().map(entry => ({
    slug: entry.slug,
    title: entry.title,
    href: "/archive/" + encodeURIComponent(entry.slug),
    subject: archiveSubjects(entry).join(" · "),
    summary: entry.summary || entry.description?.split("\n")[0],
    platform: [entry.platform, entry.version && "v" + entry.version].filter(Boolean).join(" · "),
    date: entry.date,
    version: entry.version,
    demo: entry.demo,
    image: entry.preview || entry.photos[0],
    srcSet: entry.preview?.cardSrcSet,
  }));

  return (
    <main className={styles.index} data-archive-layout="cards-perch-v1">
      <header className={styles.header}>
        <h1>Project Archive</h1>
        <Link href="/">← Theo Heron</Link>
        <a className={styles.jump} href="#toolsTitle">More menu bar tools ↓</a>
      </header>
      <ArchiveList entries={entries} />
    </main>
  );
}
