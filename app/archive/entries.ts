import "server-only";
import { readAlbums, type Photo } from "../projects/travel";

export type ArchiveEntry = {
  slug: string;
  title: string;
  category: string;
  summary?: string;
  description?: string;
  date?: string;
  location?: string;
  url?: string;
  photos: Photo[];
};

function webUrl(value?: string) {
  try {
    const url = new URL(value || "");
    return ["https:", "http:"].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}

export function getArchiveEntries(): ArchiveEntry[] {
  const dashboard: ArchiveEntry = {
    slug: "battery-dashboard",
    title: "Battery Dashboard",
    category: "Software",
    summary: "A Streamlit app for exploring battery economics.",
    url: "https://battery-finance-dashboard-avem6lv3pgksnpkenlugeq.streamlit.app/",
    photos: [],
  };
  return [
    dashboard,
    ...readAlbums("archive").map(album => ({
      ...album, slug: "entry-" + album.id, category: album.category || "Project", url: webUrl(album.url),
    })),
  ].filter(entry => entry.url || entry.description || entry.photos.length)
    .sort((a, b) => (b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title));
}
