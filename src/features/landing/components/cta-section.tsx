import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CtaSection() {
  return (
    <section className="relative py-20 lg:py-28 overflow-hidden bg-gradient-to-br from-[#212a3a] via-[#1a2332] to-[#0f1923] dark:from-[#0c1427] dark:via-[#111d33] dark:to-[#0a1020]">
      {/* Dot pattern overlay */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.3) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Emerald glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

      <div className="relative mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="font-display text-3xl lg:text-4xl font-bold text-white">
          Start Tracking Your Sahod Today
        </h2>
        <p className="mt-4 text-lg text-white/70">
          Join Filipino employees who&apos;ve taken control of their finances.
          Free forever.
        </p>
        <div className="mt-8">
          <Button
            size="xl"
            className="rounded-full px-8 h-12 text-base font-semibold gap-2"
            asChild
          >
            <Link href="/signup">
              Create Free Account
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <p className="mt-4 text-sm text-white/50">
          No credit card required
        </p>
      </div>
    </section>
  );
}
