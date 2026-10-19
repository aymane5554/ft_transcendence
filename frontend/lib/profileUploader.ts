export const UPLOAD_URL =
  (process.env.NEXT_PUBLIC_UPLOAD_URL ?? "http://localhost:8080")

export const FILE_MAX_SIZE = 1 * 1024 * 1024;
export const PROFILE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export interface FileResponse {
  file_id: string;
  sender_id: string;
  receiver_id: string | null;
  title: string | null;
  file_size: number;
  file_type: string;
  media_type: string;
}

export interface UploadProgress {
  loaded: number;
  total: number;
  percent: number;
}

export function uploadProfilePicture(
  endpoint: "/upload-profile-picture" | "/upload-pharmacy-picture",
  file: File,
  opts: { onProgress?: (p: UploadProgress) => void } = {},
): Promise<FileResponse> {
  const { onProgress } = opts;
  return new Promise<FileResponse>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${UPLOAD_URL}${endpoint}`);
    xhr.responseType = "json";
    xhr.withCredentials = true;
    xhr.timeout = 30_000;
    xhr.upload.onprogress = (e) => {
      if (!e.lengthComputable || !onProgress) return;
      onProgress({
        loaded: e.loaded,
        total: e.total,
        percent: Math.round((e.loaded / e.total) * 100),
      });
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response as FileResponse);
        return;
      }
      reject(new Error(errorMessage(xhr)));
    };
    xhr.onerror = () => reject(new Error("Network error: check cors."));
    xhr.ontimeout = () => reject(new Error("Upload timed out."));
    const form = new FormData();
    form.append("file", file, file.name);
    xhr.send(form);
  });
}

function errorMessage(xhr: XMLHttpRequest): string {
  const res = xhr.response as { detail?: unknown } | null;
  if (res && typeof res.detail === "string") return res.detail;
  if (xhr.status === 413) return "File is too large for the server.";
  return `Upload failed (code ${xhr.status}).`;
}
