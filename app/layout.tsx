import type { Metadata } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
import { Suspense } from "react";
import SignOutButton from "@/components/SignOutButton";
import ThemeToggle from "@/components/ThemeToggle";
import Wordmark from "@/components/Wordmark";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const serif = Source_Serif_4({
  variable: "--font-serif",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Reading List",
    template: "%s · Reading List",
  },
  description: "A small personal reading list for books.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${geistSans.variable} ${serif.variable} h-full antialiased`}
    >
      <head>
        {/* Runs before first paint: saved theme cookie, else the system setting.
            Same rule (and cookie name `theme`) as ThemeToggle.tsx: keep the two in sync. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var m=document.cookie.match(/(?:^|; )theme=(light|dark)/);var t=m?m[1]:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <header className="border-b border-rule">
          <div className="mx-auto flex w-full max-w-[680px] items-center justify-between gap-4 px-5 py-6 sm:px-0">
            <Wordmark />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Suspense fallback={null}>
                <SignOutButton />
              </Suspense>
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[680px] flex-1 px-5 py-12 sm:px-0">
          {children}
        </main>
      </body>
    </html>
  );
}
