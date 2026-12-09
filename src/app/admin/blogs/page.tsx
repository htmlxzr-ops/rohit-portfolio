"use client";

import { useEffect, useState, FormEvent } from "react";
import Heading from "@/components/common/Heading";
import Button from "@/components/common/Button";
import { compressImage } from "@/lib/image/compress";
import { fmtDate } from "@/lib/helpers/date";

interface Post {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  cover_image: string | null;
  published: boolean;
  created_at: string;
}

export default function AdminBlogsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [existingCover, setExistingCover] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<number | null>(null);

  function loadPosts() {
    setLoading(true);
    fetch("/api/admin/blogs")
      .then((res) => res.json())
      .then((data) => setPosts(data.posts || []))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadPosts();
  }, []);

  function resetForm() {
    setTitle("");
    setExcerpt("");
    setContent("");
    setImagePreview(null);
    setExistingCover(null);
    setEditingId(null);
    setErrorMsg("");
  }

  function startEdit(post: Post) {
    setTitle(post.title);
    setExcerpt(post.excerpt);
    setContent(post.content);
    setImagePreview(null);
    setExistingCover(post.cover_image);
    setEditingId(post.id);
    setErrorMsg("");
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleForm() {
    if (showForm) {
      resetForm();
      setShowForm(false);
    } else {
      setShowForm(true);
    }
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    compressImage(file)
      .then(setImagePreview)
      .catch(() => setErrorMsg("Could not read image."));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg("");

    try {
      let coverImage: string | null = null;
      let coverImageId: string | null = null;

      if (imagePreview) {
        const uploadRes = await fetch("/api/admin/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: imagePreview, folder: "blogs" }),
        });
        const uploadData = await uploadRes.json();
        if (!uploadData.success) {
          setErrorMsg(uploadData.message || "Image upload failed.");
          setSubmitting(false);
          return;
        }
        coverImage = uploadData.url;
        coverImageId = uploadData.publicId;
      }

      const res = await fetch("/api/admin/blogs", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          title,
          excerpt,
          content,
          coverImage,
          coverImageId,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        setErrorMsg(data.message || "Failed to save post.");
        setSubmitting(false);
        return;
      }

      resetForm();
      setShowForm(false);
      loadPosts();
    } catch {
      setErrorMsg("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this post permanently?")) return;
    setDeletingId(id);
    try {
      await fetch("/api/admin/blogs", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } finally {
      setDeletingId(null);
    }
  }

  async function handleTogglePublish(id: number, current: boolean) {
    setTogglingId(id);
    try {
      await fetch("/api/admin/blogs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, published: !current }),
      });
      setPosts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, published: !current } : p))
      );
    } finally {
      setTogglingId(null);
    }
  }

  const previewSrc = imagePreview || existingCover;

  return (
    <div>
      <div className="admin-head">
        <Heading as="h1" gradient>
          Blogs
        </Heading>
        <Button variant="primary" onClick={toggleForm}>
          {showForm ? "Cancel" : "New Post"}
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card mt-4 space-y-4">
          <h4>{editingId ? "Edit Post" : "New Post"}</h4>

          <input
            type="text"
            placeholder="Title"
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <input
            type="text"
            placeholder="Excerpt (short summary)"
            className="input"
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            required
          />
          <textarea
            placeholder="Content"
            className="textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div>
            <label className="text-sm text-muted">
              {editingId ? "Replace Cover Image (optional)" : "Cover Image (optional)"}
            </label>
            <input type="file" accept="image/*" onChange={handleImageChange} className="input mt-1" />
            {previewSrc && (
              <img
                src={previewSrc}
                alt="Preview"
                className="mt-2 rounded"
                style={{ maxHeight: "200px", objectFit: "contain" }}
              />
            )}
          </div>

          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? "Saving..." : editingId ? "Save Changes" : "Publish Post"}
          </Button>

          {errorMsg && (
            <p className="text-sm" style={{ color: "#EF4444" }}>
              {errorMsg}
            </p>
          )}
        </form>
      )}

      {loading && <p className="mt-4 text-muted">Loading...</p>}

      {!loading && posts.length === 0 && (
        <p className="mt-4 text-muted">No posts yet. Create your first one above.</p>
      )}

      <div className="mt-4 space-y-3">
        {posts.map((post) => (
          <div key={post.id} className="admin-row">
            <div className="admin-thumb">
              {post.cover_image && <img src={post.cover_image} alt={post.title} />}
            </div>
            <div className="admin-main">
              <h4 className="admin-title">{post.title}</h4>
              <span className={"status " + (post.published ? "on" : "off")}>
                {post.published ? "Published" : "Draft"}
              </span>
              <small className="post-meta">{fmtDate(post.created_at)}</small>
              <div className="admin-actions">
                <button onClick={() => startEdit(post)}>Edit</button>
                <button
                  onClick={() => handleTogglePublish(post.id, post.published)}
                  disabled={togglingId === post.id}
                >
                  {togglingId === post.id ? "..." : post.published ? "Unpublish" : "Publish"}
                </button>
                <button
                  className="danger"
                  onClick={() => handleDelete(post.id)}
                  disabled={deletingId === post.id}
                >
                  {deletingId === post.id ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
