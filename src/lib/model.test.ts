import { describe, expect, it } from "vitest";
import { getClauseModels, tokenize, trainSoftmax } from "./model";

describe("tokenize", () => {
  it("keeps meaning-bearing words and forms phrase bigrams", () => {
    const tokens = tokenize("Landlord may enter at any time without prior notice.");
    expect(tokens).toContain("landlord");
    expect(tokens).toContain("without");
    expect(tokens).toContain("without_prior");
    expect(tokens).toContain("prior_notice");
    expect(tokens).not.toContain("may");
  });

  it("returns an empty list for blank or punctuation-only text", () => {
    expect(tokenize("   ")).toEqual([]);
    expect(tokenize("---")).toEqual([]);
  });
});

describe("on-device models", () => {
  const { risk, category } = getClauseModels();

  it("fits the seeded lease examples well", () => {
    expect(risk.trainingAccuracy).toBeGreaterThan(0.9);
    expect(category.trainingAccuracy).toBeGreaterThan(0.88);
  });

  it("flags held-out one-sided clauses as high risk", () => {
    expect(
      risk.predict("Landlord can enter the unit anytime without notice and tenant cannot refuse access.").label,
    ).toBe("high");
    expect(
      risk.predict("Tenant gives up the right to a jury and must arbitrate every disagreement.").label,
    ).toBe("high");
  });

  it("recognises ordinary protective clauses as standard", () => {
    expect(
      risk.predict("The landlord will give 24 hours notice before entering, except in an emergency.")
        .label,
    ).toBe("standard");
    expect(
      risk.predict("The deposit is refunded within 30 days minus deductions for damage.").label,
    ).toBe("standard");
  });

  it("labels clause topics", () => {
    expect(category.predict("The security deposit is non-refundable.").label).toBe("money");
    expect(category.predict("Landlord may enter the unit without notice.").label).toBe("entry");
    expect(category.predict("Tenant waives a jury trial and agrees to arbitration.").label).toBe(
      "dispute",
    );
    expect(category.predict("Overnight guests may stay no more than two nights.").label).toBe(
      "rules",
    );
  });

  it("explains risky predictions with input tokens", () => {
    const prediction = risk.predict("Tenant waives all repairs and accepts the unit as is.");
    const signals = risk.topFeatures("Tenant waives all repairs and accepts the unit as is.", prediction.label);
    expect(signals.length).toBeGreaterThan(0);
    expect(signals.length).toBeLessThanOrEqual(3);
    expect(signals.join(" ")).not.toContain("_");
  });

  it("is deterministic across repeated training", () => {
    const first = trainSoftmax([
      { text: "late fee every day", label: "caution" as const },
      { text: "rent due on the first", label: "standard" as const },
    ]);
    const second = trainSoftmax([
      { text: "late fee every day", label: "caution" as const },
      { text: "rent due on the first", label: "standard" as const },
    ]);
    const probe = "late fee every day";
    expect(first.predict(probe).label).toBe(second.predict(probe).label);
    expect(first.predict(probe).confidence).toBeCloseTo(second.predict(probe).confidence, 10);
  });
});
