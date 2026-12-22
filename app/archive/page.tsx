import type { Metadata } from "next";
import Link from "next/link";
import ArchiveList from "./ArchiveList";
import { getArchiveEntries } from "./entries";

export const metadata: Metadata = { title: "Project Archive", description: "Technical projects by Theo Heron." };
export const dynamic = "force-static";

export default function ArchivePage() {
  return (
    <main className="site-page archive-index">
      <header className="archive-header">
        <h1>Project Archive</h1>
        <Link className="back-link" href="/">← Theo Heron</Link>
      </header>
      <ArchiveList entries={getArchiveEntries()} />
    </main>
  );
}
