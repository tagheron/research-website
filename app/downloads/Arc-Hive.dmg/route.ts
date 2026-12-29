// A relative Location keeps previews and custom domains on the same host.
export function GET() {
  return new Response(null, {
    status: 308,
    headers: { Location: "/downloads/Memories.dmg" },
  });
}
