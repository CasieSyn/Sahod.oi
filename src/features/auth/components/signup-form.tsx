"use client";

import { useActionState } from "react";
import Link from "next/link";
import Image from "next/image";
import { signup } from "@/features/auth/actions/signup";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function SignupForm() {
  const [state, formAction, pending] = useActionState(signup, null);

  return (
    <Card className="w-full max-w-md shadow-lg border-t-4 border-t-emerald">
      <CardHeader className="space-y-3 pt-8 pb-4">
        <div className="flex items-center justify-center mb-4">
          <Image src="/Logo2.png" alt="Sahod.io" width={180} height={50} className="h-12 w-auto" priority />
        </div>
        <CardTitle className="text-2xl font-bold text-center">Create an account</CardTitle>
        <CardDescription className="text-center text-base">
          Start tracking your salary and finances today
        </CardDescription>
      </CardHeader>
      <form action={formAction}>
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
              required
              autoComplete="email"
              className="h-12"
            />
          </div>
          <div className="space-y-2.5">
            <Label htmlFor="password" className="text-sm font-medium">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              className="h-12"
            />
            <p className="text-xs text-muted-foreground pt-1">Must be at least 6 characters</p>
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
