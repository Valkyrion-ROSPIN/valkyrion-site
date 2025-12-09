"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { cn } from "@/lib/utils";
import { NotificationBell } from "./notification-bell";
import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const NAV_LINKS = [
  { href: "/dashboard", label: "DASHBOARD" },
  { href: "/map", label: "MAP" },
  { href: "/map/sensors", label: "SENSOR GLOBE" },
  { href: "/alerts", label: "ALERTS" },
  { href: "/missions", label: "MISSIONS" },
  { href: "/tasks", label: "TASKS" },
  { href: "/notifications", label: "NOTIFICATIONS" },
  { href: "/audit", label: "AUDIT", adminOnly: true },
  { href: "/admin/users", label: "PERSONNEL", adminOnly: true },
  { href: "/admin/divisions", label: "DIVISIONS", adminOnly: true },
];

export function MainNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  return (
    <nav className="flex items-center gap-2">
      {NAV_LINKS.map((link) => {
        if (link.adminOnly && userRole !== "ADMIN") {
          return null;
        }
        const isActive =
          pathname === link.href || pathname?.startsWith(`${link.href}/`);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              "rounded-lg px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] transition-all",
              isActive
                ? "bg-slate-900/80 text-valk-cyan-soft border border-valk-cyan-soft/30 shadow-[0_0_8px_rgba(56,189,248,0.2)]"
                : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/40",
            )}
          >
            {link.label}
          </Link>
        );
      })}
      <div className="ml-4 flex items-center gap-2 border-l border-slate-800/70 pl-4">
        <NotificationBell />
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut()}
          className="valk-button-ghost h-8 w-8"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
