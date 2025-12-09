import type { Metadata } from "next";
import Link from "next/link";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/toaster";
import { MainNav } from "@/components/layout/main-nav";
import { StatusFooter } from "@/components/layout/status-footer";
import { getAuthSession } from "@/lib/auth-helper";

export const metadata: Metadata = {
  title: "Valkyrion OPS - Strategic Intelligence Platform",
  description: "Satellite-enabled situational awareness platform",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let session = null;
  let isAuthenticated = false;
  
  try {
    // Only try to get session if we have a database connection
    // This prevents errors when database isn't set up yet
    if (process.env.DATABASE_URL) {
      session = await getAuthSession();
      isAuthenticated = !!session;
    }
  } catch (error) {
    // Silently fail - user is just not authenticated
    isAuthenticated = false;
  }

  return (
    <html
      lang="en"
      className={`${GeistSans.variable} ${GeistMono.variable} dark`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-valk-bg text-slate-100 antialiased font-ui">
        <Providers>
          <div className="flex min-h-screen flex-col bg-[radial-gradient(circle_at_top,_#0b1120_0,_#020617_45%,_#020014_100%)]">
            {isAuthenticated && (
              <header className="border-b border-slate-800/70 bg-slate-950/80 backdrop-blur-md">
                <div className="mx-auto flex max-w-full items-center justify-between px-4 py-2">
                  <Link href="/dashboard" className="font-semibold tracking-tight text-slate-100 text-sm">
                    VALKYRION OPS
                  </Link>
                  <MainNav />
                </div>
              </header>
            )}
            <main className="flex-1">{children}</main>
            {isAuthenticated && <StatusFooter />}
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
