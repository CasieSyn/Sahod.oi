"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Camera, Loader2, User, X } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

interface AvatarUploadProps {
  currentAvatarUrl: string | null;
  onAvatarChange: (url: string | null) => void;
}

export function AvatarUpload({ currentAvatarUrl, onAvatarChange }: AvatarUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentAvatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be less than 2MB");
      return;
    }

    setUploading(true);

    try {
      const supabase = createClient();

      // Get current user
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        toast.error("Please log in to upload an avatar");
        return;
      }

      // Create a unique file name (use underscore separator since UUIDs contain hyphens)
      const fileExt = file.name.split(".").pop();
      const fileName = `${user.id}_${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        // If bucket doesn't exist, show a helpful message
        if (uploadError.message.includes("bucket") || uploadError.message.includes("not found")) {
          toast.error("Storage not configured. Please set up the 'avatars' bucket in Supabase.");
        } else {
          toast.error("Failed to upload image");
        }
        console.error("Upload error:", uploadError);
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      setPreviewUrl(publicUrl);
      onAvatarChange(publicUrl);
      toast.success("Avatar uploaded successfully");
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload image");
    } finally {
      setUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveAvatar = () => {
    setPreviewUrl(null);
    onAvatarChange(null);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        {/* Avatar Display */}
        <div className="size-24 sm:size-32 rounded-full overflow-hidden bg-muted border-2 border-border flex items-center justify-center">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Profile avatar"
              width={128}
              height={128}
              className="size-full object-cover"
              unoptimized
            />
          ) : (
            <User className="size-10 sm:size-14 text-muted-foreground" />
          )}
          {uploading && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-full">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          )}
        </div>

        {/* Upload Button Overlay */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="absolute bottom-0 right-0 size-8 sm:size-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50 shadow-md"
        >
          <Camera className="size-4 sm:size-5" />
        </button>

        {/* Remove Button */}
        {previewUrl && !uploading && (
          <button
            type="button"
            onClick={handleRemoveAvatar}
            className="absolute top-0 right-0 size-6 sm:size-7 rounded-full bg-danger text-white flex items-center justify-center hover:bg-danger/90 transition-colors shadow-md"
          >
            <X className="size-3 sm:size-4" />
          </button>
        )}
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <p className="text-xs text-muted-foreground text-center">
        Click the camera icon to upload a photo<br />
        Max size: 2MB
      </p>
    </div>
  );
}
