const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

function matchesMagicBytes(buffer: Buffer, mime: string): boolean {
  if (buffer.length < 12) return false;

  if (mime === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mime === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }

  if (mime === "image/gif") {
    const header = buffer.subarray(0, 6).toString("ascii");
    return header === "GIF87a" || header === "GIF89a";
  }

  if (mime === "image/webp") {
    const riff = buffer.subarray(0, 4).toString("ascii");
    const webp = buffer.subarray(8, 12).toString("ascii");
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

export function validateImageUpload(file: File, buffer: Buffer): string | null {
  if (file.size > MAX_UPLOAD_BYTES) {
    return "El archivo supera el límite de 5 MB";
  }

  const mime = file.type.toLowerCase();
  if (!ALLOWED_IMAGE_TYPES[mime]) {
    return "Solo se permiten imágenes JPG, PNG, WebP o GIF";
  }

  if (!matchesMagicBytes(buffer, mime)) {
    return "El contenido del archivo no coincide con una imagen válida";
  }

  return null;
}

export function safeImageExtension(mime: string): string {
  return ALLOWED_IMAGE_TYPES[mime.toLowerCase()] ?? ".jpg";
}
