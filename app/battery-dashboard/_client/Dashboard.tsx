"use client";

import { useEffect, useRef } from "react";
import { battery } from "./battery-engine.js";
import { makeFeed } from "./transport.js";
import seed from "./data.json";

export default function Dashboard() {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const controller = new AbortController();
    const view = battery(element, seed, makeFeed(controller.signal));
    return () => {
      controller.abort();
      view.destroy();
    };
  }, []);

  return <div ref={host} id="bf" aria-label="Battery Finance" role="region" />;
}
