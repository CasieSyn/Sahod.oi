import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import { Providers } from "@/components/providers";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Sahod.io - Philippine Salary Tracker & Budget Planner",
  description:
    "Track your sahod (salary), manage SSS, PhilHealth, Pag-IBIG deductions, and budget your income with the 50/30/20 rule. Made for Filipino employees.",
  icons: {
    icon: "/Logo.png",
  },
  openGraph: {
    title: "Sahod.io - Philippine Salary Tracker & Budget Planner",
    description:
      "Auto-compute SSS, PhilHealth, and Pag-IBIG deductions. Budget with the 50/30/20 rule. Track investments and never miss a deadline. Free forever.",
    url: "https://sahod.io",
    siteName: "Sahod.io",
    type: "website",
    locale: "en_PH",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sahod.io - Philippine Salary Tracker & Budget Planner",
    description:
      "Auto-compute SSS, PhilHealth, and Pag-IBIG deductions. Budget with the 50/30/20 rule. Free forever.",
  },
  keywords: [
    "salary tracker",
    "sahod",
    "Philippine payroll",
    "SSS contribution",
    "PhilHealth",
    "Pag-IBIG",
    "budget planner",
    "50/30/20 rule",
    "Filipino employees",
    "13th month pay",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster
            position="top-right"
            expand={false}
            richColors
            closeButton
            toastOptions={{
              duration: 4000,
            }}
          />
        </Providers>
        <Analytics />
      </body>
    </html>
  );
}
