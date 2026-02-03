"use client";

import { useActionState } from "react";
import Image from "next/image";
import { resetPassword } from "@/features/auth/actions/reset-password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState(resetPassword, null);

  return (
    <Card className="w-full max-w-lg shadow-lg border-t-4 border-t-emerald">
      <CardHeader className="space-y-3 pt-8 pb-4">
        <div className="flex items-center justify-center mb-4">
          <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} className="h-12 w-auto" priority />
        </div>
        <CardTitle className="text-2xl font-bold text-center">Reset Password</CardTitle>
        <CardDescription className="text-center text-base">
          Enter your new password below
        </CardDescription>
      </CardHeader>
      <form action={formAction} suppressHydrationWarning>
        <CardContent className="space-y-5 px-8">
          {state?.error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
              {state.error}
            </div>
          )}
          <div className="space-y-2.5" suppressHydrationWarning>
            <Label htmlFor="password" className="text-sm font-medium">New Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              className="h-12"
              suppressHydrationWarning
            />
          </div>
          <div className="space-y-2.5" suppressHydrationWarning>
            <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              className="h-12"
              suppressHydrationWarning
            />
            <p className="text-xs text-muted-foreground pt-1">Must be at least 6 characters</p>
          </div>
        </CardContent>
        <CardFooter className="px-8 pt-4 pb-8">
          <Button type="submit" className="w-full h-12 text-base font-medium" disabled={pending}>
            {pending ? "Resetting..." : "Reset Password"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
