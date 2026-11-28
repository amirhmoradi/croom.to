import type { Metadata, Viewport } from "next";
import "@fontsource-variable/lexend";
import "./globals.css";
import { AUTHOR, BRAND } from "@/lib/brand";
import { LANGUAGE_ALTERNATES, ogImage, SITE_META, SITE_URL } from "@/lib/site-meta";

export const viewport: Viewport = {
  themeColor: "#001636",
};

// The root (x-default): English, for everyone. The visitor's language is
// applied after mount; /fr /de /ja… force theirs from the HTML itself.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_META.en.title,
  description: SITE_META.en.description,
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  keywords: [
    "conference room system",
    "meeting room",
    "Raspberry Pi",
    "Zoom Rooms alternative",
    "Google Meet hardware",
    "room booking",
    "door sign",
    "open source",
    BRAND,
  ],
  applicationName: BRAND,
  authors: [{ name: AUTHOR.name, url: AUTHOR.url }],
  creator: AUTHOR.name,
  publisher: BRAND,
  robots: { index: true, follow: true },
  appleWebApp: { title: BRAND, statusBarStyle: "black-translucent" },
  alternates: { canonical: "/", languages: LANGUAGE_ALTERNATES },
  openGraph: {
    images: [ogImage("en")],
    type: "website",
    siteName: BRAND,
    locale: SITE_META.en.ogLocale,
    url: SITE_URL,
    title: SITE_META.en.ogTitle,
    description: SITE_META.en.description,
  },
  // Pages with no "twitter" block inherit the large image; X takes the title,
  // description and image from the Open Graph tags.
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* flex-col: without it, on a tall screen, the footer rose up against
          the content and left empty space below it. */}
      <body className="flex min-h-dvh flex-col overflow-x-clip bg-paper px-4 font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
