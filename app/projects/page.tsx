import { redirect } from "next/navigation";

// Retain the old public address so bookmarks and previously shared links work.
export default function ProjectsPage() {
  redirect("/archive");
}
