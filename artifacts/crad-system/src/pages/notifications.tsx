import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { useListNotifications, useMarkNotificationRead, useMarkAllNotificationsRead, User } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, CheckCheck, Circle } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function NotificationsPage({ user }: { user: User }) {
  const { toast } = useToast();
  const qc = useQueryClient();

  const { data: notifications = [], isLoading } = useListNotifications({
    query: { refetchInterval: 15000 },
  });

  const markReadMutation = useMarkNotificationRead({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["/api/notifications"] });
      },
    },
  });

  const markAllReadMutation = useMarkAllNotificationsRead({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["/api/notifications"] });
        toast({ title: "All notifications marked as read" });
      },
    },
  });

  const unreadCount = (notifications as any[]).filter((n: any) => n.status === "unread").length;

  return (
    <Layout user={user}>
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Bell className="h-6 w-6 text-primary" />
            <div>
              <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
              <p className="text-sm text-muted-foreground">
                {unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "All caught up!"}
              </p>
            </div>
          </div>
          {unreadCount > 0 && (
            <Button
              variant="outline"
              onClick={() => markAllReadMutation.mutate({})}
              disabled={markAllReadMutation.isPending}
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Mark All as Read
            </Button>
          )}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map(i => (
              <Card key={i}>
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded animate-pulse w-3/4 mb-1" />
                  <div className="h-3 bg-muted rounded animate-pulse w-1/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (notifications as any[]).length === 0 ? (
          <Card>
            <CardContent className="py-16 flex flex-col items-center gap-3">
              <BellOff className="h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">No notifications yet.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {(notifications as any[]).map((notif: any) => (
              <Card
                key={notif.id}
                className={`cursor-pointer transition-colors border ${notif.status === "unread" ? "bg-primary/5 border-primary/20" : "border-border"}`}
                onClick={() => {
                  if (notif.status === "unread") {
                    markReadMutation.mutate({ id: notif.id });
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 shrink-0">
                      {notif.status === "unread" ? (
                        <Circle className="h-2.5 w-2.5 fill-primary text-primary" />
                      ) : (
                        <Circle className="h-2.5 w-2.5 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${notif.status === "unread" ? "font-medium text-foreground" : "text-muted-foreground"}`}>
                        {notif.message}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {notif.createdAt ? format(new Date(notif.createdAt), "MMM d, yyyy 'at' h:mm a") : ""}
                      </p>
                    </div>
                    {notif.status === "unread" && (
                      <Badge variant="default" className="text-xs shrink-0">New</Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
