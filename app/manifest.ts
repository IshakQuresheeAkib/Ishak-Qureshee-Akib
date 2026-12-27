import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ishak Qureshee Akib | Software Developer",
    short_name: "Ishak Akib",
    description:
      "Portfolio of Ishak Qureshee Akib showcasing production Next.js, React, TypeScript, Express, and PostgreSQL web applications, skills, and agency experience.",
    start_url: "/",
    display: "standalone",
    background_color: "#060807",
    theme_color: "#0d8786",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
