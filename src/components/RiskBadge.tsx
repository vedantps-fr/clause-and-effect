import type { RiskLevel } from "../lib/types";

const LABELS: Record<RiskLevel, string> = {
  high: "High concern",
  caution: "Worth asking",
  standard: "Looks standard",
};

interface RiskBadgeProps {
  risk: RiskLevel;
  label?: string;
  size?: "sm" | "md";
}

function RiskBadge({ risk, label, size = "sm" }: RiskBadgeProps) {
  return (
    <span className={`risk-badge risk-badge--${risk} risk-badge--${size}`}>
      <span className="risk-badge__dot" aria-hidden="true" />
      {label ?? LABELS[risk]}
    </span>
  );
}

export default RiskBadge;
