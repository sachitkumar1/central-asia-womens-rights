import type { Metadata, Viewport } from "next";
import { Spectral, Ysabeau_Office } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SITE } from "@/lib/site";
import "./globals.css";

// Latin glyphs are preloaded; Cyrillic and extended Latin (only the countries' own names use them)
// load on demand from a second instance that sits next in the font stack.
const spectral = Spectral({
  variable: "--font-spectral",
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  display: "swap",
});
const spectralExt = Spectral({
  variable: "--font-spectral-ext",
  subsets: ["cyrillic", "cyrillic-ext", "latin-ext"],
  weight: ["300"],
  style: ["normal"],
  display: "swap",
  preload: false,
});

const ysabeau = Ysabeau_Office({
  variable: "--font-ysabeau",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: `%s | ${SITE.title}` },
  description: SITE.description,
  openGraph: {
    type: "website",
    siteName: SITE.title,
    title: SITE.title,
    description: SITE.description,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description },
};

export const viewport: Viewport = {
  themeColor: "#121a33",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${spectral.variable} ${spectralExt.variable} ${ysabeau.variable}`} suppressHydrationWarning>
      <body>
        {/* Marks that scripts run, so motion-only start states never hide content without JS. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
        <a className="skip-link" href="#main">
          Skip to the story
        </a>
        <SmoothScroll />
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
