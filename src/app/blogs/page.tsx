import Section from "@/components/common/Section";
import Heading from "@/components/common/Heading";
import { sql } from "@/lib/db";
import { fmtDate } from "@/lib/helpers/date";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  const posts = await sql`
    SELECT id, title, slug, excerpt, cover_image, created_at
    FROM posts WHERE published = TRUE ORDER BY created_at DESC
  `;

  return (
    <Section className="py-section page-pad">
      <Heading as="h1" gradient>Blog</Heading>
      <p className="mt-2 max-w-xl">
        Thoughts on development, security, and building Devdesh.
      </p>

      {posts.length === 0 ? (
        <p className="mt-4 text-muted">No posts yet — new writing is coming soon.</p>
      ) : (
        <div className="post-grid">
          {posts.map((post) => (
            <Link key={post.slug} href={`/blogs/${post.slug}`} className="post-card">
              <div className="post-cover">
                {post.cover_image && (<><img className="bg" src={post.cover_image} alt="" aria-hidden="true" /><img className="fg" src={post.cover_image} alt={post.title} /></>)}
              </div>
              <div className="post-body">
                <h2 className="post-title">{post.title}</h2>
                <p className="post-excerpt">{post.excerpt}</p>
                <small className="post-meta">{fmtDate(post.created_at)}</small>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Section>
  );
}

export const metadata = {
  title: "Blog",
  description: "Writing on web development, security and building Devdesh.",
  alternates: { canonical: "/blogs" },
};
