import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Section from "@/components/common/Section";
import Heading from "@/components/common/Heading";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const rows = await sql`
    SELECT title, excerpt, cover_image, created_at, updated_at
    FROM posts WHERE slug = ${slug} AND published = TRUE
  `;
  const post = rows[0];

  if (!post) {
    return { title: "Post not found", robots: { index: false } };
  }

  const url = `/blogs/${slug}`;

  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.excerpt,
      publishedTime: new Date(post.created_at).toISOString(),
      modifiedTime: new Date(post.updated_at || post.created_at).toISOString(),
      ...(post.cover_image ? { images: [{ url: post.cover_image }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      ...(post.cover_image ? { images: [post.cover_image] } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const rows = await sql`SELECT * FROM posts WHERE slug = ${slug} AND published = TRUE`;
  const post = rows[0];

  if (!post) notFound();

  return (
    <Section className="py-section">
      {post.cover_image && (
        <div
          style={{
            width: "100%",
            maxWidth: "720px",
            borderRadius: "16px",
            overflow: "hidden",
            marginBottom: "1.5rem",
            background: "rgba(255,255,255,.04)",
          }}
        >
          <img
            src={post.cover_image}
            alt={post.title}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
      )}
      <Heading as="h1" gradient>
        {post.title}
      </Heading>
      <small className="text-muted">
        {new Date(post.created_at).toLocaleDateString()}
      </small>
      <p className="mt-3 max-w-2xl" style={{ whiteSpace: "pre-wrap" }}>
        {post.content}
      </p>
    </Section>
  );
}
