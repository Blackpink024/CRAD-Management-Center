import { useState } from "react";
import { User, useListResearchRequests, useSubmitPayment, useSubmitDefenseGrade, CreatePaymentRequest } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { format } from "date-fns";
import { Link } from "wouter";
import { ChevronRight, Search, Filter, CreditCard, GraduationCap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function ResearchList({ user, isMyRequests = false }: { user: User, isMyRequests?: boolean }) {
  const params = isMyRequests ? { researcher_id: user.id } : {};
  const { data: requests, isLoading } = useListResearchRequests(params);
  const { toast } = useToast();
  const qc = useQueryClient();

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<{ id: number; title: string } | null>(null);
  const [amount, setAmount] = useState("");
  const [receiptRef, setReceiptRef] = useState("");
  const [defenseGrade, setDefenseGrade] = useState("");
  const [defenseProofFile, setDefenseProofFile] = useState("");

  const submitDefenseGrade = useSubmitDefenseGrade({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["/api/research"] });
        setGradeOpen(false);
        setSelectedRequest(null);
        setDefenseGrade("");
        setDefenseProofFile("");
        toast({ title: "Defense grade submitted. Awaiting staff final approval." });
      },
      onError: (error: Error) => {
        toast({ title: "Grade submission failed", description: error.message || "Please try again.", variant: "destructive" });
      },
    },
  });

  const submitPayment = useSubmitPayment({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: ["/api/research"] });
        setPaymentOpen(false);
        setSelectedRequest(null);
        setAmount("");
        setReceiptRef("");
        toast({ title: "Payment submitted successfully. Awaiting staff verification." });
      },
      onError: (error: Error) => {
        toast({ title: "Payment submission failed", description: error.message || "Please try again.", variant: "destructive" });
      },
    },
  });

  const handleSubmitPayment = () => {
    if (!selectedRequest || !amount || Number(amount) < 0) return;
    const payload: CreatePaymentRequest = {
      researchId: selectedRequest.id,
      amount: Number(amount),
      receiptFile: receiptRef || undefined,
    };
    submitPayment.mutate({ data: payload });
  };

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
                          <span className="hidden sm:inline">&bull;</span>
                          <span>{req.department}</span>
                          <span className="hidden sm:inline">&bull;</span>
                          <span>Submitted on {format(new Date(req.createdAt!), "MMM d, yyyy")}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 flex-none">
                        {isMyRequests && req.status === "pending_payment" && (
                          <Button
                            size="sm"
                            className="gap-1.5"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setSelectedRequest({ id: req.id!, title: req.researchTitle! });
                              setAmount("");
                              setReceiptRef("");
                              setPaymentOpen(true);
                            }}
                          >
                            <CreditCard className="h-4 w-4" />
                            Submit Payment
                          </Button>
                        )}
                        {isMyRequests && req.status === "pending_defense" && req.defenseScheduledAt && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="gap-1.5 border-indigo-300 text-indigo-700 hover:bg-indigo-50"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setSelectedRequest({ id: req.id!, title: req.researchTitle! });
                              setDefenseGrade("");
                              setDefenseProofFile("");
                              setGradeOpen(true);
                            }}
                          >
                            <GraduationCap className="h-4 w-4" />
                            Submit Defense Grade
                          </Button>
                        )}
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

      <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Submit Payment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Research Title</label>
              <Input value={selectedRequest?.title ?? ""} disabled className="bg-muted/50" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Amount (PHP) <span className="text-destructive">*</span></label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Receipt Reference / OR Number</label>
              <Input
                placeholder="e.g. OR-2026-001 or bank ref number"
                value={receiptRef}
                onChange={(e) => setReceiptRef(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Optional. Enter official receipt or bank reference number.</p>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setPaymentOpen(false)}>Cancel</Button>
              <Button
                onClick={handleSubmitPayment}
                disabled={submitPayment.isPending || !amount || Number(amount) < 0}
              >
                {submitPayment.isPending ? "Submitting..." : "Submit Payment"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={gradeOpen} onOpenChange={setGradeOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <DialogHeader>
            <DialogTitle>Submit Defense Grade</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Research Title</label>
              <Input value={selectedRequest?.title ?? ""} disabled className="bg-muted/50" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Final Defense Grade <span className="text-destructive">*</span></label>
              <Input
                placeholder="e.g. 1.25, A, 95, Passed"
                value={defenseGrade}
                onChange={(e) => setDefenseGrade(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Enter the grade or rating you received from your final defense panel.</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Proof Document URL <span className="text-destructive">*</span></label>
              <Input
                placeholder="e.g. https://drive.google.com/file/d/..."
                value={defenseProofFile}
                onChange={(e) => setDefenseProofFile(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Provide a link to your grade sheet, panel certification, or any official defense document.</p>
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="outline" onClick={() => setGradeOpen(false)}>Cancel</Button>
              <Button
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
                onClick={() => {
                  if (!selectedRequest || !defenseGrade.trim() || !defenseProofFile.trim()) return;
                  submitDefenseGrade.mutate({ id: selectedRequest.id, data: { grade: defenseGrade.trim(), proofFile: defenseProofFile.trim() } });
                }}
                disabled={submitDefenseGrade.isPending || !defenseGrade.trim() || !defenseProofFile.trim()}
              >
                {submitDefenseGrade.isPending ? "Submitting..." : "Submit Grade"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
