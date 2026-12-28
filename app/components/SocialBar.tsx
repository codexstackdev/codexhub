"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";

export default function SocialBar() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return null;

  return (
    <Script
      id="social-bar"
      src="https://bellnewyork.org/14/49b41c27870256004162b0201bc6b8c4"
      strategy="afterInteractive"
      data-cfasync="false"
    />
  );
}