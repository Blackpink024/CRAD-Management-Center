import { User, useGetResearchRequest, useUpdateResearchRequest, getGetResearchRequestQueryKey, useListReviews } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Link, useParams, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Download, Edit, Building, User as UserIcon, Calendar, DollarSign, CheckCircle, MessageSquare, ClipboardCheck, FileText, GraduationCap, CalendarClock, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function ResearchDetail({ user }: { user: User }) {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: req, isLoading } = useGetResearchRequest(Number(id));
  const { data: reviews } = useListReviews({ research_id: Number(id) });
  
  const updateStatusMutation = useUpdateResearchRequest({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetResearchRequestQueryKey(Number(id)) });
        toast({ title: "Status Updated" });
      }
    }
  });

  if (isLoading) {
    return <Layout user={user}><div className="p-12 text-center">Loading details...</div></Layout>;
  }

  if (!req) {
    return <Layout user={user}><div className="p-12 text-center text-red-500">Request not found.</div></Layout>;
  }

  return (
    <Layout user={user}>
      <div className="space-y-6 max-w-5xl mx-auto">
        <Button variant="ghost" onClick={() => window.history.back()} className="mb-2 -ml-4 hover-elevate">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to List
        </Button>

        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <StatusBadge status={req.status} className="text-sm px-3 py-1" />
              <span className="text-sm text-muted-foreground font-medium">ID: #{req.id}</span>
            </div>
            <h1 className="text-4xl font-display font-bold tracking-tight text-foreground">{req.researchTitle}</h1>
          </div>

          {/* Action buttons based on role and status */}
          <div className="flex gap-3">
            {req.proposalFile && (
              <Button variant="outline" className="hover-elevate">
                <Download className="mr-2 h-4 w-4" /> Download PDF
              </Button>
            )}
            {(user.role === 'admin' || user.role === 'staff') && req.status === 'under_review' && (
              <Button 
                onClick={() => updateStatusMutation.mutate({ id: req.id, data: { status: 'approved' } })}
                disabled={updateStatusMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white hover-elevate active-elevate-2"
              >
                Force Approve
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-border/50 shadow-md">
              <CardHeader className="bg-muted/20 border-b pb-4">
                <CardTitle className="text-lg flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Abstract & Details
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 prose max-w-none">
                <p className="text-foreground/90 leading-relaxed whitespace-pre-wrap">
                  {req.description || "No description provided."}
                </p>
              </CardContent>
            </Card>
            
            {/* Timeline placeholder - purely visual for UI completion */}
            <Card className="border-border/50 shadow-md">
              <CardHeader className="border-b pb-4">
                <CardTitle className="text-lg">Progress Timeline</CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="relative border-l-2 border-primary/20 ml-3 space-y-8">
                  <div className="relative pl-6">
                    <div className="absolute -left-[21px] top-1 h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <div className="h-3 w-3 rounded-full bg-primary" />
                    </div>
                    <h4 className="font-semibold text-foreground">Submitted</h4>
                    <p className="text-sm text-muted-foreground">{format(new Date(req.createdAt!), "PPP p")}</p>
                  </div>
                  
                  {['payment_verified', 'under_review', 'pending_defense', 'for_final_approval', 'approved'].includes(req.status) && (
                    <div className="relative pl-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="absolute -left-[21px] top-1 h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-blue-600" />
                      </div>
                      <h4 className="font-semibold text-foreground">Payment Verified</h4>
                      <p className="text-sm text-muted-foreground">Cleared by Finance</p>
                    </div>
                  )}

                  {['under_review', 'pending_defense', 'for_final_approval', 'approved'].includes(req.status) && (
                    <div className="relative pl-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="absolute -left-[21px] top-1 h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-purple-600" />
                      </div>
                      <h4 className="font-semibold text-foreground">Under Review</h4>
                      <p className="text-sm text-muted-foreground">Adviser assigned and reviewing</p>
                    </div>
                  )}

                  {['pending_defense', 'for_final_approval', 'approved'].includes(req.status) && (
                    <div className="relative pl-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="absolute -left-[21px] top-1 h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                        <CalendarClock className="h-5 w-5 text-indigo-600" />
                      </div>
                      <h4 className="font-semibold text-foreground">Pending Defense</h4>
                      <p className="text-sm text-muted-foreground">
                        {req.defenseScheduledAt
                          ? `Defense scheduled for ${format(new Date(req.defenseScheduledAt), "PPP p")}`
                          : "Adviser approved — awaiting defense scheduling"}
                      </p>
                    </div>
                  )}

                  {['for_final_approval', 'approved', 'rejected'].includes(req.status) && (
                    <div className="relative pl-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="absolute -left-[21px] top-1 h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center">
                        <GraduationCap className="h-5 w-5 text-amber-600" />
                      </div>
                      <h4 className="font-semibold text-foreground">Defense Grade Submitted</h4>
                      <p className="text-sm text-muted-foreground">
                        {req.defenseGrade
                          ? `Grade: ${req.defenseGrade} — awaiting final decision`
                          : "Awaiting final staff decision"}
                      </p>
                      {req.defenseProofFile && (
                        <a
                          href={req.defenseProofFile}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 mt-1 text-sm text-amber-700 hover:text-amber-900 underline underline-offset-2"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Proof Document
                        </a>
                      )}
                    </div>
                  )}

                  {req.status === 'approved' && (
                    <div className="relative pl-6 animate-in fade-in slide-in-from-bottom-4">
                      <div className="absolute -left-[21px] top-1 h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <h4 className="font-semibold text-foreground">Approved</h4>
                      <p className="text-sm text-muted-foreground">Clearance granted!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {['pending_defense', 'for_final_approval'].includes(req.status) && reviews && reviews.length > 0 && (() => {
              const review = reviews[reviews.length - 1];
              const isApproved = review.decision === "approved";
              return (
                <Card className="border-amber-200 shadow-md bg-amber-50/30">
                  <CardHeader className="bg-amber-50/50 border-b border-amber-200 pb-4">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MessageSquare className="h-5 w-5 text-amber-600" />
                      Adviser Recommendation
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-muted-foreground">Decision:</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${isApproved ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {isApproved ? "Recommends Approval" : "Recommends Rejection"}
                      </span>
                    </div>
                    {review.adviserName && (
                      <p className="text-sm text-muted-foreground">Reviewed by <span className="font-medium text-foreground">{review.adviserName}</span></p>
                    )}
                    {review.feedback && (
                      <div className="bg-white rounded-lg p-4 border border-amber-100">
                        <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-1">Feedback</p>
                        <p className="text-sm text-foreground leading-relaxed">{review.feedback}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })()}
          </div>

          <div className="space-y-6">
            <Card className="border-border/50 shadow-md">
              <CardHeader className="bg-muted/20 border-b pb-4">
                <CardTitle className="text-lg">Metadata</CardTitle>
              </CardHeader>
              <CardContent className="p-0 divide-y">
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><UserIcon className="h-3 w-3"/> Researcher</span>
                  <span className="font-medium">{req.researcherName}</span>
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Building className="h-3 w-3"/> Department</span>
                  <span className="font-medium">{req.department}</span>
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><DollarSign className="h-3 w-3"/> Budget</span>
                  <span className="font-medium text-primary">${Number(req.budget ?? 0).toFixed(2)}</span>
                </div>
                <div className="p-4 flex flex-col gap-1">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1"><Calendar className="h-3 w-3"/> Created Date</span>
                  <span className="font-medium">{format(new Date(req.createdAt!), "PPP")}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 shadow-md bg-gradient-to-br from-accent/5 to-accent/10">
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-1 flex items-center gap-2">
                  <UserIcon className="h-4 w-4 text-accent" /> Assigned Adviser
                </h3>
                {req.adviserName ? (
                  <p className="text-lg font-medium">{req.adviserName}</p>
                ) : (
                  <p className="text-muted-foreground italic text-sm">Not yet assigned</p>
                )}
                
                {(user.role === 'staff' || user.role === 'admin') && !req.adviserName && req.status === 'payment_verified' && (
                  <Button asChild className="w-full mt-4" variant="default">
                    <Link href={`/assign-adviser`}>Go to Assignment Panel</Link>
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
