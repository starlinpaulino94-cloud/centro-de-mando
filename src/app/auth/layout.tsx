import { Metadata } from "next";
import Link from "next/link";
import { Providers } from "@/components/providers";

export const metadata: Metadata = {
  title: "Authentication",
  description: "Sign in to Command Center",
  robots: "noindex, nofollow",
};

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <Providers>
      <div className="min-h-screen flex">
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary/10 via-background to-secondary/10 p-12 flex-col justify-between">
          <div>
            <Link href="/" className="text-2xl font-bold text-foreground">
              Command Center
            </Link>
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-bold tracking-tight text-foreground">
              Your personal operating system for the web
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Centralize your entire digital ecosystem — apps, tools, projects, and workflows — from a single, powerful interface.
            </p>
          </div>
          <div className="text-sm text-muted-foreground">
            <p>Built with Next.js 16, React 19, Tailwind CSS v4, and Supabase.</p>
          </div>
        </div>
        <div className="flex w-full lg:w-1/2 items-center justify-center p-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </Providers>
  );
}
