import { useState } from "react";
import { User, useListResearchRequests, useListReviews, useFinalApproval } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ClipboardCheck, Check, X, ChevronDown, ChevronUp, MessageSquare, User as UserIcon, Building } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

function AdviserRecommendation({ researchId }: { researchId: number }) {
  const { data: reviews } = useListReviews({ research_id: researchId });

  if (!reviews?.length) {
    return <p className="text-sm text-muted-foreground italic">No adviser review found.</p>;
  }

  const review = reviews[reviews.length - 1];
  const isApproved = review.decision === "approved";

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-muted-foreground">Adviser Recommendation:</span>
        <Badge variant={isApproved ? "default" : "destructive"} className={isApproved ? "bg-green-600" : ""}>
          {isApproved ? "Recommends Approval" : "Recommends Rejection"}
        </Badge>
      </div>
      {review.adviserName && (
        <p className="text-sm text-muted-foreground">Reviewed by <span className="font-medium text-foreground">{review.adviserName}</span></p>
      )}
      {review.feedback && (
        <div className="bg-muted/50 rounded-lg p-3 border">
          <div className="flex items-center gap-1.5 mb-1">
            <MessageSquare className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Adviser Feedback</span>
          </div>
          <p className="text-sm text-foreground">{review.feedback}</p>
        </div>
      )}
    </div>
  );
}

export default function FinalApproval({ user }: { user: User }) {
  const { data: allRequests, isLoading } = useListResearchRequests();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [remarks, setRemarks] = useState("");

  const finalApprovalMutation = useFinalApproval({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["/api/research"] });
        toast({ title: "Final decision recorded successfully." });
        setExpandedId(null);
        setRemarks("");
      },
      onError: (error: Error) => {
        toast({ title: "Failed to submit decision", description: error.message || "Please try again.", variant: "destructive" });
      },
    },
  });

  const pendingApproval = (allRequests ?? []).filter((r) => r.status === "for_final_approval");

  const handleDecision = (id: number, decision: "approved" | "rejected") => {
    finalApprovalMutation.mutate({
      id,
      data: { decision, remarks: remarks || undefined },
    });
  };

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <ClipboardCheck className="h-6 w-6 text-primary" />
          <div>
            <h1 className="text-3xl font-display font-bold tracking-tight">Final Approval</h1>
            <p className="text-muted-foreground mt-1">Review adviser recommendations and make the final decision after defense.</p>
          </div>
        </div>

        {isLoading ? (
          <div className="p-12 text-center text-muted-foreground">Loading requests...</div>
        ) : pendingApproval.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-16 flex flex-col items-center gap-3">
              <ClipboardCheck className="h-12 w-12 text-muted-foreground/30" />
              <p className="text-muted-foreground">No research pending final approval.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {pendingApproval.map((req) => {
              const isExpanded = expandedId === req.id;
              return (
                <Card key={req.id} className="overflow-hidden shadow-md border-border/50 hover:border-primary/30 transition-colors">
                  <div
                    className="p-6 flex items-center justify-between cursor-pointer bg-card"
                    onClick={() => {
                      setExpandedId(isExpanded ? null : req.id!);
                      if (!isExpanded) setRemarks("");
                    }}
                  >
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{req.researchTitle}</h3>
                        <StatusBadge status={req.status} />
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <UserIcon className="h-3.5 w-3.5" />
                          {req.researcherName}
                        </span>
                        <span className="flex items-center gap-1">
                          <Building className="h-3.5 w-3.5" />
                          {req.department}
                        </span>
                        {req.adviserName && (
                          <span>Adviser: <span className="font-medium text-foreground">{req.adviserName}</span></span>
                        )}
                        <span>Submitted {format(new Date(req.createdAt!), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                    <Button variant="ghost" size="icon">
                      {isExpanded ? <ChevronUp /> : <ChevronDown />}
                    </Button>
                  </div>

                  {isExpanded && (
                    <div className="bg-muted/20 border-t p-6 animate-in slide-in-from-top-2 space-y-5">
                      <AdviserRecommendation researchId={req.id!} />

                      <div className="space-y-2">
                        <label className="text-sm font-medium">Your Remarks (optional)</label>
                        <Textarea
                          value={remarks}
                          onChange={(e) => setRemarks(e.target.value)}
                          placeholder="Add any remarks or notes for the researcher..."
                          className="min-h-[100px] bg-background"
                        />
                      </div>

                      <div className="flex items-center justify-end gap-3 pt-2">
                        <Button
                          variant="destructive"
                          onClick={() => handleDecision(req.id!, "rejected")}
                          disabled={finalApprovalMutation.isPending}
                        >
                          <X className="mr-2 h-4 w-4" /> Reject
                        </Button>
                        <Button
                          className="bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-600/20"
                          onClick={() => handleDecision(req.id!, "approved")}
                          disabled={finalApprovalMutation.isPending}
                        >
                          <Check className="mr-2 h-4 w-4" /> Approve
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
