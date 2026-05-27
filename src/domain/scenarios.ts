import type { CorridorType, FieldBrief, IssueClass, Priority, Scenario } from "./types";

const noLegalAdvice =
  "This brief does not determine legal rights, liability, or compensation.";

type ScenarioSeed = {
  id: string;
  group: "Hydro" | "Rail" | "Shared";
  title: string;
  input: string;
  corridorType: CorridorType;
  issueClasses: IssueClass[];
  priority: Priority;
};

const corridorLabel: Record<CorridorType, string> = {
  hydro_transmission: "Hydro transmission corridor",
  hydro_distribution: "Hydro distribution corridor",
  hydro_corridor: "Hydro corridor",
  rail: "Rail corridor",
  shared_rail_transit: "Shared rail/transit corridor",
  unknown: "Unknown corridor type"
};

const issueLabel: Record<IssueClass, string> = {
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

const seeds: ScenarioSeed[] = [
  {
    id: "hydro-farmer-claim",
    group: "Hydro",
    title: "Hydro farmer access, damage, and notice claim",
    input:
      "A farmer called saying Hydro crews entered the transmission corridor yesterday, drove across a soybean field, removed part of a fence, and left ruts. He says nobody gave notice and he wants compensation before allowing crews back next week.",
    corridorType: "hydro_transmission",
    issueClasses: ["access_dispute", "damage_claim", "notice_issue", "stakeholder_escalation"],
    priority: "high"
  },
  {
    id: "rail-municipal-excavation",
    group: "Rail",
    title: "Rail municipal storm sewer excavation request",
    input:
      "A municipal contractor says they need to excavate beside a Metrolinx rail corridor next week to repair a storm sewer. They think the work is outside the rail property line, but their staging area may cross the fence line. They want approval today.",
    corridorType: "rail",
    issueClasses: ["third_party_works", "corridor_access", "rail_safety_issue", "drainage_issue"],
    priority: "high"
  },
  {
    id: "hydro-storage-yard-encroachment",
    group: "Hydro",
    title: "Hydro storage yard encroachment",
    input:
      "A patrol found a private storage yard using part of a hydro corridor for trailers, aggregate piles, and parked equipment. There is no visible permit on file and the owner says they have been using it for years.",
    corridorType: "hydro_corridor",
    issueClasses: ["encroachment", "unauthorized_secondary_land_use", "safety_clearance_issue", "property_rights_issue"],
    priority: "high"
  },
  {
    id: "hydro-crane-clearance",
    group: "Hydro",
    title: "Hydro crane clearance concern",
    input:
      "A developer says their contractor plans to use a mobile crane beside a transmission corridor tomorrow. The lift plan shows the boom may swing near the overhead lines, but the site supervisor says they will stay outside the easement.",
    corridorType: "hydro_transmission",
    issueClasses: ["safety_clearance_issue", "third_party_works", "adjacent_development", "stakeholder_escalation"],
    priority: "urgent"
  },
  {
    id: "hydro-emergency-tree",
    group: "Hydro",
    title: "Hydro emergency tree hazard",
    input:
      "A landowner reports a large damaged tree leaning toward distribution lines after last night's storm. They say children are playing nearby and they want to know whether crews can enter the property today.",
    corridorType: "hydro_distribution",
    issueClasses: ["emergency", "safety_clearance_issue", "access_dispute", "notice_issue"],
    priority: "urgent"
  },
  {
    id: "hydro-municipal-trail",
    group: "Hydro",
    title: "Hydro municipal trail request",
    input:
      "A municipality wants to build a multi-use trail along a hydro corridor and asks whether temporary grading, lighting, fencing, and snow clearing can be permitted under a secondary land use arrangement.",
    corridorType: "hydro_corridor",
    issueClasses: ["unauthorized_secondary_land_use", "municipal_works", "agreement_ambiguity", "safety_clearance_issue"],
    priority: "medium"
  },
  {
    id: "hydro-fibre-crossing",
    group: "Hydro",
    title: "Hydro fibre crossing request",
    input:
      "A telecom contractor wants to install fibre under a transmission corridor by directional drilling next month. They have a sketch but no stamped drawings, no utility locates, and no proposed access route.",
    corridorType: "hydro_transmission",
    issueClasses: ["third_party_works", "utility_crossing", "safety_clearance_issue", "agreement_ambiguity"],
    priority: "medium-high"
  },
  {
    id: "hydro-contractor-restoration",
    group: "Hydro",
    title: "Hydro contractor restoration complaint",
    input:
      "A rural owner says a contractor finished pole replacement work two weeks ago but left gravel on the field entrance, damaged a culvert, and did not restore the agreed access route.",
    corridorType: "hydro_distribution",
    issueClasses: ["contractor_non_compliance", "damage_claim", "restoration_issue", "stakeholder_escalation"],
    priority: "medium-high"
  },
  {
    id: "hydro-compensation-escalation",
    group: "Hydro",
    title: "Hydro compensation escalation",
    input:
      "A farmer says crop losses from last summer's transmission work were never resolved. They are now refusing survey access for a new project until the prior compensation claim is settled.",
    corridorType: "hydro_transmission",
    issueClasses: ["compensation_claim", "access_dispute", "damage_claim", "stakeholder_escalation"],
    priority: "high"
  },
  {
    id: "rail-fence-trespass",
    group: "Rail",
    title: "Rail fence trespass report",
    input:
      "A corridor patrol reports a cut fence near an active rail line with footpaths leading from a neighbouring subdivision. Local residents say the shortcut has been used for months.",
    corridorType: "rail",
    issueClasses: ["trespass", "rail_safety_issue", "encroachment", "stakeholder_escalation"],
    priority: "urgent"
  },
  {
    id: "rail-developer-shoring",
    group: "Rail",
    title: "Rail developer shoring request",
    input:
      "A developer beside a GO rail corridor wants approval for excavation shoring. The drawings show tiebacks may extend under rail lands, and they want a response before excavation starts next week.",
    corridorType: "shared_rail_transit",
    issueClasses: ["adjacent_development", "third_party_works", "agreement_ambiguity", "rail_safety_issue"],
    priority: "high"
  },
  {
    id: "rail-utility-crossing-renewal",
    group: "Rail",
    title: "Rail utility crossing renewal",
    input:
      "A gas utility says its pipeline crossing agreement for a rail corridor is expiring. It needs access for inspection and asks whether the old crossing terms still apply.",
    corridorType: "rail",
    issueClasses: ["utility_crossing", "agreement_ambiguity", "corridor_access", "third_party_works"],
    priority: "medium"
  },
  {
    id: "rail-work-window-breach",
    group: "Rail",
    title: "Rail work window breach",
    input:
      "A rail access coordinator reports that a contractor stayed on site after the approved work window ended and equipment was still near the track when operations resumed.",
    corridorType: "rail",
    issueClasses: ["contractor_non_compliance", "rail_safety_issue", "work_window_breach", "stakeholder_escalation"],
    priority: "urgent"
  },
  {
    id: "rail-drainage-damage",
    group: "Rail",
    title: "Rail drainage damage claim",
    input:
      "An adjacent owner says recent corridor work changed drainage and caused flooding in their basement. They have photos, emails to the project team, and want someone to inspect before the next rain.",
    corridorType: "rail",
    issueClasses: ["damage_claim", "drainage_issue", "stakeholder_escalation", "third_party_works"],
    priority: "medium-high"
  },
  {
    id: "shared-corridor-ownership-confusion",
    group: "Shared",
    title: "Shared corridor ownership confusion",
    input:
      "A municipality is not sure whether CN, Metrolinx, or another party owns the corridor segment beside a planned road project. They need permission for survey crews and boreholes, but the operator contact keeps changing.",
    corridorType: "shared_rail_transit",
    issueClasses: ["corridor_access", "third_party_works", "agreement_ambiguity", "stakeholder_escalation"],
    priority: "medium-high"
  }
];

function routingFor(seed: ScenarioSeed): string[] {
  const route = ["Land / real estate team"];
  if (seed.corridorType === "rail" || seed.corridorType === "shared_rail_transit") {
    route.push("Rail safety / corridor access");
    route.push("Engineering or third-party projects");
  } else {
    route.push("Field operations / corridor maintenance");
    route.push("Claims / stakeholder relations");
  }
  route.push("Legal only if rights, notice, compensation, or agreement terms are disputed");
  return route;
}

function makeBrief(seed: ScenarioSeed): FieldBrief {
  const issues = seed.issueClasses.map((item) => issueLabel[item]).join(", ");
  const corridor = corridorLabel[seed.corridorType];

  return {
    title: seed.title,
    corridorType: seed.corridorType,
    issueClasses: seed.issueClasses,
    priority: seed.priority,
    clarifyingQuestions: [
      "Is there any immediate safety, reliability, energized asset, active track, public access, or emergency risk?",
      "What is the property rights basis or agreement type?",
      "What evidence exists: notice, agreement, photos, work order, map, contractor report, correspondence, and access route?"
    ],
    knownFacts: [
      seed.input,
      `Initial classification indicates ${corridor}.`,
      `Initial issue classes are ${issues}.`
    ],
    missingFacts: [
      "Property rights basis: fee ownership, easement, licence, crossing agreement, temporary access, municipal road allowance, or unknown.",
      "Immediate safety, reliability, active-track, energized-asset, public-access, or emergency risk.",
      "Available evidence: agreement, notice, photos, work order, map, contractor report, correspondence, and access route."
    ],
    operationalRisks: [
      seed.priority === "urgent"
        ? "Immediate safety or operational interruption may exist."
        : "Issue may escalate without complete intake and routing.",
      "Rights, notice, or access facts may be incomplete.",
      "Stakeholder expectations may move ahead of verified operational facts."
    ],
    recommendedRouting: routingFor(seed),
    nextActions: [
      "Confirm the corridor type, location, ownership/operator, and property rights basis.",
      "Collect evidence records and identify any immediate safety or access constraints.",
      "Route the issue to the operational owner with legal review only if rights, notice, compensation, or agreement terms are disputed."
    ],
    draftStakeholderResponse:
      "Thank you for raising this. We are preparing an operational triage brief and checking the corridor type, property rights basis, safety or access concerns, and available records. This review does not prejudge responsibility, legal rights, or compensation.",
    uncertaintyFlags: [
      "Do not make legal, liability, compensation, or approval commitments from this brief alone.",
      "Verify ownership, access rights, notice, agreement, and evidence before deciding next steps.",
      "Escalate immediately if safety, public access, energized assets, or active rail operations may be affected."
    ],
    notLegalAdviceStatement: noLegalAdvice
  };
}

export const scenarios: Scenario[] = seeds.map((seed) => ({
  id: seed.id,
  group: seed.group,
  title: seed.title,
  input: seed.input,
  brief: makeBrief(seed)
}));
