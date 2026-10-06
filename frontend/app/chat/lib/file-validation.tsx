const ALLOWED_FILE_TYPES: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "application/pdf": [".pdf"],
  "audio/mpeg": [".mp3"],
  "audio/wav": [".wav"],
  "audio/flac": [".flac"],
};

export const ACCEPTED_FILE_TYPES = Object.entries(ALLOWED_FILE_TYPES)
  .flatMap(([mimeType, extensions]) => [mimeType, ...extensions])
  .join(",");

export function isAllowedFile(file: File): boolean {
  const extension = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
  return ALLOWED_FILE_TYPES[file.type]?.includes(extension) ?? false;
}