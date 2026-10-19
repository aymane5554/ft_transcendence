"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Camera, LoaderCircle } from "lucide-react";
import {
  FILE_MAX_SIZE,
  PROFILE_TYPES,
  UPLOAD_URL,
  uploadProfilePicture,
} from "@/lib/profileUploader";

type AvatarProps = {
  alt: string;
  avatarId?: string | null;
  endpoint: "/upload-profile-picture" | "/upload-pharmacy-picture";
  onUploaded: (avatarId: string) => void;
};

export default function Avatar({ alt, avatarId, onUploaded, endpoint }: AvatarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const imageSrc =
    preview ??
    (avatarId ? `${UPLOAD_URL}/public-file/${avatarId}` : "/avatar.jpg");

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!PROFILE_TYPES.includes(file.type)) {
      setError("Use a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > FILE_MAX_SIZE) {
      setError("Images must be smaller than 1 MB.");
      return;
    }

    setError("");
    const nextPreview = URL.createObjectURL(file);
    setPreview((currentPreview) => {
      if (currentPreview?.startsWith("blob:")) {
        URL.revokeObjectURL(currentPreview);
      }
      return nextPreview;
    });
    setUploadPercent(0);
    try {
      const uploaded = await uploadProfilePicture(
        endpoint,
        file,
        {
          onProgress: ({ percent }) => setUploadPercent(percent),
        },
      );
      onUploaded(uploaded.file_id);
      setPreview(null);
    } catch (uploadError) {
      setPreview(null);
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Unable to upload your profile picture.",
      );
    } finally {
      setUploadPercent(null);
    }
  };

  const isUploading = uploadPercent !== null;

  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <button
        type="button"
        className="group relative h-24 w-24 overflow-hidden rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--primary) focus-visible:ring-offset-2 sm:h-30 sm:w-30"
        onClick={() => inputRef.current?.click()}
        disabled={isUploading}
        aria-label="Change profile picture"
      >
        <Image
          src={imageSrc}
          alt={alt}
          fill
          sizes="(max-width: 640px) 96px, 120px"
          unoptimized={Boolean(avatarId || preview)}
          loading="eager"
          className="object-cover"
        />
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-slate-950/65 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          {isUploading ? (
            <>
              <LoaderCircle
                size={20}
                className="animate-spin"
                aria-hidden="true"
              />
              <span>{uploadPercent}%</span>
            </>
          ) : (
            <>
              <Camera size={20} aria-hidden="true" />
              <span>Edit photo</span>
            </>
          )}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={PROFILE_TYPES.join(",")}
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Choose a new profile picture"
      />
      {error && (
        <p className="max-w-32 text-center text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
