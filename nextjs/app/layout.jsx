import "@fontsource-variable/inter";
import "./globals.css";
import "./archive.css";
import { fontVariables } from "./fonts.js";
import ArchiveShell from "./components/shell/ArchiveShell.jsx";

export const metadata = {
  // Absolute base for the og:image and twitter:image that app/opengraph-image.png and app/twitter-image.png generate.
  metadataBase: new URL("https://tdm155ai-week-4.vercel.app"),
  openGraph: { title: "The Twelve-CD Archive · TDM 155AI", description: "Anna Clara Silva Hofstadler's TDM 155AI work, weeks 1–12, as twelve albums on a shelf.", siteName: "The Twelve-CD Archive", type: "website" },
  twitter: { card: "summary_large_image", title: "The Twelve-CD Archive · TDM 155AI" },
  title: { default: "The Twelve-CD Archive · TDM 155AI", template: "%s · The Twelve-CD Archive" },
  description: "Anna Clara Silva Hofstadler's TDM 155AI work, weeks 1–12, as twelve albums on a shelf: archives, a faces game, a music video and the tools behind it, agents, musical gloves, games, and HumanTest.",
};

export const viewport = {
  colorScheme: "dark",
  themeColor: "#17110d",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <ArchiveShell>{children}</ArchiveShell>
      </body>
    </html>
  );
}
