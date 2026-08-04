import { ShieldCheck, Clock, HelpCircle, AlertTriangle } from "lucide-react";

const CONFIG = {
  verified: { label: "Verified accessible", color: "bg-verified/10 text-verified", Icon: ShieldCheck },
  pending: { label: "Partially verified", color: "bg-pending/10 text-pending", Icon: Clock },
  unverified: { label: "Not yet verified", color: "bg-subtle/10 text-subtle", Icon: HelpCircle },
  reported: { label: "Reported", color: "bg-pending/10 text-pending", Icon: AlertTriangle },
  confirmed: { label: "Confirmed by community", color: "bg-barrier/10 text-barrier", Icon: AlertTriangle },
  resolved: { label: "Resolved", color: "bg-verified/10 text-verified", Icon: ShieldCheck },
};

export default function StatusBadge({ status, size = "sm" }) {
  const config = CONFIG[status] || CONFIG.unverified;
  const { label, color, Icon } = config;
  const pad = size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full font-medium ${color} ${pad}`}>
      <Icon size={size === "sm" ? 13 : 15} strokeWidth={2.5} />
      {label}
    </span>
  );
}
