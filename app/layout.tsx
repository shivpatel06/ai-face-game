import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/spectral/latin-500.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AI Face Game", template: "%s · AI Face Game" },
  description:
    "Can you spot an AI face? Judge portraits on their own or side by side.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <header className="mast">
          <Link href="/" className="brand">
            <span className="mark" aria-hidden="true" />
            AI Face Game
          </Link>
          <nav
            aria-label="Main navigation"
            className="flex items-center gap-5 sm:gap-8"
          >
            <Link href="/research">Research</Link>
            <Link href="/credits">Credits</Link>
          </nav>
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
