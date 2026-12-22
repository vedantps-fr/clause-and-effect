import type { TrainingExample } from "./types";

/**
 * A small, hand-labelled set of residential lease clauses.
 * Both on-device models (risk + topic) learn from these examples.
 * The wording is generic and does not come from any real lease or person.
 */
export const TRAINING_EXAMPLES: TrainingExample[] = [
  // Money, rent, deposits and fees
  {
    text: "Tenant shall pay monthly rent of $1,450 on the first day of each month by check or electronic transfer.",
    risk: "standard",
    category: "money",
  },
  {
    text: "Rent is due on the first day. A late fee of fifty dollars applies after a three day grace period.",
    risk: "caution",
    category: "money",
  },
  {
    text: "If rent is not received by the due date, a late charge of $75 applies plus $15 for each additional day and interest at 18% per year.",
    risk: "caution",
    category: "money",
  },
  {
    text: "Tenant shall pay a security deposit of $2,900. The security deposit is non-refundable and will be retained by landlord upon move-out.",
    risk: "high",
    category: "money",
  },
  {
    text: "The security deposit will be returned within thirty days after move-out, minus itemized deductions for unpaid rent or damage beyond normal wear and tear.",
    risk: "standard",
    category: "money",
  },
  {
    text: "A fee of thirty five dollars applies to each returned or bounced payment.",
    risk: "caution",
    category: "money",
  },
  {
    text: "Rent may be paid only by money order or certified check, and cash is not accepted.",
    risk: "caution",
    category: "money",
  },
  {
    text: "A cleaning fee of one hundred fifty dollars will be deducted from the deposit at move-out.",
    risk: "caution",
    category: "money",
  },
  {
    text: "Landlord may increase the rent at any time by providing written notice, and tenant agrees to pay the increased rent.",
    risk: "high",
    category: "money",
  },
  {
    text: "All rent and fees are non-refundable for any reason once paid.",
    risk: "high",
    category: "money",
  },
  {
    text: "Utilities including water, electricity, and internet are payable by tenant.",
    risk: "standard",
    category: "money",
  },
  {
    text: "Rent will not increase during the initial twelve month term.",
    risk: "standard",
    category: "money",
  },
  {
    text: "Landlord may increase the security deposit or add new fees at any time.",
    risk: "high",
    category: "money",
  },

  // Entry and privacy
  {
    text: "Landlord and its agents may enter the premises at any time without prior notice to inspect, make repairs, or show the unit.",
    risk: "high",
    category: "entry",
  },
  {
    text: "Landlord may enter the premises after giving at least twenty-four hours notice for non-emergency repairs or inspections.",
    risk: "standard",
    category: "entry",
  },
  {
    text: "In an emergency, landlord may enter the premises without notice to prevent serious damage or injury.",
    risk: "standard",
    category: "entry",
  },
  {
    text: "Landlord may enter the unit to show the property after giving reasonable notice.",
    risk: "standard",
    category: "entry",
  },
  {
    text: "Landlord may inspect the unit twice per year with forty eight hours notice.",
    risk: "standard",
    category: "entry",
  },
  {
    text: "Tenant agrees that landlord may enter and search the premises at any time without consent or notice.",
    risk: "high",
    category: "entry",
  },
  {
    text: "Landlord reserves the right to enter the unit without notice to verify occupancy or inspect for rule violations.",
    risk: "high",
    category: "entry",
  },
  {
    text: "Landlord will give tenant written notice before entering for an inspection, except in an emergency.",
    risk: "standard",
    category: "entry",
  },
  {
    text: "Tenant must allow landlord access at all times and may not refuse entry for any reason.",
    risk: "high",
    category: "entry",
  },

  // Repairs, condition and liability
  {
    text: "Tenant accepts the premises in as is condition and agrees to be solely responsible for all repairs and maintenance, including heating, plumbing, electrical and structural systems.",
    risk: "high",
    category: "repairs",
  },
  {
    text: "Landlord shall maintain the roof, plumbing, heating, and structural systems in good repair.",
    risk: "standard",
    category: "repairs",
  },
  {
    text: "Landlord shall maintain the appliances and heating equipment in working order, except for damage caused by tenant.",
    risk: "standard",
    category: "repairs",
  },
  {
    text: "Tenant waives any right to request repairs or to withhold rent for habitability concerns.",
    risk: "high",
    category: "repairs",
  },
  {
    text: "Landlord is not liable for any damage, mold, injury or loss at the premises, and tenant indemnifies landlord for all claims.",
    risk: "high",
    category: "repairs",
  },
  {
    text: "Tenant is responsible for all pest control and mold remediation at the property.",
    risk: "high",
    category: "repairs",
  },
  {
    text: "Tenant may request repairs in writing and landlord will respond within a reasonable time.",
    risk: "standard",
    category: "repairs",
  },
  {
    text: "If the premises become uninhabitable through no fault of tenant, rent shall be abated until repairs are made.",
    risk: "standard",
    category: "repairs",
  },
  {
    text: "Tenant must make all repairs and maintenance at tenant's sole expense.",
    risk: "high",
    category: "repairs",
  },
  {
    text: "Tenant is responsible for minor maintenance such as changing light bulbs and filters.",
    risk: "standard",
    category: "repairs",
  },
  {
    text: "Landlord shall not be responsible for any repairs or conditions on the premises.",
    risk: "high",
    category: "repairs",
  },

  // Guests, pets, and building rules
  {
    text: "No guests may stay overnight for more than two nights in any thirty-day period, and longer stays require written approval.",
    risk: "caution",
    category: "rules",
  },
  {
    text: "Guests staying longer than three days must be registered with the landlord.",
    risk: "caution",
    category: "rules",
  },
  {
    text: "Overnight guests may stay no more than seven days per month.",
    risk: "caution",
    category: "rules",
  },
  {
    text: "No pets are permitted without landlord's written approval. Approved pets require a refundable pet deposit and proof of vaccination.",
    risk: "standard",
    category: "rules",
  },
  {
    text: "Tenant shall use the premises only as a private residence and shall keep it clean and quiet.",
    risk: "standard",
    category: "rules",
  },
  {
    text: "Tenant shall not engage in illegal activity on the premises or disturb neighbors.",
    risk: "standard",
    category: "rules",
  },
  {
    text: "Landlord may adopt reasonable building rules after giving at least ten days' written notice to tenant.",
    risk: "standard",
    category: "rules",
  },
  {
    text: "Tenant may not make major alterations or paint without written permission.",
    risk: "standard",
    category: "rules",
  },
  {
    text: "Tenant is not allowed to have any guests or visitors stay overnight under any circumstances.",
    risk: "caution",
    category: "rules",
  },
  {
    text: "Landlord may adopt new building rules at any time without notice, and tenant agrees to follow them.",
    risk: "high",
    category: "rules",
  },

  // Term, renewal and ending the lease
  {
    text: "The lease term begins on January 1 and ends on December 31 of the same year.",
    risk: "standard",
    category: "renewal",
  },
  {
    text: "This lease shall automatically renew on a month-to-month basis unless either party gives thirty days written notice.",
    risk: "caution",
    category: "renewal",
  },
  {
    text: "Landlord may change the lease terms and rules at any time without notice.",
    risk: "high",
    category: "renewal",
  },
  {
    text: "Either party may terminate this lease by giving thirty days written notice after the initial term.",
    risk: "standard",
    category: "renewal",
  },
  {
    text: "Tenant must give thirty days written notice before moving out at the end of the lease.",
    risk: "standard",
    category: "renewal",
  },
  {
    text: "This lease automatically renews for another twelve months unless tenant gives sixty days notice.",
    risk: "caution",
    category: "renewal",
  },
  {
    text: "Landlord may terminate this lease immediately without cause or notice.",
    risk: "high",
    category: "renewal",
  },
  {
    text: "Tenant agrees to waive notice and consents to immediate eviction if rent is late.",
    risk: "high",
    category: "renewal",
  },
  {
    text: "After the initial term, the lease continues month-to-month on the same terms.",
    risk: "standard",
    category: "renewal",
  },
  {
    text: "Landlord may modify the terms of this agreement at any time at its sole discretion.",
    risk: "high",
    category: "renewal",
  },

  // Disputes, arbitration and attorney fees
  {
    text: "Any dispute arising under this lease shall be resolved by binding arbitration, and tenant waives the right to a jury trial and to participate in any class action against landlord.",
    risk: "high",
    category: "dispute",
  },
  {
    text: "If Landlord prevails in any legal action arising from this lease, Tenant shall pay Landlord's reasonable attorney fees, court costs, and collection expenses.",
    risk: "caution",
    category: "dispute",
  },
  {
    text: "The lease shall be governed by the laws of the state where the property is located.",
    risk: "standard",
    category: "dispute",
  },
  {
    text: "If any part of this lease is unenforceable, the remaining provisions remain in effect.",
    risk: "standard",
    category: "dispute",
  },
  {
    text: "Tenant agrees to pay landlord's attorney fees in any dispute regardless of who wins.",
    risk: "high",
    category: "dispute",
  },
  {
    text: "Tenant waives the right to a jury trial and agrees all disputes will be decided by an arbitrator chosen by landlord.",
    risk: "high",
    category: "dispute",
  },
  {
    text: "Landlord may seize or dispose of tenant's belongings for unpaid rent without a court order.",
    risk: "high",
    category: "dispute",
  },
  {
    text: "Each party shall bear its own attorney fees if a dispute arises.",
    risk: "standard",
    category: "dispute",
  },
  {
    text: "Any legal dispute will be handled in the courts located in the county where the property is located.",
    risk: "standard",
    category: "dispute",
  },
  {
    text: "Tenant agrees to indemnify and hold landlord harmless from all claims, including claims caused by landlord's negligence.",
    risk: "high",
    category: "dispute",
  },

  // General lease housekeeping
  {
    text: "This agreement is made between landlord and tenant for the premises described above.",
    risk: "standard",
    category: "general",
  },
  {
    text: "Tenant shall keep working smoke detectors and replace batteries as needed.",
    risk: "standard",
    category: "general",
  },
  {
    text: "Tenant and landlord shall each give the other written notice of a change of address.",
    risk: "standard",
    category: "general",
  },
  {
    text: "Keys may not be duplicated except through the landlord at a small charge.",
    risk: "caution",
    category: "general",
  },
  {
    text: "Both parties may agree in writing to change the lease terms.",
    risk: "standard",
    category: "general",
  },
  {
    text: "Tenant must give landlord a key and may not change locks at any time.",
    risk: "caution",
    category: "general",
  },
  {
    text: "Landlord may keep or discard all personal property left behind without notice.",
    risk: "high",
    category: "general",
  },
  {
    text: "This lease is the entire agreement between the parties and replaces any earlier discussions.",
    risk: "standard",
    category: "general",
  },
  {
    text: "No refunds of rent or fees will be given for any reason.",
    risk: "high",
    category: "general",
  },
];
