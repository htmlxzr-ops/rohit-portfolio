import type { MetadataRoute } from "next";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const BASE = "https://htmlxzr.vercel.app";

const groups: { priority: number; paths: string[] }[] = [
  { priority: 1, paths: [""] },
  {
    priority: 0.8,
    paths: ["/about", "/projects", "/skills", "/experience", "/resume", "/blogs", "/gallery", "/contact", "/security", "/projects/devdesh"],
  },
  {
    priority: 0.6,
    paths: [
      "/security/authentication", "/security/authorization", "/security/encryption",
      "/security/jwt", "/security/xss", "/security/csrf", "/security/sql-injection",
      "/security/rate-limit", "/security/file-security", "/security/api-security",
      "/projects/devdesh/architecture", "/projects/devdesh/changelog",
      "/projects/devdesh/encryption", "/projects/devdesh/features",
      "/projects/devdesh/roadmap", "/projects/devdesh/tech-stack",
    ],
  },
  {
    priority: 0.5,
    paths: [
      "/docs", "/docs/getting-started", "/docs/architecture", "/docs/api",
      "/docs/security", "/docs/deployment", "/docs/devdesh",
      "/faq", "/uses", "/stack", "/roadmap", "/changelog",
    ],
  },
  { priority: 0.3, paths: ["/privacy", "/terms"] },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = groups.flatMap((g) =>
    g.paths.map((p) => ({ url: `${BASE}${p}`, priority: g.priority }))
  );

  let postEntries: MetadataRoute.Sitemap = [];
  try {
    const posts = await sql`
      SELECT slug, created_at, updated_at FROM posts WHERE published = TRUE
    `;
    postEntries = posts.map((p) => ({
      url: `${BASE}/blogs/${p.slug}`,
      lastModified: new Date(p.updated_at || p.created_at),
      priority: 0.7,
    }));
  } catch (error) {
    console.error("Sitemap: could not load posts", error);
  }

  return [...staticEntries, ...postEntries];
}
