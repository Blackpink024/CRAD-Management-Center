import { User, useListResearchRequests, useListReviews, useSubmitReview, getListReviewsQueryKey, getListResearchRequestsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Check, X, ChevronDown, ChevronUp, ClipboardList, History, User as UserIcon, Building } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AdviserReviews({ user }: { user: User }) {
  const { data: allResearch, isLoading: loadingResearch } = useListResearchRequests();
  const { data: pastReviews, isLoading: loadingReviews } = useListReviews({ adviser_id: user.id });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [showPast, setShowPast] = useState(false);

  const submitMutation = useSubmitReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListResearchRequestsQueryKey() });
        toast({ title: "Review submitted successfully." });
        setExpandedId(null);
        setFeedback("");
      },
      onError: (error: Error) => {
        toast({ title: "Failed to submit review", description: error.message || "Please try again.", variant: "destructive" });
      },
    },
  });

  const handleDecision = (researchId: number, decision: "approved" | "rejected") => {
    submitMutation.mutate({
      data: { researchId, decision, feedback },
    });
  };

  const pendingReview = (allResearch ?? []).filter((r) => r.status === "under_review");

  const reviewMap = new Map(
    (pastReviews ?? []).map((rev) => [rev.researchId, rev])
  );

  const reviewedResearch = (allResearch ?? []).filter(
    (r) => reviewMap.has(r.id!) && r.status !== "under_review"
  );

  const isLoading = loadingResearch || loadingReviews;

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Assigned Reviews</h1>
          <p className="text-muted-foreground mt-1">Review research proposals assigned to you and provide feedback.</p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <ClipboardList className="h-4 w-4" />
            Pending Review ({pendingReview.length})
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-muted-foreground">Loading assignments...</div>
          ) : pendingReview.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-12 text-center text-muted-foreground">
                No research proposals are waiting for your review.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pendingReview.map((req) => {
                const isExpanded = expandedId === req.id;
                return (
                  <Card key={req.id} className="overflow-hidden shadow-md border-border/50 hover:border-primary/30 transition-colors">
                    <div
                      className="p-6 flex items-center justify-between cursor-pointer bg-card"
                      onClick={() => {
                        setExpandedId(isExpanded ? null : req.id!);
                        if (!isExpanded) setFeedback("");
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
                        </div>
                      </div>
                      <Button variant="ghost" size="icon">
                        {isExpanded ? <ChevronUp /> : <ChevronDown />}
                      </Button>
                    </div>

                    {isExpanded && (
                      <div className="bg-muted/20 border-t p-6 animate-in slide-in-from-top-2">
                        {req.description && (
                          <div className="mb-4 p-4 bg-muted/30 rounded-lg border">
                            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Abstract</p>
                            <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{req.description}</p>
                          </div>
                        )}
                        <div className="space-y-4">
                          <h4 className="font-medium text-sm text-foreground">Your Feedback</h4>
                          <Textarea
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            placeholder="Type your detailed feedback here... (Required for rejection)"
                            className="min-h-[150px] bg-background"
                          />
                          <div className="flex items-center justify-end gap-3 pt-2">
                            <Button
                              variant="destructive"
                              className="hover-elevate active-elevate-2"
                              onClick={() => handleDecision(req.id!, "rejected")}
                              disabled={submitMutation.isPending || feedback.length < 5}
                            >
                              <X className="mr-2 h-4 w-4" /> Reject Proposal
                            </Button>
                            <Button
                              className="bg-green-600 hover:bg-green-700 text-white hover-elevate active-elevate-2 shadow-md shadow-green-600/20"
                              onClick={() => handleDecision(req.id!, "approved")}
                              disabled={submitMutation.isPending}
                            >
                              <Check className="mr-2 h-4 w-4" /> Approve Proposal
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          )}
        </div>

        {reviewedResearch.length > 0 && (
          <div className="space-y-2 pt-4 border-t">
            <button
              onClick={() => setShowPast(!showPast)}
              className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
            >
              <History className="h-4 w-4" />
              Past Reviews ({reviewedResearch.length})
              {showPast ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {showPast && (
              <div className="space-y-3 mt-2">
                {reviewedResearch.map((req) => {
                  const review = reviewMap.get(req.id!);
                  return (
                    <Card key={req.id} className="border-border/30 shadow-sm bg-muted/10">
                      <CardContent className="p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-3 mb-1">
                              <h3 className="font-medium truncate">{req.researchTitle}</h3>
                              <StatusBadge status={req.status} />
                            </div>
                            <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <UserIcon className="h-3 w-3" />
                                {req.researcherName}
                              </span>
                              {review && (
                                <span>
                                  Your decision:{" "}
                                  <span className={review.decision === "approved" ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                                    {review.decision === "approved" ? "Approved" : "Rejected"}
                                  </span>
                                </span>
                              )}
                            </div>
                            {review?.feedback && (
                              <p className="text-sm text-muted-foreground mt-2 italic border-l-2 border-muted pl-3">
                                "{review.feedback}"
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Layout>
  );
}
