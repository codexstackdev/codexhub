"use client";

import { useEffect, useRef } from "react";

const KEY = "e4db9c43fb6e45e95ebbb3cc5a4fd805";

export default function NativeBanner() {
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = slot.current;
    if (!box) return;

    const container = document.createElement("div");
    container.id = `container-${KEY}`;

    const script = document.createElement("script");
    script.async = true;
    script.setAttribute("data-cfasync", "false");
    script.setAttribute("fetchpriority", "high");
    script.src = `https://bellnewyork.org/21/${KEY}`;

    box.append(container, script);
    return () => box.replaceChildren();
  }, []);

  return <div ref={slot} className="w-full" />;
}