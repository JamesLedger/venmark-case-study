const MAX_BYTES = 4.5 * 1024 * 1024; // stay under Claude's 5 MB limit

/**
 * Compresses a data-URL image to JPEG under ~4.5 MB using a canvas.
 * Returns the original if it's already small enough.
 */
export function compressImage(dataUrl: string): Promise<string> {
  // Quick check — base64 is ~33% overhead, so raw ≈ dataUrl.length * 0.75
  if (dataUrl.length * 0.75 < MAX_BYTES) return Promise.resolve(dataUrl);

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let { width, height } = img;

      // Scale down to max 2048 on longest side
      const max = 2048;
      if (width > max || height > max) {
        const scale = max / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0, width, height);

      // Try decreasing quality until under limit
      for (const q of [0.8, 0.6, 0.4, 0.3]) {
        const result = canvas.toDataURL("image/jpeg", q);
        if (result.length * 0.75 < MAX_BYTES) {
          resolve(result);
          return;
        }
      }

      // Last resort: scale down further
      const scale = 0.5;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.5));
    };
    img.src = dataUrl;
  });
}
