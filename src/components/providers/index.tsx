"use client";

import { type ReactNode } from "react";
import { Providers as QueryProviders } from "./query-provider";
import { ThemeProvider } from "./theme-provider";
import { AuthProvider } from "./auth-provider";
import { Toaster } from "sonner";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProviders>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              className: "bg-background border-border text-foreground",
              duration: 4000,
            }}
          />
        </AuthProvider>
      </ThemeProvider>
    </QueryProviders>
  );
}