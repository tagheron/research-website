// Preserve links to the original preview now that Perch ships as a disk image.
export function GET() {
  return new Response(null, {
    status: 308,
    headers: { Location: "/downloads/Perch.dmg" },
  });
}
