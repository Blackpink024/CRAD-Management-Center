import { User, useListPayments, useVerifyPayment, getListPaymentsQueryKey, getListResearchRequestsQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { Download, CheckCircle, Clock } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function PaymentsList({ user }: { user: User }) {
  const { data: payments, isLoading } = useListPayments();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const verifyMutation = useVerifyPayment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPaymentsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getListResearchRequestsQueryKey() });
        toast({ title: "Payment Verified", description: "The proposal has been moved to the review queue." });
      }
    }
  });

  return (
    <Layout user={user}>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Payments Verification</h1>
          <p className="text-muted-foreground mt-1">Review and approve submitted payment receipts.</p>
        </div>

        <Card className="border-none shadow-lg">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-12 text-center text-muted-foreground">Loading payments...</div>
            ) : !payments?.length ? (
              <div className="p-12 text-center text-muted-foreground">No payments to verify.</div>
            ) : (
              <div className="divide-y divide-border/50">
                {payments.map((payment) => (
                  <div key={payment.id} className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 hover:bg-muted/20 transition-colors">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-lg">{payment.researchTitle}</h3>
                        <StatusBadge status={payment.paymentStatus} />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1 font-medium text-foreground">
                          <span className="text-primary font-bold text-base">${Number(payment.amount ?? 0).toFixed(2)}</span>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {format(new Date(payment.createdAt!), "MMM d, yyyy h:mm a")}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full lg:w-auto">
                      {payment.receiptFile && (
                        <Button variant="outline" size="sm" className="hover-elevate bg-white">
                          <Download className="mr-2 h-4 w-4" /> Receipt
                        </Button>
                      )}
                      
                      {payment.paymentStatus === 'pending' && (
                        <Button 
                          onClick={() => verifyMutation.mutate({ id: payment.id })}
                          disabled={verifyMutation.isPending}
                          className="bg-green-600 hover:bg-green-700 text-white hover-elevate active-elevate-2 shadow-md shadow-green-600/20"
                        >
                          <CheckCircle className="mr-2 h-4 w-4" /> Verify Payment
                        </Button>
                      )}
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
