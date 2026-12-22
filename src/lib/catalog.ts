import type { ClauseCategory, RiskLevel, RiskRule } from "./types";

export const CATEGORY_META: Record<
  ClauseCategory,
  { label: string; blurb: string }
> = {
  money: {
    label: "Money & deposit",
    blurb: "Rent, deposits, fees and payments.",
  },
  entry: {
    label: "Entry & privacy",
    blurb: "When the landlord can come inside.",
  },
  repairs: {
    label: "Repairs & condition",
    blurb: "Who fixes what, and who is responsible.",
  },
  rules: {
    label: "Guests, pets & use",
    blurb: "Visitors, animals and building rules.",
  },
  renewal: {
    label: "Term & renewal",
    blurb: "How long the lease lasts and how it ends.",
  },
  dispute: {
    label: "Disputes & liability",
    blurb: "Court, arbitration and who pays.",
  },
  general: {
    label: "General terms",
    blurb: "The everyday housekeeping clauses.",
  },
};

export const RISK_META: Record<
  RiskLevel,
  { label: string; short: string; order: number }
> = {
  high: { label: "High concern", short: "High concern", order: 0 },
  caution: { label: "Worth asking", short: "Worth asking", order: 1 },
  standard: { label: "Looks standard", short: "Standard", order: 2 },
};

/**
 * Transparent red-flag cues. The on-device model reads every clause;
 * these explicit rules catch known one-sided phrasings and provide
 * the plain-English explanation and negotiation ask.
 */
export const RISK_RULES: RiskRule[] = [
  {
    id: "entry-without-notice",
    label: "Entry without notice",
    severity: "high",
    pattern:
      /(?:landlord|lessor|agent|manager)[^.]{0,120}\b(?:enter|access|inspect|come onto)[^.]{0,90}\b(?:at any time|anytime|without (?:prior |written )?notice|without warning|at will)\b/i,
    explanation:
      "The landlord can come into your home without telling you first. Most tenancies require notice — often 24 hours — for anything that is not a real emergency.",
    ask: "Could we add at least 24 hours' written notice before any non-emergency entry, with an exception only for real emergencies?",
  },
  {
    id: "tenant-pays-all-repairs",
    label: "Tenant pays for all repairs",
    severity: "high",
    pattern:
      /(?:tenant|resident|you)[^.]{0,110}\b(?:responsible|liable|pay|cover|perform|make|handle)[^.]{0,50}\b(?:all|any|every|the)\b[^.]{0,45}\b(?:repairs?|maintenance|fix(?:es)?|upkeep)\b|(?:tenant|resident)[^.]{0,90}\b(?:all|any|every)\b[^.]{0,35}\b(?:repairs?|maintenance)\b[^.]{0,50}\b(?:tenant'?s? (?:sole )?expense|at tenant'?s? cost)\b/i,
    explanation:
      "This shifts the cost of fixing the home onto you — even for big systems like heating, plumbing or the roof. Those are usually the landlord's responsibility.",
    ask: "Could the landlord remain responsible for the roof, heating, plumbing, electrical and structural repairs, with tenants handling only minor upkeep?",
  },
  {
    id: "habitability-waiver",
    label: "Waiver of repair or habitability rights",
    severity: "high",
    pattern:
      /(?:waive|waives|waiving|give up|gives up|relinquish)[^.]{0,90}\b(?:habitability|withhold(?:ing)? rent|request(?:ing)? repairs?|warranty of habitability)\b/i,
    explanation:
      "You are being asked to give up rights that often exist by law, such as asking for essential repairs or withholding rent when a home is unlivable.",
    ask: "Could we remove the waiver so the tenant keeps the legal right to request essential repairs and to a habitable home?",
  },
  {
    id: "as-is-condition",
    label: "Accepted as-is",
    severity: "high",
    pattern:
      /(?:accepts?|takes?|rents?)[^.]{0,70}\bas[-\s]?is\b|\bas[-\s]?is\b[^.]{0,60}\b(?:condition|basis|with no (?:warranty|repairs?))\b/i,
    explanation:
      "“As is” can mean you accept the home with whatever problems it has, which may limit your ability to ask the landlord to fix serious issues later.",
    ask: "Could we add a move-in condition report and a landlord promise to fix any listed health or safety issues before move-in?",
  },
  {
    id: "nonrefundable-deposit",
    label: "Non-refundable deposit",
    severity: "high",
    pattern:
      /(?:security |damage |pet )?deposit[^.]{0,75}\b(?:non[-\s]?refundable|not (?:be )?refund(?:ed|able)|will not be returned|forfeit(?:ed)?)\b|non[-\s]?refundable[^.]{0,40}\bdeposit\b/i,
    explanation:
      "A deposit that is never returned may break local rules and leaves you no path to recover it, even if you leave the place in great condition.",
    ask: "Could the deposit be refundable and returned within 30 days, with a written, itemised list of any deductions?",
  },
  {
    id: "rent-increase-any-time",
    label: "Rent can rise at any time",
    severity: "high",
    pattern:
      /(?:landlord|lessor|owner)[^.]{0,70}\b(?:increase|raise|adjust)[^.]{0,50}\brent\b[^.]{0,60}\b(?:at any time|anytime|without notice|at will)\b|(?:rent|monthly payment)[^.]{0,60}\b(?:increase|raise|adjust)[^.]{0,50}\b(?:at any time|anytime|without notice|at will|sole discretion)\b/i,
    explanation:
      "Your rent could go up in the middle of the lease or without a clear limit. That makes it hard to budget and can catch you off guard.",
    ask: "Could rent stay fixed for the full lease term, with any future increase agreed in writing at least 30 days before it takes effect?",
  },
  {
    id: "unilateral-rule-changes",
    label: "Landlord can change the terms",
    severity: "high",
    pattern:
      /(?:landlord|lessor)[^.]{0,90}\b(?:change|modify|amend|revise|update)[^.]{0,70}\b(?:terms?|rules?|lease|agreement|fees?)[^.]{0,70}\b(?:at any time|anytime|without notice|sole discretion)\b|(?:landlord|lessor)[^.]{0,70}\b(?:change|modify|amend)[^.]{0,60}\b(?:at any time|without notice)\b/i,
    explanation:
      "The landlord could rewrite the deal after you sign. Changes should need your written agreement, not just a notice posted at the building.",
    ask: "Could any change to the lease or building rules require written agreement from both parties, with at least 30 days' notice?",
  },
  {
    id: "termination-without-notice",
    label: "Immediate termination or eviction",
    severity: "high",
    pattern:
      /(?:landlord|lessor)[^.]{0,90}\b(?:terminate|end|evict)[^.]{0,70}\b(?:at any time|anytime|without (?:cause|notice|reason)|immediately)\b|(?:tenant|resident)[^.]{0,60}\bwaive[sd]?[^.]{0,50}\bnotice\b/i,
    explanation:
      "This could let the landlord end your housing without the notice or court process you may be entitled to by law.",
    ask: "Could we require written notice and follow the local eviction process, with a clear cure period to fix any lease violation first?",
  },
  {
    id: "landlord-not-liable",
    label: "Broad landlord liability shield",
    severity: "high",
    pattern:
      /(?:landlord|lessor|owner|management)[^.]{0,60}\b(?:not|never|shall not)[^.]{0,25}\b(?:be )?(?:liable|responsible)\b[^.]{0,70}\b(?:any|all|damage|injury|loss|claims?)\b|(?:tenant|resident)[^.]{0,50}\bindemnif(?:y|ies|ication)\b[^.]{0,80}\b(?:landlord|lessor)[^.]{0,70}\b(?:all|any|every)\b/i,
    explanation:
      "This tries to make the tenant cover the landlord's losses — sometimes even when the landlord or their contractor caused the problem.",
    ask: "Could each party be responsible for its own negligence, and could we remove the blanket indemnity and liability waiver?",
  },
  {
    id: "waive-jury-arbitration",
    label: "Jury trial and arbitration waiver",
    severity: "high",
    pattern:
      /(?:waive|waives|waiving|give up|gives up)[^.]{0,90}\b(?:jury trial|right to (?:a )?trial|class action|small claims|court)\b|\b(?:binding|mandatory|forced)\s+arbitration\b/i,
    explanation:
      "You may be giving up the right to go to court or have a jury hear a dispute, leaving your options limited if something goes wrong.",
    ask: "Could we remove the arbitration and jury-trial waiver so either of us can use small claims court or local housing court?",
  },
  {
    id: "deposit-forfeiture",
    label: "Deposit penalty on top of rent",
    severity: "high",
    pattern:
      /\b(?:double|twice|triple)\s+(?:the\s+)?(?:monthly\s+)?rent\b|\b(?:holdover|hold over|staying past|remain after)\b[^.]{0,70}\b(?:penalty|double|twice|triple|per day)\b/i,
    explanation:
      "Extra penalties for staying even a little past your move-out date can add up quickly and may not be enforceable.",
    ask: "Could the lease use a fair month-to-month rate with proper notice instead of an automatic double-rent penalty?",
  },
  {
    id: "personal-property-seizure",
    label: "Belongings kept or thrown away without notice",
    severity: "high",
    pattern:
      /(?:landlord|lessor)[^.]{0,80}\b(?:keep|retain|seize|dispose|discard|throw away)\b[^.]{0,80}\b(?:property|belongings|possessions)\b[^.]{0,60}\b(?:without notice|without a court order|without (?:any )?notice|immediately)\b/i,
    explanation:
      "A landlord usually cannot simply keep or throw away your things without a court order and a proper notice process.",
    ask: "Could we follow the local rules for abandoned property, including written notice and a chance to collect belongings?",
  },
  {
    id: "late-fees-daily",
    label: "Daily late fees or high interest",
    severity: "caution",
    pattern:
      /(?:late (?:fee|charge|penalty)|past due|overdue)[^.]{0,110}\b(?:per day|each (?:additional )?day|daily|compound|interest at|\d+% per (?:year|month|annum))\b/i,
    explanation:
      "Daily late charges and high interest can grow quickly if a payment is only a few days late.",
    ask: "Could we use one flat late fee after a five-day grace period and remove the daily charges and interest?",
  },
  {
    id: "guests-restricted",
    label: "Strict limits on guests",
    severity: "caution",
    pattern:
      /(?:no|not)[^.]{0,45}\b(?:overnight )?guests?\b[^.]{0,70}\b(?:more than|longer than|exceed|without|allowed|permitted|stay|nights?|days?|under any circumstances)\b|(?:guests?|visitors?)[^.]{0,70}\b(?:may not|must not|cannot|not permitted|not allowed|must be approved|must be registered)\b[^.]{0,55}\b(?:overnight|night|nights?|days?|stay)\b/i,
    explanation:
      "Tight guest rules can stop a partner, family member or friend from staying over, and may be hard to follow in practice.",
    ask: "Could guests be allowed for up to 14 nights per year with a simple heads-up to the landlord?",
  },
  {
    id: "one-sided-attorney-fees",
    label: "One-sided attorney fees",
    severity: "caution",
    pattern:
      /(?:tenant|resident)[^.]{0,100}\bpay[^.]{0,90}\b(?:landlord|lessor)'?s?[^.]{0,60}\b(?:attorney|legal|collection|court)\b|\b(?:landlord|lessor)[^.]{0,60}\b(?:attorney|legal)[^.]{0,30}\bfees?\b[^.]{0,80}\b(?:tenant|resident)\b/i,
    explanation:
      "Only one side is on the hook for legal costs. If you need to enforce your rights, this can make it risky to speak up.",
    ask: "Could attorney fees be awarded only to the party who wins, or could each side simply cover its own legal costs?",
  },
  {
    id: "automatic-renewal",
    label: "Automatic renewal",
    severity: "caution",
    pattern:
      /(?:automatically|auto)[-\s]?(?:renew|extend)|renews? automatically|(?:lease|agreement)[^.]{0,60}\b(?:renew|extend)[^.]{0,45}\b(?:automatically|unless)\b/i,
    explanation:
      "If you miss the notice window, the lease may roll into another term. That can lock you in for longer than you planned.",
    ask: "Could renewal be optional, with a written reminder at least 60 days before the term ends?",
  },
  {
    id: "cleaning-fee",
    label: "Automatic cleaning fee",
    severity: "caution",
    pattern:
      /\bcleaning fee\b[^.]{0,80}\b(?:deducted|withheld|charged|payable|non[-\s]?refundable)\b|(?:deduct|withhold|charge)[^.]{0,50}\bcleaning fee\b/i,
    explanation:
      "A pre-set cleaning charge is deducted even if you leave the home spotless. Ordinary wear and tear should not cost you extra.",
    ask: "Could cleaning charges apply only if the unit is not returned reasonably clean, backed by a receipt?",
  },
  {
    id: "sublet-sole-discretion",
    label: "Subletting at sole discretion",
    severity: "caution",
    pattern:
      /(?:sublet|sublease|assign)[^.]{0,90}\b(?:sole|absolute|unfettered)\s+discretion\b/i,
    explanation:
      "The landlord can say no to a subletter for almost any reason, even if you need to move for work or school.",
    ask: "Could subletting or assignment require consent that is not unreasonably withheld, with a written decision within 14 days?",
  },
  {
    id: "bounced-payment-fee",
    label: "Bounced payment fee",
    severity: "caution",
    pattern:
      /\b(?:returned|bounced|dishonored|failed)\s+(?:payment|check|cheque|ach|transfer)\b[^.]{0,70}\$\s?\d+|\$\s?\d+[^.]{0,45}\b(?:returned|bounced|failed)\s+(?:payment|check|cheque)\b/i,
    explanation:
      "A flat fee for a failed payment is common, but check that the amount is reasonable and no extra daily charge piles on top.",
    ask: "Could the returned-payment fee be limited to the actual bank charge, with a one-time courtesy waiver?",
  },
];
