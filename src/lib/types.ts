export type RiskLevel = "high" | "caution" | "standard";

export type ClauseCategory =
  | "money"
  | "entry"
  | "repairs"
  | "rules"
  | "renewal"
  | "dispute"
  | "general";

export interface TrainingExample {
  text: string;
  risk: RiskLevel;
  category: ClauseCategory;
}

export interface RiskRule {
  id: string;
  label: string;
  severity: "high" | "caution";
  pattern: RegExp;
  explanation: string;
  ask: string;
}

export interface RuleIssue {
  id: string;
  label: string;
  severity: "high" | "caution";
  explanation: string;
  ask: string;
}

export interface ClauseAnalysis {
  id: string;
  number: number;
  text: string;
  risk: RiskLevel;
  category: ClauseCategory;
  categoryLabel: string;
  categoryConfidence: number;
  modelRisk: RiskLevel;
  modelConfidence: number;
  modelSignals: string[];
  issues: RuleIssue[];
  explanation: string;
  ask: string;
}

export interface LeaseAnalysis {
  clauses: ClauseAnalysis[];
  counts: Record<RiskLevel, number>;
  flagged: number;
  riskScore: number;
  riskLabel: string;
  email: string;
}
