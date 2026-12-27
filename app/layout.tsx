import type { Metadata, Viewport } from "next";
import { DM_Mono, Host_Grotesk } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { IntroPreloaderProvider } from "@/components/providers/IntroPreloaderProvider";
import { ContactModalProvider } from "@/components/providers/ContactModalProvider";
import PreloaderCurtain from "@/components/ui/PreloaderCurtain";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import ContactModal from "@/components/ui/ContactModal";
import { INTRO_SEEN_STORAGE_KEY } from "@/lib/constants";

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-host-grotesk",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400"],
  variable: "--font-dm-mono",
});

const POSTER_READY_BOOTSTRAP = `(function(){var r;window.posterReady=new Promise(function(resolve){r=resolve;});window.__resolvePosterReady=function(){if(r){r();r=null;}};var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;var hasHash=Boolean(window.location.hash&&window.location.hash.length>1);var seen=false;try{seen=window.localStorage.getItem(${JSON.stringify(INTRO_SEEN_STORAGE_KEY)})==="1";}catch(e){}if(reduce||hasHash||seen){document.documentElement.dataset.skipIntro="true";}})();`;

const SITE_URL = "https://ishak-qureshee-akib.netlify.app";

export const viewport: Viewport = {
  themeColor: "#060807",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Ishak Qureshee Akib | Software Developer",
    template: "%s | Ishak Qureshee Akib",
  },
  description:
    "Portfolio of Ishak Qureshee Akib showcasing production Next.js, React, TypeScript, Express, and PostgreSQL web applications, skills, and agency experience.",
  keywords: [
    "portfolio",
    "web developer",
    "full-stack",
    "React",
    "Next.js",
    "TypeScript",
    "PostgreSQL",
    "MERN stack",
    "frontend developer",
    "Ishak Qureshee Akib",
    "Akib",
    "Qureshee",
  ],
  authors: [{ name: "Ishak Qureshee Akib" }],
  creator: "Ishak Qureshee Akib",
  openGraph: {
    title: "Ishak Qureshee Akib — Software Developer",
    description:
      "Personal portfolio showcasing production commerce platforms, web applications, and front-end engineering.",
    url: SITE_URL,
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Ishak Qureshee Akib — Full-Stack Software Developer",
      },
      {
        url: `${SITE_URL}/images/ishak-profile.png`,
        width: 1024,
        height: 1024,
        alt: "Ishak Qureshee Akib portrait",
      },
    ],
    type: "website",
    locale: "en_US",
    siteName: "Ishak Qureshee Akib Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ishak Qureshee Akib — Software Developer",
    description:
      "Portfolio of Ishak Qureshee Akib showcasing Next.js, React, TypeScript, Express, and PostgreSQL projects.",
    images: [
      {
        url: `${SITE_URL}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "Ishak Qureshee Akib — Full-Stack Software Developer",
      },
    ],
  },
  verification: {
    google: "snP4pG79eonl3CdiMVHwQnz0XJTlnruJIghnbHAgkno",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.ReactElement {
  return (
    <html
      lang="en"
      className={`${hostGrotesk.variable} ${dmMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: POSTER_READY_BOOTSTRAP,
          }}
        />
        <link rel="preload" href="/images/akib-logo.svg" as="image" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: "Ishak Qureshee Akib",
                  url: SITE_URL,
                  logo: {
                    "@type": "ImageObject",
                    url: `${SITE_URL}/images/ishak-profile.png`,
                    width: 1024,
                    height: 1024,
                  },
                  image: `${SITE_URL}/images/ishak-profile.png`,
                },
                {
                  "@type": "WebSite",
                  name: "Ishak Qureshee Akib Portfolio",
                  url: SITE_URL,
                  image: `${SITE_URL}/og-image.png`,
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${hostGrotesk.className} antialiased bg-[#060807] text-white`}>
        <SmoothScrollProvider>
          <IntroPreloaderProvider>
            <ContactModalProvider>
              <PreloaderCurtain />
              <Header />
              <main className="w-full overflow-x-clip bg-[#060807]">{children}</main>
              <Footer />
              <ContactModal />
            </ContactModalProvider>
          </IntroPreloaderProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
