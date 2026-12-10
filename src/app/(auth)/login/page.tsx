import LoginSignupForm from "@/components/auth/login-signup-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[] }>;
}) {
  const { error } = await searchParams;

  return <LoginSignupForm authError={error === "auth"} />;
}
