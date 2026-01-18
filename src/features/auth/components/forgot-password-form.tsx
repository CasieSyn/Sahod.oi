"use client";

import { useActionState } from "react";
import Link from "next/link";
import Image from "next/image";
import { forgotPassword } from "@/features/auth/actions/forgot-password";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(forgotPassword, null);

  return (
    <Card className="w-full max-w-lg shadow-lg border-t-4 border-t-primary">
      <CardHeader className="space-y-3 pt-8 pb-4">
        <div className="flex items-center justify-center mb-4">
          <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} className="h-12 w-auto" priority />
        </div>
        <CardTitle className="text-2xl font-bold text-center">Forgot Password</CardTitle>
        <CardDescription className="text-center text-base">
          Enter your email and we&apos;ll send you a reset link
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
        <CardContent className="space-y-5 px-8">
          {state?.error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
              {state.error}
            </div>
          )}
          {state?.success && (
            <div className="p-3 text-sm text-emerald bg-emerald/10 rounded-lg border border-emerald/20">
              {state.success}
            </div>
          )}
          <div className="space-y-2.5">
            <Label htmlFor="email" className="text-sm font-medium">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              autoComplete="email"
              className="h-12"
              suppressHydrationWarning
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-5 px-8 pt-4 pb-8">
          <Button type="submit" className="w-full h-12 text-base font-medium" disabled={pending}>
            {pending ? "Sending..." : "Send Reset Link"}
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Remember your password?{" "}
            <Link href="/login" className="text-primary font-medium hover:text-primary/80 hover:underline transition-colors">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
