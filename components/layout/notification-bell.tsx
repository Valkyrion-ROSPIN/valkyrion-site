"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useQuery } from "@tanstack/react-query";
import { cn, formatDateTime } from "@/lib/utils";
import { getNotifications } from "@/lib/api-client";
import Link from "next/link";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: notifications } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const result = await getNotifications({ unreadOnly: true });
      return (result || []) as any[];
    },
    refetchInterval: 30000, // Poll every 30s
  });
  
  const notificationsList = (notifications || []) as any[];
  const unreadCount = notificationsList.filter((n: any) => !n.read).length;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="valk-button-ghost relative">
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-status-critical font-mono text-[10px] text-white shadow-[0_0_8px_rgba(239,68,68,0.8)]">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className="valk-panel w-80 p-0 border border-valk-border"
      >
        <div className="valk-panel-header p-3">
          <p className="valk-panel-title">NOTIFICATIONS</p>
          {unreadCount > 0 && (
            <span className="font-mono text-[10px] text-slate-400">
              {unreadCount} UNREAD
            </span>
          )}
        </div>
        <ScrollArea className="h-[400px]">
          {notificationsList.length === 0 ? (
            <div className="p-4 text-center text-xs text-slate-400">
              No notifications
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {notificationsList.slice(0, 10).map((notification: any) => (
                <div
                  key={notification.id}
                  className="valk-interactive p-2"
                >
                  <div className="flex items-start gap-2">
                    <span className={cn(
                      "valk-status-dot mt-1",
                      notification.type === "ALERT_ESCALATED" && "valk-status-dot-critical",
                      notification.type === "TASK_ASSIGNED" && "valk-status-dot-active",
                      notification.type === "TASK_STATUS_CHANGED" && "valk-status-dot-warning",
                    )} />
                    <div className="flex-1 space-y-1">
                      <p className="text-xs font-medium text-slate-100">
                        {notification.title}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {notification.message}
                      </p>
                      <p className="font-mono text-[10px] text-slate-500">
                        {formatDateTime(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="border-t border-slate-800/70 p-2">
          <Link
            href="/notifications"
            className="valk-button-primary w-full text-center"
            onClick={() => setOpen(false)}
          >
            VIEW ALL
          </Link>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

