import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/archive/relay", destination: "/archive/shelf", permanent: false },
      { source: "/demos/relay.html", destination: "/demos/shelf.html", permanent: false },
      { source: "/downloads/Relay.dmg", destination: "/downloads/Shelf.dmg", permanent: false },
      { source: "/archive-previews/relay.webp", destination: "/archive-previews/shelf.webp", permanent: false },
      { source: "/archive-previews/relay-480.webp", destination: "/archive-previews/shelf-480.webp", permanent: false },
      { source: "/archive-previews/relay-960.webp", destination: "/archive-previews/shelf-960.webp", permanent: false },
      { source: "/archive/skip", destination: "/archive/pad", permanent: false },
      { source: "/demos/skip.html", destination: "/demos/pad.html", permanent: false },
      { source: "/downloads/Skip.dmg", destination: "/downloads/Pad.dmg", permanent: false },
      { source: "/archive-previews/skip.webp", destination: "/archive-previews/pad.webp", permanent: false },
      { source: "/archive-previews/skip-480.webp", destination: "/archive-previews/pad-480.webp", permanent: false },
      { source: "/archive-previews/skip-960.webp", destination: "/archive-previews/pad-960.webp", permanent: false },
    ];
  },
  /* config options here */
};

export default nextConfig;
