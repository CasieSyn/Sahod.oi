"use client";

import { useActionState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { signup } from "@/features/auth/actions/signup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function SignupForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(signup, null);
  const lastProcessedState = useRef<typeof state>(null);

  const emailError = state?.fieldErrors?.email;
  const passwordError = state?.fieldErrors?.password;
  const confirmPasswordError = state?.fieldErrors?.confirmPassword;

  useEffect(() => {
    if (state && state !== lastProcessedState.current) {
      lastProcessedState.current = state;
      if (state.success) {
        toast.success(state.message || "Account created successfully! You can now login.");
        // Redirect to login after a short delay so user sees the toast
        setTimeout(() => {
          router.push("/login");
        }, 1500);
      }
    }
  }, [state, router]);

  return (
    <Card className="w-full max-w-lg shadow-lg border-t-4 border-t-emerald">
      <CardHeader className="space-y-3 pt-8 pb-4">
        <div className="flex items-center justify-center mb-4">
          <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} className="h-12 w-auto" priority />
        </div>
        <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
        <CardDescription className="text-center text-base">
          Start tracking your salary and finances today
        </CardDescription>
      </CardHeader>
      <form action={formAction} suppressHydrationWarning>
        <CardContent className="space-y-5 px-8">
          {state?.error && (
            <div className="p-3 text-sm text-destructive bg-destructive/10 rounded-lg border border-destructive/20">
              {state.error}
            </div>
          )}
          <div className="space-y-2.5">
            <Label htmlFor="email" className="text-sm font-medium">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className={`h-12 ${emailError ? "border-destructive focus-visible:ring-destructive" : ""}`}
              aria-invalid={!!emailError}
              suppressHydrationWarning
            />
            {emailError && (
              <p className="text-sm text-destructive">{emailError}</p>
            )}
          </div>
          <div className="space-y-2.5" suppressHydrationWarning>
            <Label htmlFor="password" className="text-sm font-medium">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="new-password"
              className={`h-12 ${passwordError ? "border-destructive focus-visible:ring-destructive" : ""}`}
              aria-invalid={!!passwordError}
              suppressHydrationWarning
            />
            {passwordError ? (
              <p className="text-sm text-destructive">{passwordError}</p>
            ) : (
              <p className="text-xs text-muted-foreground pt-1">
                At least 8 characters with uppercase, lowercase, and number
              </p>
            )}
          </div>
          <div className="space-y-2.5" suppressHydrationWarning>
            <Label htmlFor="confirmPassword" className="text-sm font-medium">Confirm Password</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              className={`h-12 ${confirmPasswordError ? "border-destructive focus-visible:ring-destructive" : ""}`}
              aria-invalid={!!confirmPasswordError}
              suppressHydrationWarning
            />
            {confirmPasswordError && (
              <p className="text-sm text-destructive">{confirmPasswordError}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-5 px-8 pt-4 pb-8">
          <Button type="submit" className="w-full h-12 text-base font-medium" disabled={pending}>
            {pending ? "Creating account..." : "Create account"}
          </Button>
          <p className="text-sm text-muted-foreground text-center">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-medium hover:text-primary/80 hover:underline transition-colors">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
