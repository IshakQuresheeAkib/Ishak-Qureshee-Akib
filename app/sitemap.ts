import { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog-meta";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://ishak-qureshee-akib.netlify.app";

  const blogEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...BLOG_POSTS.map((post) => ({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.85,
    })),
  ];

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: [
        `${baseUrl}/images/ishak-profile.png`,
        `${baseUrl}/og-image.png`,
      ],
    },
    ...blogEntries,
  ];
}
