import { User, useListResearchRequests } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { format } from "date-fns";
import { Link } from "wouter";
import { ChevronRight, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function ResearchList({ user, isMyRequests = false }: { user: User, isMyRequests?: boolean }) {
  const params = isMyRequests ? { researcher_id: user.id } : {};
  const { data: requests, isLoading } = useListResearchRequests(params);

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">
              {isMyRequests ? "My Requests" : "Research Requests"}
            </h1>
            <p className="text-muted-foreground mt-1">
              {isMyRequests ? "Track the status of your submissions." : "Manage and review all incoming proposals."}
            </p>
          </div>
          
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search proposals..." className="pl-9 h-10 rounded-full" />
            </div>
            <Button variant="outline" size="icon" className="rounded-full h-10 w-10">
              <Filter className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <Card className="border-none shadow-lg">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 text-center text-muted-foreground">Loading requests...</div>
            ) : !requests?.length ? (
              <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
                <div className="h-16 w-16 bg-muted rounded-full flex items-center justify-center mb-4">
                  <Search className="h-8 w-8 opacity-20" />
                </div>
                <h3 className="text-lg font-medium text-foreground">No requests found</h3>
                <p>There are no research proposals matching your criteria.</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {requests.map((req) => (
                  <Link 
                    key={req.id} 
                    href={`/research/requests/${req.id}`}
                    className="block p-4 sm:p-6 hover:bg-muted/30 transition-colors group"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-1">
                          <h3 className="text-lg font-semibold text-foreground truncate group-hover:text-primary transition-colors">
                            {req.researchTitle}
                          </h3>
                          <StatusBadge status={req.status} />
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="font-medium text-foreground/80">{req.researcherName}</span>
                          <span className="hidden sm:inline">•</span>
                          <span>{req.department}</span>
                          <span className="hidden sm:inline">•</span>
                          <span>Submitted on {format(new Date(req.createdAt!), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 flex-none">
                        {req.adviserName && (
                          <div className="text-sm text-right hidden lg:block">
                            <p className="text-muted-foreground text-xs uppercase tracking-wider font-semibold">Adviser</p>
                            <p className="font-medium text-foreground">{req.adviserName}</p>
                          </div>
                        )}
                        <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors group-hover:translate-x-1" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
