import { describe, expect, it } from "vitest";
import { analyzeLease, splitClauses } from "./analyze";
import { SAMPLE_LEASE } from "./sample";

describe("splitClauses", () => {
  it("splits a numbered lease into individual clauses", () => {
    const clauses = splitClauses(SAMPLE_LEASE);
    expect(clauses).toHaveLength(13);
    expect(clauses[0]).toContain("Term.");
    expect(clauses[4]).toContain("without prior notice");
  });

  it("merges heading-only lines with the paragraph beneath them", () => {
    const clauses = splitClauses(
      "SECURITY DEPOSIT\n\nTenant shall pay a deposit of $900, refundable within 30 days after move-out.\n\nPETS\n\nNo pets are allowed without written consent from the landlord.",
    );
    expect(clauses).toHaveLength(2);
    expect(clauses[0]).toMatch(/^SECURITY DEPOSIT Tenant shall pay/);
  });

  it("returns nothing for blank input", () => {
    expect(splitClauses("   \n\n  ")).toEqual([]);
  });
});

describe("analyzeLease", () => {
  const analysis = analyzeLease(SAMPLE_LEASE);
  const byStart = (start: string) => analysis.clauses.find((clause) => clause.text.includes(start))!;

  it("separates high concern, caution and standard clauses in the sample", () => {
    expect(analysis.clauses).toHaveLength(13);
    expect(analysis.counts.high).toBeGreaterThanOrEqual(4);
    expect(analysis.counts.caution).toBeGreaterThanOrEqual(2);
    expect(analysis.counts.standard).toBeGreaterThanOrEqual(3);
    expect(analysis.flagged).toBe(analysis.counts.high + analysis.counts.caution);
    expect(analysis.riskLabel).toBe("High attention");
  });

  it("catches a non-refundable deposit with a plain-English explanation", () => {
    const clause = byStart("Security deposit.");
    expect(clause.risk).toBe("high");
    expect(clause.issues.map((issue) => issue.id)).toContain("nonrefundable-deposit");
    expect(clause.explanation.toLowerCase()).toContain("deposit");
    expect(clause.ask.length).toBeGreaterThan(20);
  });

  it("catches entry without notice", () => {
    const clause = byStart("Entry.");
    expect(clause.risk).toBe("high");
    expect(clause.issues.map((issue) => issue.id)).toContain("entry-without-notice");
    expect(clause.category).toBe("entry");
  });

  it("catches the repairs, as-is and habitability waiver bundle", () => {
    const clause = byStart("Repairs and condition.");
    expect(clause.risk).toBe("high");
    const ids = clause.issues.map((issue) => issue.id);
    expect(ids).toContain("tenant-pays-all-repairs");
    expect(ids).toContain("as-is-condition");
    expect(ids).toContain("habitability-waiver");
  });

  it("catches arbitration and rent-increase clauses", () => {
    expect(byStart("Dispute resolution.").issues.map((issue) => issue.id)).toContain(
      "waive-jury-arbitration",
    );
    expect(byStart("Renewal and rent increases.").issues.map((issue) => issue.id)).toContain(
      "rent-increase-any-time",
    );
  });

  it("does not flag routine clauses in the sample", () => {
    expect(byStart("Term.").risk).toBe("standard");
    expect(byStart("Rent.").risk).toBe("standard");
    expect(byStart("Subletting.").risk).toBe("standard");
    expect(byStart("Pets.").risk).toBe("standard");
  });

  it("drafts a negotiation email covering every flagged clause once", () => {
    expect(analysis.email).toContain("Hi [Landlord / property manager],");
    expect(analysis.email).toContain("Entry without notice");
    expect(analysis.email).toContain("Non-refundable deposit");
    expect(analysis.email).not.toContain("Looks standard");
    expect(analysis.email.length).toBeGreaterThan(250);
  });

  it("handles a clean lease without inventing red flags", () => {
    const clean = analyzeLease(
      "1. Term. This lease runs for twelve months beginning January 1.\n\n2. Entry. Landlord will give at least 24 hours notice before entering, except in an emergency.\n\n3. Deposit. The security deposit will be returned within thirty days after move-out, minus itemized deductions for damage.",
    );
    expect(clean.flagged).toBe(0);
    expect(clean.email).toBe("");
    expect(clean.riskLabel).toBe("Mostly standard");
  });

  it("handles a single unnumbered paragraph", () => {
    const results = analyzeLease(
      "The landlord may enter the premises at any time without notice and the tenant is responsible for all repairs and maintenance.",
    );
    expect(results.clauses).toHaveLength(1);
    expect(results.flagged).toBe(1);
    expect(results.email).toContain("Landlord / property manager");
  });
});
