"use client";

import { useEffect, useState } from "react";
import Section from "@/components/common/Section";
import Heading from "@/components/common/Heading";
import { fmtDate } from "@/lib/helpers/date";

interface GalleryImage {
  id: number;
  image_url: string;
  caption: string | null;
  created_at: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null);

  useEffect(() => {
    fetch("/api/gallery")
      .then((res) => res.json())
      .then((data) => setImages(data.images || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <Section className="py-section page-pad">
      <Heading as="h1" gradient>Gallery</Heading>
      <p className="mt-2 max-w-xl">
        Screenshots and visuals from Devdesh, Chat-Winner, and other work.
      </p>

      {loading && <p className="mt-4 text-muted">Loading...</p>}
      {!loading && images.length === 0 && (
        <p className="mt-4 text-muted">No images yet — coming soon.</p>
      )}

      <div className="post-grid">
        {images.map((img) => (
          <div key={img.id} className="post-card" onClick={() => setLightbox(img)}>
            <div className="post-cover">
              <><img className="bg" src={img.image_url} alt="" aria-hidden="true" /><img className="fg" src={img.image_url} alt={img.caption || "Gallery image"} /></>
            </div>
            <div className="post-body">
              {img.caption && <h2 className="post-title">{img.caption}</h2>}
              <small className="post-meta">{fmtDate(img.created_at)}</small>
            </div>
          </div>
        ))}
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: "fixed", inset: 0, background: "rgba(0,0,0,.92)",
            zIndex: 999, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", padding: "1.5rem",
          }}
        >
          <button
            aria-label="Close"
            style={{ position: "absolute", top: 16, right: 20, fontSize: 28, background: "none", border: 0, color: "#fff", cursor: "pointer" }}
          >
            ×
          </button>
          <img
            src={lightbox.image_url}
            alt={lightbox.caption || "Gallery image"}
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "100%", maxHeight: "78vh", objectFit: "contain", borderRadius: 12 }}
          />
          {lightbox.caption && (
            <p className="mt-3" style={{ textAlign: "center" }}>{lightbox.caption}</p>
          )}
          <small className="post-meta mt-1">{fmtDate(lightbox.created_at)}</small>
        </div>
      )}
    </Section>
  );
}
