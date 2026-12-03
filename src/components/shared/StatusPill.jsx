import { cn } from "@/lib/utils";

const TONES = {
  positive: "border-[#D3DACA] bg-[#E9EDE4] text-[#2F4636]",
  warning: "border-[#E4D6B8] bg-[#F4EDDC] text-[#6E5323]",
  danger: "border-[#E3C9C0] bg-[#F3E4DF] text-[#7C3A2B]",
  info: "border-[#D6DCD2] bg-[#EEF1EC] text-[#35483A]",
  neutral: "border-[#DEDAD0] bg-[#F1EFE9] text-[#55564F]",
};

const DOTS = {
  positive: "bg-[#4C6A50]",
  warning: "bg-[#A57C33]",
  danger: "bg-[#9B4A3B]",
  info: "bg-[#546B55]",
  neutral: "bg-[#8A8A80]",
};

const MAP = {
  Active: "positive",
  Paid: "positive",
  Occupied: "positive",
  Completed: "positive",
  Valid: "positive",
  Low: "neutral",
  Expiring: "warning",
  "Pending Renewal": "warning",
  Pending: "warning",
  Partial: "warning",
  Notice: "warning",
  "In Progress": "info",
  Medium: "info",
  Open: "info",
  Overdue: "danger",
  Expired: "danger",
  Urgent: "danger",
  High: "danger",
  Vacant: "warning",
  Maintenance: "neutral",
  Cancelled: "neutral",
  "Under Renovation": "warning",
  "Off-Market": "neutral",
  Past: "neutral",
};

export function toneFor(value) {
  return MAP[value] || "neutral";
}

export function StatusPill({ value, tone, className }) {
  if (!value) return <span className="text-muted-foreground">—</span>;
  const resolved = tone || toneFor(value);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-[3px] text-[11px] font-medium leading-none",
        TONES[resolved],
        className
      )}
    >
      <span className={cn("h-[5px] w-[5px] rounded-full", DOTS[resolved])} />
      {value}
    </span>
  );
}

export default StatusPill;