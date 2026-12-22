import { useState } from "react";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import ClauseCard from "../components/ClauseCard";
import CopyButton from "../components/CopyButton";
import RiskBadge from "../components/RiskBadge";
import type { LeaseAnalysis, RiskLevel } from "../lib/types";

interface ReviewProps {
  analysis: LeaseAnalysis;
  sourceLabel: string;
  onReset: () => void;
}

type Filter = "flagged" | "all";

function scoreRisk(score: number): RiskLevel {
  if (score >= 65) return "high";
  if (score >= 40) return "caution";
  return "standard";
}

function Review({ analysis, sourceLabel, onReset }: ReviewProps) {
  const [filter, setFilter] = useState<Filter>(analysis.flagged > 0 ? "flagged" : "all");
  const flaggedClauses = analysis.clauses
    .filter((clause) => clause.risk !== "standard")
    .slice()
    .sort((a, b) => {
      const order = { high: 0, caution: 1, standard: 2 } as const;
      return order[a.risk] - order[b.risk] || a.number - b.number;
    });
  const [expandedId, setExpandedId] = useState<string | null>(flaggedClauses[0]?.id ?? null);

  const visibleClauses = filter === "flagged" ? flaggedClauses : analysis.clauses;

  const verdictRisk = scoreRisk(analysis.riskScore);
  const flagged = analysis.flagged;

  return (
    <main id="main-content" className="shell shell--review">
      <button type="button" className="back-link" onClick={onReset}>
        <ArrowLeft size={16} strokeWidth={2.2} aria-hidden="true" />
        Read another lease
      </button>

      <section className="review-head">
        <div className="review-head__copy">
          <p className="eyebrow">
            <span className="eyebrow__rule" aria-hidden="true" />
            Lease review · {sourceLabel}
          </p>
          <h1>
            {analysis.clauses.length} {analysis.clauses.length === 1 ? "clause" : "clauses"} read.
            <br />
            <span className={flagged > 0 ? "hl" : undefined}>
              {flagged > 0
                ? `${flagged} ${flagged === 1 ? "deserves" : "deserve"} a question.`
                : "Nothing obvious stood out."}
            </span>
          </h1>
          <p className="review-head__lede">
            {flagged > 0
              ? "Our on-device model and red-flag rules flagged the clauses below. Open any one to see what it means and what to ask for."
              : "Our model did not spot any high-concern clauses. Still give the full lease one last read before you sign."}
          </p>
        </div>

        <aside className="verdict" aria-label="Lease risk summary">
          <div className="verdict__top">
            <span className="eyebrow eyebrow--small">Attention read</span>
            <RiskBadge risk={verdictRisk} label={analysis.riskLabel} size="md" />
          </div>
          <div className="verdict__score">
            <strong>{analysis.riskScore}</strong>
            <span>/100</span>
          </div>
          <div
            className="verdict__meter"
            role="img"
            aria-label={`Attention score ${analysis.riskScore} out of 100`}
          >
            <span
              className="verdict__meter-fill"
              data-level={verdictRisk}
              style={{ width: `${analysis.riskScore}%` }}
            />
          </div>
          <dl className="verdict__counts">
            <div>
              <dt>High concern</dt>
              <dd>{analysis.counts.high}</dd>
            </div>
            <div>
              <dt>Worth asking</dt>
              <dd>{analysis.counts.caution}</dd>
            </div>
            <div>
              <dt>Standard</dt>
              <dd>{analysis.counts.standard}</dd>
            </div>
          </dl>
        </aside>
      </section>

      <div className="review-grid">
        <section className="clause-pane" aria-label="Clause review">
          <div className="clause-toolbar">
            <div className="segmented" role="tablist" aria-label="Filter clauses">
              <button
                type="button"
                role="tab"
                aria-selected={filter === "flagged"}
                className={`segmented__item${filter === "flagged" ? " is-active" : ""}`}
                onClick={() => setFilter("flagged")}
              >
                Needs attention <span>{flagged}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === "all"}
                className={`segmented__item${filter === "all" ? " is-active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All clauses <span>{analysis.clauses.length}</span>
              </button>
            </div>
            <p className="clause-toolbar__hint">Tap a clause to see the reasoning.</p>
          </div>

          {visibleClauses.length === 0 ? (
            <div className="empty-state">
              <h2>No clauses flagged.</h2>
              <p>That is a good sign — but you can still read every clause for yourself.</p>
              <button
                type="button"
                className="button button--ghost"
                onClick={() => setFilter("all")}
              >
                Show all {analysis.clauses.length} clauses
              </button>
            </div>
          ) : (
            <div className="clause-list">
              {visibleClauses.map((clause) => (
                <ClauseCard
                  key={clause.id}
                  clause={clause}
                  expanded={expandedId === clause.id}
                  onToggle={() =>
                    setExpandedId((current) => (current === clause.id ? null : clause.id))
                  }
                />
              ))}
            </div>
          )}
        </section>

        <aside className="side-pane">
          <section className="email-card card">
            <header className="email-card__head">
              <span className="icon-chip" aria-hidden="true">
                <Mail size={18} strokeWidth={2.1} />
              </span>
              <div>
                <p className="eyebrow eyebrow--small">Your next move</p>
                <h2>Ask before you sign.</h2>
              </div>
            </header>

            {analysis.email ? (
              <>
                <p className="email-card__lede">
                  We turned the flagged clauses into a short email. Fill in the bracketed
                  details and make it sound like you.
                </p>
                <pre
                  className="email-draft"
                  id="email-draft"
                  aria-label="Suggested negotiation email"
                >
                  {analysis.email}
                </pre>
                <CopyButton text={analysis.email} targetId="email-draft" />
                <p className="email-card__note">
                  Nothing is sent from here. Copy it into your own email and edit freely.
                </p>
              </>
            ) : (
              <p className="email-card__lede">
                There are no flagged clauses to ask about, so no email was drafted.
              </p>
            )}
          </section>

          <section className="disclaimer-card">
            <ShieldCheck size={19} strokeWidth={2.1} aria-hidden="true" />
            <p>
              <strong>A reading aid, not legal advice.</strong> Tenancy rules vary by city and
              country. For a real dispute, talk to a local tenant union or housing lawyer.
            </p>
          </section>
        </aside>
      </div>
    </main>
  );
}

export default Review;
