import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ContactModalProvider } from "@/components/providers/ContactModalProvider";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import ContactModal from "@/components/ui/ContactModal";

const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-host-grotesk",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ishak-qureshee-akib.netlify.app"),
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
    url: "https://ishak-qureshee-akib.netlify.app",
    images: [
      {
        url: "https://ishak-qureshee-akib.netlify.app/profile_small.png",
        width: 600,
        height: 600,
        alt: "Ishak Qureshee Akib portrait",
      },
    ],
    type: "website",
    locale: "en_US",
    siteName: "Ishak Qureshee Akib Portfolio",
  },
  twitter: {
    card: "summary",
    title: "Ishak Qureshee Akib — Software Developer",
    description:
      "Portfolio of Ishak Qureshee Akib showcasing Next.js, React, TypeScript, Express, and PostgreSQL projects.",
    images: ["https://ishak-qureshee-akib.netlify.app/profile_small.png"],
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
    <html lang="en" className={hostGrotesk.variable}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: "Ishak Qureshee Akib",
                  url: "https://ishak-qureshee-akib.netlify.app",
                  logo: "https://ishak-qureshee-akib.netlify.app/profile_small.png",
                },
                {
                  "@type": "WebSite",
                  name: "Ishak Qureshee Akib Portfolio",
                  url: "https://ishak-qureshee-akib.netlify.app",
                },
              ],
            }),
          }}
        />
      </head>
      <body className={`${hostGrotesk.className} antialiased bg-[#070707] text-white`}>
        <SmoothScrollProvider>
          <ContactModalProvider>
            <Header />
            <main className="w-full overflow-x-clip bg-[#070707]">{children}</main>
            <Footer />
            <ContactModal />
          </ContactModalProvider>
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
