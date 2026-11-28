const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function prepareImage(file: File, maxEdge = 1600): Promise<string> {
  if (!allowed.has(file.type)) {
    throw new Error("JPG, PNG ya WebP photo bhej.");
  }
  if (file.size > 12 * 1024 * 1024) {
    throw new Error("Photo 12 MB se chhoti rakho.");
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(objectUrl);
    const scale = Math.min(1, maxEdge / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Photo process nahi hui. Dobara try karo.");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    let quality = 0.82;
    let dataUrl = canvas.toDataURL("image/jpeg", quality);
    while (dataUrl.length > 2_300_000 && quality > 0.45) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/jpeg", quality);
    }
    if (dataUrl.length > 2_400_000) throw new Error("Photo bahut heavy hai. Thodi door se photo lo.");
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Photo padh nahi paaye. Dobara try karo."));
    image.src = src;
  });
}
