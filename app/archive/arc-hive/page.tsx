import { permanentRedirect } from "next/navigation";

// Keep bookmarks to the original photo project working.
export default function PreviousPhotoProject() {
  permanentRedirect("/archive/memories");
}
