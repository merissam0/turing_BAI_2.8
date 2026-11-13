import type { Metadata } from "next";
import { Geist, Source_Serif_4 } from "next/font/google";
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
      className={`${geistSans.variable} ${serif.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b border-rule">
          <div className="mx-auto w-full max-w-[680px] px-5 py-6 sm:px-0">
            <Wordmark />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[680px] flex-1 px-5 py-12 sm:px-0">
          {children}
        </main>
      </body>
    </html>
  );
}
