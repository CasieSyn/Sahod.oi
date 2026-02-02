"use client";

import { useActionState, useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/features/settings/actions/update-profile";
import { AvatarUpload } from "./avatar-upload";
import { CheckCircle2, AlertCircle, Mail, UserIcon } from "lucide-react";
import type { Profile } from "@/types";

interface ProfileFormProps {
  profile: Profile | null;
  email: string;
}

export function ProfileForm({ profile, email }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(updateProfile, null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile?.avatar_url || null);

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {}, 3000);
      return () => clearTimeout(timer);
    }
  }, [state?.success]);

  return (
    <form action={formAction} className="space-y-8">
      {/* Status Messages */}
      {state?.error && (
        <div className="flex items-center gap-3 p-4 text-sm text-danger bg-danger/10 border border-danger/20 rounded-xl">
          <AlertCircle className="size-5 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}
      {state?.success && (
        <div className="flex items-center gap-3 p-4 text-sm text-success bg-success/10 border border-success/20 rounded-xl">
          <CheckCircle2 className="size-5 shrink-0" />
          <span>Profile updated successfully</span>
        </div>
      )}

      {/* Avatar Section */}
      <div className="flex flex-col sm:flex-row items-center gap-6 pb-8 border-b border-border">
        <AvatarUpload
          currentAvatarUrl={avatarUrl}
          onAvatarChange={setAvatarUrl}
        />
        <input type="hidden" name="avatar_url" value={avatarUrl || ""} />
        <div className="text-center sm:text-left">
          <h3 className="font-medium text-foreground">Profile Photo</h3>
          <p className="text-sm text-muted-foreground mt-1">
            This will be displayed on your profile and in the sidebar.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Recommended: Square image, at least 200x200px
          </p>
        </div>
      </div>

      {/* Form Fields */}
      <div className="space-y-6">
        {/* Email Field */}
        <div className="space-y-2">
          <Label htmlFor="email" className="flex items-center gap-2">
            <Mail className="size-4 text-muted-foreground" />
            Email Address
          </Label>
          <Input
            id="email"
            type="email"
            value={email}
            disabled
            className="bg-muted/50 h-11"
          />
          <p className="text-xs text-muted-foreground">
            Your email address is used for login and cannot be changed.
          </p>
        </div>

        {/* Full Name Field */}
        <div className="space-y-2">
          <Label htmlFor="full_name" className="flex items-center gap-2">
            <UserIcon className="size-4 text-muted-foreground" />
            Full Name
          </Label>
          <Input
            id="full_name"
            name="full_name"
            placeholder="Enter your full name"
            defaultValue={profile?.full_name || ""}
            required
            className="h-11"
          />
          <p className="text-xs text-muted-foreground">
            This name will appear in the sidebar and your profile.
          </p>
        </div>
      </div>

      {/* Submit Button */}
      <div className="flex justify-end pt-4 border-t border-border">
        <Button
          type="submit"
          disabled={pending}
          size="lg"
          className="min-w-[140px]"
        >
          {pending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
