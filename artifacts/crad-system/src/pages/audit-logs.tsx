import { useState } from "react";
import { useListAuditLogs, User } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Shield, Search } from "lucide-react";
import { format } from "date-fns";

export default function AuditLogs({ user }: { user: User }) {
  const [search, setSearch] = useState("");

  const { data: logs = [], isLoading } = useListAuditLogs({
    params: { query: { limit: 200 } },
    query: { refetchInterval: 30000 },
  });

  const filtered = (logs as any[]).filter((log: any) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (log.action?.toLowerCase().includes(s) || log.userName?.toLowerCase().includes(s));
  });

  return (
    <Layout user={user}>
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-3">
          <Shield className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-2xl font-bold text-foreground">Audit Logs</h1>
            <p className="text-sm text-muted-foreground">Complete record of all system activities</p>
          </div>
        </div>

        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Search by action or user..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {filtered.length} log entries
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="h-3 bg-muted rounded animate-pulse w-32" />
                    <div className="h-3 bg-muted rounded animate-pulse flex-1" />
                    <div className="h-3 bg-muted rounded animate-pulse w-24" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground">No audit logs found.</div>
            ) : (
              <ScrollArea className="h-[500px]">
                <div className="divide-y divide-border">
                  {filtered.map((log: any) => (
                    <div key={log.id} className="flex items-start gap-4 p-4 hover:bg-muted/30 transition-colors">
                      <div className="shrink-0 w-36">
                        <p className="text-xs text-muted-foreground">
                          {log.timestamp ? format(new Date(log.timestamp), "MMM d, yyyy") : ""}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {log.timestamp ? format(new Date(log.timestamp), "h:mm:ss a") : ""}
                        </p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-foreground">{log.action}</p>
                        {log.userName && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            by <span className="font-medium">{log.userName}</span>
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-xs text-muted-foreground font-mono">
                        #{log.id}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
