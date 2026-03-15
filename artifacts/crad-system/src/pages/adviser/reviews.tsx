import { User, useListReviews, useSubmitReview, getListReviewsQueryKey, getListResearchRequestsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { Check, X, ChevronDown, ChevronUp } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function AdviserReviews({ user }: { user: User }) {
  const { data: reviews, isLoading } = useListReviews({ adviser_id: user.id });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  const submitMutation = useSubmitReview({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReviewsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListResearchRequestsQueryKey() });
        toast({ title: "Review Submitted" });
        setExpandedId(null);
        setFeedback("");
      }
    }
  });

  const handleDecision = (id: number, decision: "approved" | "rejected") => {
    submitMutation.mutate({ 
      data: { researchId: id, decision, feedback } 
    });
  };

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Assigned Reviews</h1>
          <p className="text-muted-foreground mt-1">Review research proposals and provide feedback.</p>
        </div>

        <div className="space-y-4">
          {isLoading ? (
            <div className="p-12 text-center">Loading assignments...</div>
          ) : !reviews?.length ? (
            <Card className="border-dashed"><CardContent className="p-12 text-center text-muted-foreground">No pending reviews assigned to you.</CardContent></Card>
          ) : (
            reviews.map((rev) => {
              const isExpanded = expandedId === rev.researchId;
              return (
                <Card key={rev.id} className="overflow-hidden shadow-md border-border/50 hover:border-primary/30 transition-colors">
                  <div 
                    className="p-6 flex items-center justify-between cursor-pointer bg-card"
                    onClick={() => setExpandedId(isExpanded ? null : rev.researchId)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-lg">{rev.researchTitle}</h3>
                        <StatusBadge status={rev.decision === "pending" ? "under_review" : rev.decision} />
                      </div>
                      <p className="text-sm text-muted-foreground">Assigned on: {rev.reviewDate ? new Date(rev.reviewDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                    <Button variant="ghost" size="icon">
                      {isExpanded ? <ChevronUp /> : <ChevronDown />}
                    </Button>
                  </div>
                  
                  {isExpanded && (
                    <div className="bg-muted/20 border-t p-6 animate-in slide-in-from-top-2">
                      <div className="space-y-4">
                        <h4 className="font-medium text-sm text-foreground">Provide Feedback</h4>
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
                            onClick={() => handleDecision(rev.researchId, "rejected")}
                            disabled={submitMutation.isPending || feedback.length < 5}
                          >
                            <X className="mr-2 h-4 w-4" /> Reject Proposal
                          </Button>
                          <Button 
                            className="bg-green-600 hover:bg-green-700 text-white hover-elevate active-elevate-2 shadow-md shadow-green-600/20"
                            onClick={() => handleDecision(rev.researchId, "approved")}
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
            })
          )}
        </div>
      </div>
    </Layout>
  );
}
