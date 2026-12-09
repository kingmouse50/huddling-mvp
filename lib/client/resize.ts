const LONG_SIDE = 1600;
const FILE_MAX_BYTES = 3 * 1024 * 1024;

// 올리기 전에 브라우저에서 긴 쪽 1600px JPEG로 줄여요(decisions 9).
// 이때 사진 속 위치 정보 같은 덧붙은 정보도 빠져요.
export async function toSmallJpeg(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, LONG_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas");
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.82, 0.7, 0.55]) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", quality),
      );
      if (blob && blob.size <= FILE_MAX_BYTES) return blob;
    }
    throw new Error("too-large");
  } finally {
    bitmap.close();
  }
}

