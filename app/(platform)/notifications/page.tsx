"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getNotifications, markNotificationRead } from "@/lib/api-client";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bell, CheckCircle2, AlertTriangle, Activity } from "lucide-react";

export default function NotificationsPage() {
  const queryClient = useQueryClient();

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const result = await getNotifications();
      return (result || []) as any[];
    },
  });
  
  const notificationsList = (notifications || []) as any[];

  const markReadMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const handleMarkRead = (id: string) => {
    markReadMutation.mutate(id);
  };

  const handleMarkAllRead = () => {
    notificationsList
      .filter((n: any) => !n.read)
      .forEach((n: any) => markReadMutation.mutate(n.id));
  };

  const unreadCount = notificationsList.filter((n: any) => !n.read).length;

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "TASK_ASSIGNED":
        return Activity;
      case "ALERT_ESCALATED":
        return AlertTriangle;
      case "TASK_STATUS_CHANGED":
        return CheckCircle2;
      default:
        return Bell;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "TASK_ASSIGNED":
        return "text-status-active";
      case "ALERT_ESCALATED":
        return "text-status-critical";
      case "TASK_STATUS_CHANGED":
        return "text-status-warning";
      default:
        return "text-slate-400";
    }
  };

  return (
    <div className="h-[calc(100vh-3rem)] w-full bg-valk-bg text-slate-100 overflow-auto">
      <div className="p-3 space-y-3">
        {/* Header */}
        <div className="valk-panel p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="valk-panel-title">NOTIFICATIONS</p>
              <p className="font-mono text-xs text-slate-300 mt-0.5">
                {notificationsList.length} TOTAL · {unreadCount} UNREAD
              </p>
            </div>
            {unreadCount > 0 && (
              <Button
                className="valk-button-primary"
                size="sm"
                onClick={handleMarkAllRead}
              >
                MARK ALL READ
              </Button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        <div className="valk-panel p-3">
          <ScrollArea className="h-[calc(100vh-12rem)]">
            {isLoading ? (
              <div className="text-center text-slate-400 py-8">
                Loading notifications...
              </div>
            ) : notificationsList.length === 0 ? (
              <div className="text-center text-slate-400 py-8">
                No notifications
              </div>
            ) : (
              <div className="space-y-2">
                {notificationsList.map((notification: any) => {
                  const Icon = getNotificationIcon(notification.type);
                  const iconColor = getNotificationColor(notification.type);

                  return (
                    <div
                      key={notification.id}
                      className={cn(
                        "valk-interactive p-3",
                        !notification.read && "border-valk-cyan-soft/40 bg-slate-900/60"
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={cn("mt-0.5", iconColor)}>
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="text-xs font-medium text-slate-100">
                                {notification.title}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                {notification.message}
                              </p>
                            </div>
                            {!notification.read && (
                              <span className="h-2 w-2 rounded-full bg-valk-cyan-soft shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] text-slate-500">
                              {new Date(notification.createdAt).toLocaleString()}
                            </span>
                            {!notification.read && (
                              <Button
                                className="valk-button-ghost h-6 px-2 text-[10px]"
                                size="sm"
                                onClick={() => handleMarkRead(notification.id)}
                              >
                                MARK READ
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </div>
      </div>
    </div>
  );
}

