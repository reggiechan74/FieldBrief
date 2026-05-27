import { scenarios } from "./scenarios";
import type { CorridorType, FieldBrief, IssueClass, Priority, Scenario } from "./types";

export { scenarios };

const noLegalAdvice =
  "This brief does not determine legal rights, liability, or compensation.";

const classLabels: Record<IssueClass, string> = {
  access_dispute: "access dispute",
  damage_claim: "damage claim",
  notice_issue: "notice issue",
  compensation_claim: "compensation claim",
  encroachment: "encroachment",
  unauthorized_secondary_land_use: "unauthorized secondary land use",
  safety_clearance_issue: "safety clearance issue",
  third_party_works: "third-party works",
  utility_crossing: "utility crossing",
  adjacent_development: "adjacent development",
  agreement_ambiguity: "agreement ambiguity",
  contractor_non_compliance: "contractor non-compliance",
  stakeholder_escalation: "stakeholder escalation",
  emergency: "emergency",
  rail_safety_issue: "rail safety issue",
  trespass: "trespass",
  work_window_breach: "work window breach",
  restoration_issue: "restoration issue",
  drainage_issue: "drainage issue",
  municipal_works: "municipal works",
  corridor_access: "corridor access",
  property_rights_issue: "property rights issue"
};

const corridorLabels: Record<CorridorType, string> = {
  hydro_transmission: "Hydro transmission corridor",
  hydro_distribution: "Hydro distribution corridor",
  hydro_corridor: "Hydro corridor",
  rail: "Rail corridor",
  shared_rail_transit: "Shared rail/transit corridor",
  unknown: "Unknown corridor type"
};

export function generateBriefFromScenario(id: string): FieldBrief {
  const scenario = scenarios.find((item) => item.id === id);
  if (!scenario) {
    throw new Error(`Unknown scenario: ${id}`);
  }
  return scenario.brief;
}

export function getScenario(id: string): Scenario | undefined {
  return scenarios.find((item) => item.id === id);
}

export function generateBriefFromText(input: string): FieldBrief {
  const text = input.toLowerCase();
  const isRail = /\b(rail|track|metrolinx|go corridor|cn|cpkc|work window|flagging)\b/.test(text);
  const hasHydroSpecificTerms = /\b(hydro|transmission|distribution|energized|easement)\b/.test(text);
  const hasHydroGenericTerms = /\b(line|corridor)\b/.test(text) && !isRail;
  const isHydro = hasHydroSpecificTerms || hasHydroGenericTerms;
  const isTransmission = /\b(transmission|high-voltage|energized lines)\b/.test(text);
  const isDistribution = /\b(distribution|pole|service line)\b/.test(text);

  const issueClasses = new Set<IssueClass>();

  if (/\b(access|entered|entry|driveway|route|permission)\b/.test(text)) issueClasses.add("access_dispute");
  if (/\b(damage|damaged|crop|ruts|fence|flooding|basement|culvert|landscaping)\b/.test(text)) issueClasses.add("damage_claim");
  if (/\b(notice|notified|communication|contact)\b/.test(text)) issueClasses.add("notice_issue");
  if (/\b(compensation|payment|claim|settled)\b/.test(text)) issueClasses.add("compensation_claim");
  if (/\b(encroachment|storage|trailers|aggregate|parked|yard|shed)\b/.test(text)) issueClasses.add("encroachment");
  if (/\b(storage|trail|parking|secondary land use|permit)\b/.test(text)) issueClasses.add("unauthorized_secondary_land_use");
  if (/\b(crane|clearance|energized|boom|downed|tree|active track|foul|safety|children)\b/.test(text)) issueClasses.add("safety_clearance_issue");
  if (/\b(contractor|developer|municipal|utility|excavat|drilling|shoring|road project|borehole)\b/.test(text)) issueClasses.add("third_party_works");
  if (/\b(crossing|pipeline|fibre|fiber|gas utility|telecom)\b/.test(text)) issueClasses.add("utility_crossing");
  if (/\b(developer|adjacent|shoring|tieback|construction)\b/.test(text)) issueClasses.add("adjacent_development");
  if (/\b(agreement|terms|licence|license|easement|lease|unknown|owner|ownership)\b/.test(text)) issueClasses.add("agreement_ambiguity");
  if (/\b(contractor|work window|restor|breach|stayed on site)\b/.test(text)) issueClasses.add("contractor_non_compliance");
  if (/\b(refusing|escalat|today|tomorrow|approval today|blocked)\b/.test(text)) issueClasses.add("stakeholder_escalation");
  if (/\b(emergency|downed|storm|active track|energized|public access|children)\b/.test(text)) issueClasses.add("emergency");
  if (/\b(active track|rail safety|flagging|foul|work window|track)\b/.test(text)) issueClasses.add("rail_safety_issue");
  if (/\b(trespass|shortcut|footpath|cut fence|public foot traffic)\b/.test(text)) issueClasses.add("trespass");
  if (/\b(work window)\b/.test(text)) issueClasses.add("work_window_breach");
  if (/\b(restor|gravel|culvert)\b/.test(text)) issueClasses.add("restoration_issue");
  if (/\b(drainage|storm sewer|flooding|rain)\b/.test(text)) issueClasses.add("drainage_issue");
  if (/\b(municipal|municipality|road project|storm sewer)\b/.test(text)) issueClasses.add("municipal_works");

  if (issueClasses.size === 0) {
    issueClasses.add("stakeholder_escalation");
    issueClasses.add("agreement_ambiguity");
  }

  let corridorType: CorridorType = "unknown";
  if (isRail && isHydro) corridorType = "unknown";
  else if (isRail) corridorType = /\b(metrolinx|go|cn|cpkc|ownership)\b/.test(text) ? "shared_rail_transit" : "rail";
  else if (isHydro && isTransmission) corridorType = "hydro_transmission";
  else if (isHydro && isDistribution) corridorType = "hydro_distribution";
  else if (isHydro) corridorType = "hydro_corridor";

  const priority: Priority = /\b(active track|energized|downed|emergency|children|today|tomorrow|blocked|boom)\b/.test(text)
    ? "urgent"
    : /\b(refusing|approval today|next week|damage|compensation|excavat|shoring)\b/.test(text)
      ? "high"
      : "medium";

  const detectedIssueClasses = Array.from(issueClasses);
  const knownFacts = [
    `Reported intake: ${input.trim()}`,
    `Detected corridor type: ${corridorLabels[corridorType]}.`,
    `Detected issue classes: ${detectedIssueClasses.map((item) => classLabels[item]).join(", ")}.`
  ];

  const missingFacts = [
    "Property rights basis: fee ownership, easement, licence, crossing agreement, temporary access, municipal road allowance, or unknown.",
    "Immediate safety, reliability, active-track, energized-asset, or public-access risk.",
    "Available evidence: agreement, notice, photos, work order, map, contractor report, correspondence, and access route."
  ];

  return {
    title: "Freeform corridor issue intake",
    corridorType,
    issueClasses: detectedIssueClasses,
    priority,
    clarifyingQuestions: [
      "Is there any immediate safety, reliability, energized asset, active track, public access, or emergency risk?",
      "What is the property rights basis or agreement type?",
      "What evidence exists: notice, agreement, photos, work order, map, contractor report, correspondence, and access route?"
    ],
    knownFacts,
    missingFacts,
    operationalRisks: [
      priority === "urgent" ? "Immediate safety or operational interruption may exist." : "Issue may escalate without complete intake and routing.",
      "Rights, notice, or access facts may be incomplete.",
      "Stakeholder expectations may move ahead of verified operational facts."
    ],
    recommendedRouting: [
      "Land / real estate team",
      corridorType === "rail" || corridorType === "shared_rail_transit"
        ? "Rail safety / corridor access"
        : "Field operations / corridor maintenance",
      "Claims / stakeholder relations"
    ],
    nextActions: [
      "Confirm the corridor type, location, ownership/operator, and property rights basis.",
      "Collect evidence records and identify any immediate safety or access constraints.",
      "Route the issue to the operational owner with legal review only if rights, notice, compensation, or agreement terms are disputed."
    ],
    draftStakeholderResponse:
      "Thank you for raising this. We are preparing an operational triage brief and checking the corridor type, property rights basis, safety or access concerns, and available records. This review does not prejudge responsibility, legal rights, or compensation.",
    uncertaintyFlags: [
      "Freeform fallback classification is a first-pass operational triage only.",
      "Do not make legal, liability, compensation, or approval commitments from this brief alone.",
      "Escalate immediately if safety, public access, energized assets, or active rail operations may be affected."
    ],
    notLegalAdviceStatement: noLegalAdvice
  };
}

export function toMarkdown(brief: FieldBrief): string {
  const bullets = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

  return `## FieldBrief

### Issue Classification
${corridorLabels[brief.corridorType]} - ${brief.issueClasses.map((item) => classLabels[item]).join(" / ")}.

### Priority
${brief.priority}

### Known Facts
${bullets(brief.knownFacts)}

### Missing Facts
${bullets(brief.missingFacts)}

### Clarifying Questions
${brief.clarifyingQuestions.map((item, index) => `${index + 1}. ${item}`).join("\n")}

### Operational Risk
${bullets(brief.operationalRisks)}

### Recommended Routing
${bullets(brief.recommendedRouting)}

### Next Three Actions
${brief.nextActions.map((item, index) => `${index + 1}. ${item}`).join("\n")}

### Draft Stakeholder Response
${brief.draftStakeholderResponse}

### Uncertainty Flags
${bullets(brief.uncertaintyFlags)}

### Scope Boundary
${brief.notLegalAdviceStatement}`;
}

export function summarizeBrief(brief: FieldBrief): string {
  return `${corridorLabels[brief.corridorType]}, priority ${brief.priority}. ${brief.issueClasses
    .map((item) => classLabels[item])
    .join(", ")}. Next action: ${brief.nextActions[0]}`;
}
