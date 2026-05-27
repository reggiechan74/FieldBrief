export type CorridorType =
  | "hydro_transmission"
  | "hydro_distribution"
  | "hydro_corridor"
  | "rail"
  | "shared_rail_transit"
  | "unknown";

export type Priority = "low" | "medium" | "medium-high" | "high" | "urgent";

export type IssueClass =
  | "access_dispute"
  | "damage_claim"
  | "notice_issue"
  | "compensation_claim"
  | "encroachment"
  | "unauthorized_secondary_land_use"
  | "safety_clearance_issue"
  | "third_party_works"
  | "utility_crossing"
  | "adjacent_development"
  | "agreement_ambiguity"
  | "contractor_non_compliance"
  | "stakeholder_escalation"
  | "emergency"
  | "rail_safety_issue"
  | "trespass"
  | "work_window_breach"
  | "restoration_issue"
  | "drainage_issue"
  | "municipal_works"
  | "corridor_access"
  | "property_rights_issue";

export type FieldBrief = {
  title: string;
  corridorType: CorridorType;
  issueClasses: IssueClass[];
  priority: Priority;
  clarifyingQuestions: string[];
  knownFacts: string[];
  missingFacts: string[];
  operationalRisks: string[];
  recommendedRouting: string[];
  nextActions: string[];
  draftStakeholderResponse: string;
  uncertaintyFlags: string[];
  notLegalAdviceStatement: string;
};

export type Scenario = {
  id: string;
  group: "Hydro" | "Rail" | "Shared";
  title: string;
  input: string;
  brief: FieldBrief;
};
