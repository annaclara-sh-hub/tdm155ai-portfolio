import "@fontsource-variable/inter";
import "./globals.css";

export const metadata = {
  // Absolute base for the og:image and twitter:image that app/opengraph-image.png and app/twitter-image.png generate.
  metadataBase: new URL("https://tdm155ai-week-4.vercel.app"),
  openGraph: { title: "TDM 155AI Portfolio", description: "Anna Clara Silva Hofstadler's TDM 155AI work, weeks 1–12.", siteName: "TDM 155AI Portfolio", type: "website" },
  twitter: { card: "summary_large_image", title: "TDM 155AI Portfolio" },
  title: { default: "TDM 155AI Portfolio", template: "%s · TDM 155AI Portfolio" },
  description: "Anna Clara Silva Hofstadler's TDM 155AI work, weeks 1–12: archives, a faces game, research, skills, a music video, agents, musical gloves, an NFC alarm, and HumanTest.",
};

// Dark always: this site forces dark mode. Print pages are always light.
export const viewport = {
  colorScheme: "dark",
  themeColor: "#121412",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        {children}
      </body>
    </html>
  );
}
