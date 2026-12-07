export async function compressImage(
  file: File,
  maxSide = 1800,
  maxBytes = 3_000_000
): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read file"));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Could not load image"));
    image.src = dataUrl;
  });

  let scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  let quality = 0.85;
  let output = dataUrl;

  for (let attempt = 0; attempt < 6; attempt++) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);

    const ctx = canvas.getContext("2d");
    if (!ctx) return dataUrl;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    output = canvas.toDataURL("image/jpeg", quality);
    if (output.length <= maxBytes) return output;

    quality = Math.max(0.5, quality - 0.1);
    scale *= 0.85;
  }

  return output;
}
