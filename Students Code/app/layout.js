import { Outfit } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "sonner";
import AppProviders from "@/components/providers/AppProviders";
import GoogleAnalytics from "@/components/analytics/GoogleAnalytics";

/* Netflix Sans isn't licensed for public use — Outfit is the closest
   geometric neo-grotesque available via Google Fonts for the full site. */
const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  adjustFontFallback: true,
});

export const metadata = {
  title: "CiaoNest Pakistan — Find Your Perfect Home Near Campus",
  description:
    "Pakistan's most trusted student accommodation platform. Discover verified hostels, apartments, and rooms near your university with AI-powered recommendations.",
  keywords: [
    "CiaoNest",
    "student housing",
    "hostel",
    "Pakistan",
    "university accommodation",
    "student accommodation",
    "verified listings",
  ],
  authors: [{ name: "CiaoNest Pakistan" }],
  openGraph: {
    title: "CiaoNest Pakistan — Find Your Perfect Home Near Campus",
    description: "Pakistan's most trusted student accommodation platform.",
    type: "website",
  },
  other: {
    google: "notranslate",
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png" }],
    shortcut: [{ url: "/icon.png", type: "image/png" }],
    apple: [{ url: "/icon.png", type: "image/png" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      translate="no"
      suppressHydrationWarning
      className={outfit.variable}
    >
      <head>
        <GoogleAnalytics />
      </head>
      <body
        suppressHydrationWarning
        className={`${outfit.className} antialiased bg-white text-foreground overflow-x-clip`}
      >
        <AppProviders>
          {children}
          <Toaster />
          <Sonner position="bottom-right" richColors closeButton />
        </AppProviders>
      </body>
    </html>
  );
}
