import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type Status = "submitted" | "in-progress" | "scheduled" | "resolved" | "closed" | "paid" | "pending" | "overdue";

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

const statusConfig = {
  submitted: {
    label: "Submitted",
    className: "bg-info/10 text-info border-info/20 hover:bg-info/20",
  },
  "in-progress": {
    label: "In Progress",
    className: "bg-warning/10 text-warning border-warning/20 hover:bg-warning/20",
  },
  scheduled: {
    label: "Scheduled",
    className: "bg-accent/10 text-accent-foreground border-accent/20 hover:bg-accent/20",
  },
  resolved: {
    label: "Resolved",
    className: "bg-success/10 text-success border-success/20 hover:bg-success/20",
  },
  closed: {
    label: "Closed",
    className: "bg-muted text-muted-foreground border-border hover:bg-muted",
  },
  paid: {
    label: "Paid",
    className: "bg-success/10 text-success border-success/20 hover:bg-success/20",
  },
  pending: {
    label: "Pending",
    className: "bg-warning/10 text-warning border-warning/20 hover:bg-warning/20",
  },
  overdue: {
    label: "Overdue",
    className: "bg-error/10 text-error border-error/20 hover:bg-error/20",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = statusConfig[status];
  
  return (
    <Badge 
      variant="outline" 
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  );
}
