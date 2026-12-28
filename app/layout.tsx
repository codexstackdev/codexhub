import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "./components/theme-provider";
import DisableDevtools from "./components/DisableDevTools";
import { Suspense } from "react";
import SocialBar from "./components/SocialBar";

const geistSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CodexHub",
  description:
    "CodexHub is a home for streaming apps, social tools and handy utilities. Browse the collection, see what each app does and download what you need.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {process.env.NODE_ENV !== "development" && <DisableDevtools />}
          {children}
          <Suspense fallback={null}>
            <SocialBar />
          </Suspense>
        </ThemeProvider>
      </body>
    </html>
  );
}
