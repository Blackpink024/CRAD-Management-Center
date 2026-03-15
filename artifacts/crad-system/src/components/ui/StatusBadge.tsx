import { Badge } from "@/components/ui/badge";

export type StatusType = 
  | "pending_payment" 
  | "payment_verified" 
  | "under_review" 
  | "pending_defense"
  | "for_final_approval"
  | "approved" 
  | "rejected" 
  | "pending" 
  | "verified" 
  | "unread" 
  | "read";

const statusConfig: Record<StatusType, { label: string; className: string }> = {
  pending_payment: { label: "Pending Payment", className: "bg-orange-100 text-orange-800 border-orange-200" },
  payment_verified: { label: "Payment Verified", className: "bg-blue-100 text-blue-800 border-blue-200" },
  under_review: { label: "Under Review", className: "bg-purple-100 text-purple-800 border-purple-200" },
  pending_defense: { label: "Pending Defense", className: "bg-indigo-100 text-indigo-800 border-indigo-200" },
  for_final_approval: { label: "For Final Approval", className: "bg-amber-100 text-amber-800 border-amber-200" },
  approved: { label: "Approved", className: "bg-green-100 text-green-800 border-green-200" },
  rejected: { label: "Rejected", className: "bg-red-100 text-red-800 border-red-200" },
  pending: { label: "Pending", className: "bg-orange-100 text-orange-800 border-orange-200" },
  verified: { label: "Verified", className: "bg-green-100 text-green-800 border-green-200" },
  unread: { label: "Unread", className: "bg-primary text-primary-foreground border-primary" },
  read: { label: "Read", className: "bg-muted text-muted-foreground border-muted-foreground/20" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const config = statusConfig[status as StatusType] || { label: status, className: "bg-gray-100 text-gray-800" };
  return (
    <Badge variant="outline" className={`font-medium px-2.5 py-0.5 whitespace-nowrap ${config.className} ${className || ""}`}>
      {config.label}
    </Badge>
  );
}
