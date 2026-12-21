const ALLOWED_IMAGE_MIME_RE = /^image\/(jpeg|jpg|png|webp)$/i;
const ALLOWED_IMAGE_EXT_RE = /\.(jpe?g|png|webp)$/i;

/**
 * Compresses a JPG, PNG, or WEBP file into a compact data URL safe for localStorage.
 */
export function compressBannerImageToDataUrl(
  file: File,
  maxSide = 1400
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (
      !ALLOWED_IMAGE_MIME_RE.test(file.type) &&
      !ALLOWED_IMAGE_EXT_RE.test(file.name)
    ) {
      reject(new Error('invalid_image'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read_failed'));
    reader.onload = () => {
      const rawUrl = String(reader.result || '');
      const img = new Image();
      img.onerror = () => reject(new Error('load_failed'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const webp = canvas.toDataURL('image/webp', 0.8);
        if (webp.startsWith('data:image/webp')) {
          resolve(webp);
        } else {
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        }
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function isValidImageSrc(raw: string): boolean {
  const s = raw.trim();
  if (!s) return false;
  if (s.startsWith('data:image/')) return true;
  if (s.startsWith('/')) return true;
  try {
    const u = new URL(s);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}
