import { User, useGetReportSummary, useListResearchRequests, useListAnnouncements, useListEvents } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { FileText, Clock, CheckCircle2, XCircle, Calendar, BellRing } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function Dashboard({ user }: { user: User }) {
  // Fetch specific data based on roles
  const { data: summary } = useGetReportSummary({ query: { enabled: user.role === 'admin' } });
  
  const { data: myRequests } = useListResearchRequests(
    { researcher_id: user.id },
    { query: { enabled: user.role === 'student' } }
  );

  const { data: assignedRequests } = useListResearchRequests(
    { adviser_id: user.id },
    { query: { enabled: user.role === 'adviser' } }
  );

  const { data: announcements } = useListAnnouncements();
  const { data: events } = useListEvents();

  const renderAdminStats = () => {
    if (!summary) return null;
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[
          { title: "Total Requests", value: summary.totalRequests, icon: FileText, color: "text-blue-500", bg: "bg-blue-100" },
          { title: "Pending Payment", value: summary.pendingPayment, icon: Clock, color: "text-orange-500", bg: "bg-orange-100" },
          { title: "Approved", value: summary.approved, icon: CheckCircle2, color: "text-green-500", bg: "bg-green-100" },
          { title: "Rejected", value: summary.rejected, icon: XCircle, color: "text-red-500", bg: "bg-red-100" },
        ].map((stat, i) => (
          <Card key={i} className="hover-elevate transition-all duration-300 border-border/50">
            <CardContent className="p-6 flex items-center gap-4">
              <div className={`p-4 rounded-2xl ${stat.bg}`}>
                <stat.icon className={`h-8 w-8 ${stat.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                <h3 className="text-3xl font-display font-bold mt-1">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  };

  const renderStudentStats = () => {
    if (!myRequests) return null;
    const total = myRequests.length;
    const approved = myRequests.filter(r => r.status === 'approved').length;
    const pending = myRequests.filter(r => r.status === 'under_review' || r.status === 'pending_payment' || r.status === 'payment_verified').length;

    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-1">My Proposals</h3>
            <p className="text-4xl font-display font-bold">{total}</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Approved</h3>
            <p className="text-4xl font-display font-bold text-green-600">{approved}</p>
          </CardContent>
        </Card>
        <Card className="hover-elevate">
          <CardContent className="p-6">
            <h3 className="text-sm font-medium text-muted-foreground mb-1">Pending Action</h3>
            <p className="text-4xl font-display font-bold text-orange-500">{pending}</p>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <Layout user={user}>
      <div className="flex flex-col space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Welcome back, {user.name}. Here is your overview.</p>
        </div>

        {user.role === 'admin' && renderAdminStats()}
        {user.role === 'student' && renderStudentStats()}
        {user.role === 'adviser' && (
          <div className="mb-8">
            <Card className="bg-primary text-primary-foreground border-none">
              <CardContent className="p-8">
                <h2 className="text-2xl font-display font-bold mb-2">Assigned Proposals</h2>
                <p className="opacity-90 mb-6">You have {(assignedRequests ?? []).filter(r => r.status === 'under_review').length} proposals awaiting your review.</p>
                <Button variant="secondary" asChild className="hover-elevate active-elevate-2 font-semibold">
                  <Link href="/adviser/reviews">View Assignments</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Feed Column */}
          <div className="space-y-8">
            <Card className="shadow-sm">
              <CardHeader className="border-b pb-4">
                <CardTitle className="flex items-center gap-2">
                  <BellRing className="h-5 w-5 text-primary" />
                  Recent Announcements
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {announcements?.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No announcements yet.</div>
                ) : (
                  <div className="divide-y">
                    {announcements?.slice(0, 3).map((ann) => (
                      <div key={ann.id} className="p-6 hover:bg-muted/50 transition-colors">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-foreground">{ann.title}</h4>
                          <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-md">
                            {format(new Date(ann.createdAt!), "MMM d, yyyy")}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground leading-relaxed">{ann.content}</p>
                        <p className="text-xs mt-3 text-muted-foreground font-medium">Posted by: {ann.createdByName}</p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="shadow-sm">
              <CardHeader className="border-b pb-4">
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-accent" />
                  Upcoming Events
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {events?.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No upcoming events.</div>
                ) : (
                  <div className="divide-y">
                    {events?.slice(0, 4).map((evt) => (
                      <div key={evt.id} className="p-4 flex gap-4 hover:bg-muted/50 transition-colors">
                        <div className="flex-none w-14 h-14 bg-primary/10 rounded-xl flex flex-col items-center justify-center text-primary border border-primary/20">
                          <span className="text-xs font-bold uppercase">{format(new Date(evt.eventDate), "MMM")}</span>
                          <span className="text-lg font-display font-bold leading-none">{format(new Date(evt.eventDate), "d")}</span>
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold">{evt.eventTitle}</h4>
                          {evt.location && <p className="text-xs text-muted-foreground mt-1">📍 {evt.location}</p>}
                          {evt.researchTitle && <p className="text-xs text-primary font-medium mt-1 truncate">For: {evt.researchTitle}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
