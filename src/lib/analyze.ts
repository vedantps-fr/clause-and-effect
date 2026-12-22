import { CATEGORY_META, RISK_META, RISK_RULES } from "./catalog";
import { getClauseModels } from "./model";
import type {
  ClauseAnalysis,
  LeaseAnalysis,
  RiskLevel,
  RuleIssue,
} from "./types";

const MIN_CLAUSE_LENGTH = 26;
const MAX_CLAUSE_LENGTH = 760;

function toRuleIssue(rule: (typeof RISK_RULES)[number]): RuleIssue {
  return {
    id: rule.id,
    label: rule.label,
    severity: rule.severity,
    explanation: rule.explanation,
    ask: rule.ask,
  };
}

function chunkLongClause(text: string): string[] {
  if (text.length <= MAX_CLAUSE_LENGTH) return [text];

  const sentences = text
    .split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  if (sentences.length <= 1) {
    const words = text.split(/\s+/);
    const chunks: string[] = [];
    let current = "";
    for (const word of words) {
      if (current && current.length + word.length + 1 > MAX_CLAUSE_LENGTH) {
        chunks.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    }
    if (current) chunks.push(current);
    return chunks;
  }

  const chunks: string[] = [];
  let current = "";
  for (const sentence of sentences) {
    if (current && current.length + sentence.length + 1 > MAX_CLAUSE_LENGTH) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

/**
 * Split a pasted or extracted lease into readable clauses.
 * Handles blank-line paragraphs, numbered headings, and heading lines
 * that sit on their own above a paragraph.
 */
export function splitClauses(raw: string): string[] {
  const normalized = raw
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[ \t]+/g, " ")
    .trim();

  if (!normalized) return [];

  // Put numbered sections on their own paragraph even if the paste lost blank lines.
  let prepared = normalized.replace(/\n(?=\s*\d{1,2}[.)]\s+[A-Z])/g, "\n\n");

  if (!/\n\s*\n/.test(prepared)) {
    const headingCount = (prepared.match(/(?:^|\s)\d{1,2}[.)]\s+[A-Z][a-z]/g) ?? []).length;
    if (headingCount >= 2) {
      prepared = prepared.replace(/(?<=[.!?"])\s+(?=\d{1,2}[.)]\s+[A-Z][a-z])/g, "\n\n");
    }
  }

  const blocks = prepared
    .split(/\n\s*\n+/)
    .map((block) => block.replace(/\s*\n\s*/g, " ").trim())
    .filter((block) => block.length > 0);

  // Merge a short heading-only block with the paragraph that follows it.
  const merged: string[] = [];
  for (let i = 0; i < blocks.length; i += 1) {
    const block = blocks[i];
    const next = blocks[i + 1];
    if (block.length < 48 && next && !/[.!?]$/.test(block)) {
      blocks[i + 1] = `${block} ${next}`;
      continue;
    }
    merged.push(block);
  }

  return merged
    .flatMap(chunkLongClause)
    .map((clause) => clause.trim())
    .filter((clause) => clause.length >= MIN_CLAUSE_LENGTH);
}

function combineRisk(issues: RuleIssue[], predicted: { label: RiskLevel; confidence: number }): RiskLevel {
  let risk: RiskLevel = "standard";

  if (issues.some((issue) => issue.severity === "high")) {
    risk = "high";
  } else if (issues.some((issue) => issue.severity === "caution")) {
    risk = "caution";
  }

  // The learned model can raise a clause that the explicit rules did not catch,
  // but it never downgrades a known high-risk phrase.
  const modelSaysHigh = predicted.label === "high" && predicted.confidence >= 0.66;
  const modelSaysCaution = predicted.label === "caution" && predicted.confidence >= 0.6;

  if (modelSaysHigh) return "high";
  if (modelSaysCaution && risk === "standard") return "caution";
  if (predicted.label === "high" && predicted.confidence >= 0.52 && risk === "standard") {
    return "caution";
  }
  return risk;
}

function genericExplanation(risk: RiskLevel, number: number): { explanation: string; ask: string } {
  if (risk === "high") {
    return {
      explanation:
        "Our on-device model read this clause as one-sided or unusually risky even though it did not match a known red-flag phrase. Read it slowly and ask the landlord to explain anything that limits your rights.",
      ask: `Could you clarify or reword clause ${number} so it is clear and balanced for both sides?`,
    };
  }
  if (risk === "caution") {
    return {
      explanation:
        "This clause uses language our model associates with terms worth a second look. It may be normal for your area, but it is worth confirming the details in writing.",
      ask: `Could you confirm the exact meaning of clause ${number} and make sure it applies fairly to both sides?`,
    };
  }
  return {
    explanation: "Nothing unusual stood out in this clause.",
    ask: "",
  };
}

function buildNegotiationEmail(clauses: ClauseAnalysis[]): string {
  const flagged = clauses.filter((clause) => clause.risk !== "standard");
  if (flagged.length === 0) return "";

  const points = flagged
    .map((clause, index) => {
      const subject = clause.issues[0]?.label ?? `Clause ${clause.number}`;
      return `${index + 1}. ${subject} (clause ${clause.number}): ${clause.ask}`;
    })
    .join("\n");

  return [
    "Hi [Landlord / property manager],",
    "",
    "I'm reviewing the lease for [property address] and would like to sort out a few terms before signing.",
    "",
    points,
    "",
    "Could we update the lease to reflect these points? I'm happy to sign once we've aligned on them.",
    "",
    "Thank you,",
    "[Your name]",
  ].join("\n");
}

export function analyzeLease(raw: string): LeaseAnalysis {
  const blocks = splitClauses(raw);
  const { risk: riskModel, category: categoryModel } = getClauseModels();

  const clauses: ClauseAnalysis[] = blocks.map((text, index) => {
    const number = index + 1;
    const issues = RISK_RULES.filter((rule) => {
      rule.pattern.lastIndex = 0;
      return rule.pattern.test(text);
    }).map(toRuleIssue);

    const riskPrediction = riskModel.predict(text);
    const categoryPrediction = categoryModel.predict(text);
    const risk = combineRisk(issues, riskPrediction);

    const primary = issues[0];
    const fallback = genericExplanation(risk, number);
    const extraLabels = issues.slice(1).map((issue) => issue.label.toLowerCase());
    const explanation = primary
      ? issues.length > 1
        ? `${primary.explanation} This clause also raises: ${extraLabels.join("; ")}.`
        : primary.explanation
      : fallback.explanation;
    const ask = primary ? primary.ask : fallback.ask;

    return {
      id: `clause-${number}`,
      number,
      text,
      risk,
      category: categoryPrediction.label,
      categoryLabel: CATEGORY_META[categoryPrediction.label].label,
      categoryConfidence: categoryPrediction.confidence,
      modelRisk: riskPrediction.label,
      modelConfidence: riskPrediction.confidence,
      modelSignals: risk === "standard" ? [] : riskModel.topFeatures(text, risk, 3),
      issues,
      explanation,
      ask,
    };
  });

  const counts: Record<RiskLevel, number> = { high: 0, caution: 0, standard: 0 };
  for (const clause of clauses) counts[clause.risk] += 1;

  const total = clauses.length || 1;
  const riskScore = Math.round(
    (100 * (counts.high * 3 + counts.caution * 2 + counts.standard)) / (total * 3),
  );
  const riskLabel =
    riskScore >= 65
      ? "High attention"
      : riskScore >= 40
        ? "Worth a close look"
        : "Mostly standard";

  return {
    clauses,
    counts,
    flagged: counts.high + counts.caution,
    riskScore,
    riskLabel,
    email: buildNegotiationEmail(clauses),
  };
}

export { RISK_META };
