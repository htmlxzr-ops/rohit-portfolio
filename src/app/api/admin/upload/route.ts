import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { uploadImage } from "@/lib/cloudinary";

const MAX_IMAGE_CHARS = 4_000_000;

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
  }

  try {
    const { image, folder } = await req.json();

    if (!image) {
      return NextResponse.json({ success: false, message: "No image provided." }, { status: 400 });
    }

    if (image.length > MAX_IMAGE_CHARS) {
      return NextResponse.json(
        { success: false, message: "Image is too large. Please choose a smaller one." },
        { status: 413 }
      );
    }

    const { url, publicId } = await uploadImage(image, folder || "blogs");

    return NextResponse.json({ success: true, url, publicId });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json({ success: false, message: "Upload failed." }, { status: 500 });
  }
}
