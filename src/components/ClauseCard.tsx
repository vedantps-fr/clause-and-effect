import { ChevronDown } from "lucide-react";
import RiskBadge from "./RiskBadge";
import type { ClauseAnalysis } from "../lib/types";

interface ClauseCardProps {
  clause: ClauseAnalysis;
  expanded: boolean;
  onToggle: () => void;
}

function ClauseCard({ clause, expanded, onToggle }: ClauseCardProps) {
  const flagged = clause.risk !== "standard";
  const headlineIssue = clause.issues[0]?.label;

  return (
    <article
      className={`clause-card clause-card--${clause.risk}${expanded ? " is-open" : ""}`}
      id={clause.id}
    >
      <button
        type="button"
        className="clause-card__toggle"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-controls={`${clause.id}-detail`}
      >
        <span className="clause-card__number" aria-label={`Clause ${clause.number}`}>
          {String(clause.number).padStart(2, "0")}
        </span>
        <span className="clause-card__summary">
          <span className="clause-card__meta">
            <RiskBadge risk={clause.risk} />
            <span className="category-tag">{clause.categoryLabel}</span>
            {headlineIssue && flagged && (
              <span className="issue-tag">{headlineIssue}</span>
            )}
          </span>
          <span className="clause-card__text">{clause.text}</span>
        </span>
        <span className="clause-card__chevron" aria-hidden="true">
          <ChevronDown size={19} strokeWidth={2.2} className={expanded ? "is-open" : ""} />
        </span>
      </button>

      {expanded && (
        <div className="clause-card__detail" id={`${clause.id}-detail`}>
          <div className="detail-block">
            <h3>What it means</h3>
            <p>{clause.explanation}</p>
          </div>

          {clause.ask && (
            <div className="detail-block detail-block--ask">
              <h3>What to ask</h3>
              <p>{clause.ask}</p>
            </div>
          )}

          <div className="clause-card__signals">
            <span className="signal-chip">
              Topic read: {clause.categoryLabel} · {Math.round(clause.categoryConfidence * 100)}%
            </span>
            {flagged && (
              <span className="signal-chip">
                Risk model: {Math.round(clause.modelConfidence * 100)}% {clause.modelRisk}
              </span>
            )}
            {clause.issues.length === 0 && clause.modelSignals.length > 0 && (
              <span className="signal-chip signal-chip--quiet">
                Model noticed {clause.modelSignals.map((signal) => `“${signal}”`).join(", ")}
              </span>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default ClauseCard;
