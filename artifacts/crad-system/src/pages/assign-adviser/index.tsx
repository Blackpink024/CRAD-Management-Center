import { User, useListResearchRequests, useListUsers, useAssignAdviser, getListResearchRequestsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { UserPlus } from "lucide-react";

export default function AssignAdviserPage({ user }: { user: User }) {
  const { data: requests } = useListResearchRequests({ status: "payment_verified" });
  const { data: advisers } = useListUsers({ role: "adviser" });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [assignments, setAssignments] = useState<Record<number, string>>({});

  const assignMutation = useAssignAdviser({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListResearchRequestsQueryKey() });
        toast({ title: "Adviser Assigned Successfully" });
      }
    }
  });

  const handleAssign = (reqId: number) => {
    const adviserId = Number(assignments[reqId]);
    if (!adviserId) return;
    assignMutation.mutate({ id: reqId, data: { adviserId } });
  };

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Assign Advisers</h1>
          <p className="text-muted-foreground mt-1">Assign reviewers to payment-verified proposals.</p>
        </div>

        <Card className="shadow-md border-border/50">
          <CardContent className="p-0">
            {!requests?.length ? (
              <div className="p-12 text-center text-muted-foreground">No proposals waiting for adviser assignment.</div>
            ) : (
              <div className="divide-y">
                {requests.filter(r => !r.assignedAdviser).map((req) => (
                  <div key={req.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{req.researchTitle}</h3>
                      <p className="text-sm text-muted-foreground">By {req.researcherName} • {req.department}</p>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full md:w-auto">
                      <Select onValueChange={(val) => setAssignments(prev => ({...prev, [req.id]: val}))}>
                        <SelectTrigger className="w-full md:w-[240px] h-10">
                          <SelectValue placeholder="Select an adviser..." />
                        </SelectTrigger>
                        <SelectContent>
                          {advisers?.map(adv => (
                            <SelectItem key={adv.id} value={adv.id.toString()}>{adv.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button 
                        onClick={() => handleAssign(req.id)}
                        disabled={!assignments[req.id] || assignMutation.isPending}
                        className="bg-primary hover:bg-primary/90 font-medium"
                      >
                        <UserPlus className="mr-2 h-4 w-4" /> Assign
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
