# FieldBrief Voice Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a public Next.js hackathon prototype for FieldBrief Voice with ElevenLabs Conversational AI, a 15-scenario fallback library, freeform text analysis, and copyable operational briefs.

**Architecture:** Use a Next.js App Router project. The client renders the operational dashboard and starts an ElevenLabs voice session using a server-generated signed URL. Domain logic is pure TypeScript so scenario and freeform brief generation can be tested without the UI or ElevenLabs.

**Tech Stack:** Next.js, React, TypeScript, `@elevenlabs/react`, Lucide React, Vitest, Vercel deployment.

---

## File Structure

- Create `package.json`: npm scripts and dependencies.
- Create `tsconfig.json`: TypeScript config for Next.js and tests.
- Create `next.config.ts`: minimal Next config.
- Create `vitest.config.ts`: unit test config.
- Create `app/layout.tsx`: app shell metadata.
- Create `app/page.tsx`: renders the client app.
- Create `app/globals.css`: full responsive UI styling.
- Create `app/api/elevenlabs/signed-url/route.ts`: server-side signed URL route.
- Create `src/domain/types.ts`: shared FieldBrief and scenario types.
- Create `src/domain/scenarios.ts`: 15 complete scenarios.
- Create `src/domain/briefs.ts`: scenario brief generation, freeform classification, markdown formatting.
- Create `src/domain/briefs.test.ts`: scenario, freeform, and markdown tests.
- Create `src/app/FieldBriefApp.tsx`: main interactive dashboard.
- Create `README.md`: setup, ElevenLabs agent prompt, env vars, demo script, deployment notes.

---

## Task 1: Scaffold The Next.js Project

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `next.config.ts`
- Create: `vitest.config.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `app/globals.css`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "fieldbrief-voice",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@elevenlabs/react": "latest",
    "lucide-react": "latest",
    "next": "latest",
    "react": "latest",
    "react-dom": "latest"
  },
  "devDependencies": {
    "@types/node": "latest",
    "@types/react": "latest",
    "@types/react-dom": "latest",
    "typescript": "latest",
    "vitest": "latest"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run:

```bash
npm install
```

Expected: `package-lock.json` is created and install exits successfully.

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 4: Create `next.config.ts`**

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true
};

export default nextConfig;
```

- [ ] **Step 5: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"]
  },
  resolve: {
    alias: {
      "@": new URL(".", import.meta.url).pathname
    }
  }
});
```

- [ ] **Step 6: Create `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FieldBrief Voice",
  description: "Voice triage for Ontario hydro and rail corridor issues."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 7: Create `app/page.tsx`**

```tsx
import { FieldBriefApp } from "@/src/app/FieldBriefApp";

export default function Home() {
  return <FieldBriefApp />;
}
```

- [ ] **Step 8: Create a minimal `app/globals.css`**

```css
:root {
  color-scheme: light;
  --bg: #f5f7f4;
  --panel: #ffffff;
  --panel-soft: #eef3ef;
  --ink: #14201b;
  --muted: #5c6c64;
  --line: #d8e1dc;
  --green: #1f6f4a;
  --green-dark: #164d36;
  --amber: #ad6418;
  --red: #a43b35;
  --blue: #215f9a;
  --shadow: 0 18px 50px rgba(20, 32, 27, 0.1);
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100%;
}

body {
  background: var(--bg);
  color: var(--ink);
  font-family: Arial, Helvetica, sans-serif;
}

button,
textarea {
  font: inherit;
}
```

- [ ] **Step 9: Run the build to verify scaffold**

Run:

```bash
npm run build
```

Expected: build fails only because `src/app/FieldBriefApp.tsx` does not exist yet.

- [ ] **Step 10: Commit scaffold**

```bash
git add package.json package-lock.json tsconfig.json next.config.ts vitest.config.ts app
git commit -m "feat: scaffold fieldbrief next app"
```

---

## Task 2: Add Domain Types, Scenarios, And Brief Logic

**Files:**
- Create: `src/domain/types.ts`
- Create: `src/domain/scenarios.ts`
- Create: `src/domain/briefs.ts`
- Create: `src/domain/briefs.test.ts`

- [ ] **Step 1: Create failing tests in `src/domain/briefs.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { generateBriefFromScenario, generateBriefFromText, scenarios, toMarkdown } from "./briefs";

describe("scenario library", () => {
  it("contains exactly 15 complete scenarios", () => {
    expect(scenarios).toHaveLength(15);
    for (const scenario of scenarios) {
      expect(scenario.id).toBeTruthy();
      expect(scenario.title).toBeTruthy();
      expect(scenario.input.length).toBeGreaterThan(80);
      expect(scenario.brief.knownFacts.length).toBeGreaterThan(2);
      expect(scenario.brief.missingFacts.length).toBeGreaterThan(2);
      expect(scenario.brief.nextActions).toHaveLength(3);
      expect(scenario.brief.notLegalAdviceStatement).toContain("does not determine");
    }
  });

  it("generates the hydro farmer claim as a high-priority access and damage brief", () => {
    const brief = generateBriefFromScenario("hydro-farmer-claim");

    expect(brief.corridorType).toBe("hydro_transmission");
    expect(brief.priority).toBe("high");
    expect(brief.issueClasses).toContain("access_dispute");
    expect(brief.issueClasses).toContain("damage_claim");
    expect(brief.issueClasses).toContain("notice_issue");
  });

  it("generates the rail work window breach as urgent contractor non-compliance", () => {
    const brief = generateBriefFromScenario("rail-work-window-breach");

    expect(brief.corridorType).toBe("rail");
    expect(brief.priority).toBe("urgent");
    expect(brief.issueClasses).toContain("contractor_non_compliance");
    expect(brief.issueClasses).toContain("rail_safety_issue");
  });
});

describe("freeform fallback classifier", () => {
  it("classifies a crane near energized transmission lines as urgent hydro safety", () => {
    const brief = generateBriefFromText(
      "A crane is operating today beside a transmission corridor and the boom may swing near energized lines."
    );

    expect(brief.corridorType).toBe("hydro_transmission");
    expect(brief.priority).toBe("urgent");
    expect(brief.issueClasses).toContain("safety_clearance_issue");
  });

  it("classifies active track trespass as urgent rail safety", () => {
    const brief = generateBriefFromText(
      "There is a cut fence and public foot traffic beside an active track near a subdivision."
    );

    expect(brief.corridorType).toBe("rail");
    expect(brief.priority).toBe("urgent");
    expect(brief.issueClasses).toContain("trespass");
  });

  it("handles unknown corridor reports without inventing rights basis", () => {
    const brief = generateBriefFromText(
      "A property owner says a contractor used their driveway and damaged landscaping, but nobody knows which agreement applies."
    );

    expect(brief.corridorType).toBe("unknown");
    expect(brief.missingFacts.join(" ")).toContain("rights");
    expect(brief.recommendedRouting).toContain("Land / real estate team");
  });
});

describe("markdown formatting", () => {
  it("formats a copyable operational brief", () => {
    const brief = generateBriefFromScenario("rail-municipal-excavation");
    const markdown = toMarkdown(brief);

    expect(markdown).toContain("## FieldBrief");
    expect(markdown).toContain("### Issue Classification");
    expect(markdown).toContain("### Next Three Actions");
    expect(markdown).toContain("This brief does not determine legal rights, liability, or compensation.");
  });
});
```

- [ ] **Step 2: Run tests and confirm failure**

Run:

```bash
npm test
```

Expected: tests fail because `src/domain/briefs.ts` does not exist.

- [ ] **Step 3: Create `src/domain/types.ts`**

```ts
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
```

- [ ] **Step 4: Create `src/domain/scenarios.ts` with all 15 scenarios**

Use this complete file:

```ts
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
```

- [ ] **Step 5: Create `src/domain/briefs.ts`**

```ts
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
  const isHydro = /\b(hydro|transmission|distribution|line|energized|easement|corridor)\b/.test(text);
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

  const knownFacts = [
    `Reported intake: ${input.trim()}`,
    `Detected corridor type: ${corridorLabels[corridorType]}.`,
    `Detected issue classes: ${Array.from(issueClasses).map((item) => classLabels[item]).join(", ")}.`
  ];

  const missingFacts = [
    "Property rights basis: fee ownership, easement, licence, crossing agreement, temporary access, municipal road allowance, or unknown.",
    "Immediate safety, reliability, active-track, energized-asset, or public-access risk.",
    "Available evidence: agreement, notice, photos, work order, map, contractor report, correspondence, and access route."
  ];

  const operationalRisks = [
    priority === "urgent" ? "Immediate safety or operational interruption may exist." : "Issue may escalate without complete intake and routing.",
    "Rights, notice, or access facts may be incomplete.",
    "Stakeholder expectations may move ahead of verified operational facts."
  ];

  const recommendedRouting = [
    "Land / real estate team",
    corridorType === "rail" || corridorType === "shared_rail_transit" ? "Rail safety / corridor access" : "Field operations / corridor maintenance",
    "Claims / stakeholder relations"
  ];

  return {
    title: "Freeform corridor issue intake",
    corridorType,
    issueClasses: Array.from(issueClasses),
    priority,
    clarifyingQuestions: [
      "Is there any immediate safety, reliability, energized asset, active track, public access, or emergency risk?",
      "What is the property rights basis or agreement type?",
      "What evidence exists: notice, agreement, photos, work order, map, contractor report, correspondence, and access route?"
    ],
    knownFacts,
    missingFacts,
    operationalRisks,
    recommendedRouting,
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
${corridorLabels[brief.corridorType]} — ${brief.issueClasses.map((item) => classLabels[item]).join(" / ")}.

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
```

- [ ] **Step 6: Run tests**

Run:

```bash
npm test
```

Expected: all tests pass after all 15 scenarios are populated.

- [ ] **Step 7: Commit domain logic**

```bash
git add src/domain
git commit -m "feat: add corridor triage domain model"
```

---

## Task 3: Add The ElevenLabs Signed URL API Route

**Files:**
- Create: `app/api/elevenlabs/signed-url/route.ts`

- [ ] **Step 1: Create `app/api/elevenlabs/signed-url/route.ts`**

```ts
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;

  if (!apiKey || !agentId) {
    return NextResponse.json(
      { error: "Missing ELEVENLABS_API_KEY or ELEVENLABS_AGENT_ID" },
      { status: 500 }
    );
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
    {
      headers: {
        "xi-api-key": apiKey
      },
      cache: "no-store"
    }
  );

  if (!response.ok) {
    const detail = await response.text();
    return NextResponse.json(
      { error: "Failed to create ElevenLabs signed URL", detail },
      { status: response.status }
    );
  }

  const data = (await response.json()) as { signed_url?: string; signedUrl?: string };
  const signedUrl = data.signed_url ?? data.signedUrl;

  if (!signedUrl) {
    return NextResponse.json(
      { error: "ElevenLabs response did not include a signed URL" },
      { status: 502 }
    );
  }

  return NextResponse.json({ signedUrl });
}
```

- [ ] **Step 2: Run build**

Run:

```bash
npm run build
```

Expected: build still fails until the UI component exists, but TypeScript errors should not come from the API route.

- [ ] **Step 3: Commit API route**

```bash
git add app/api/elevenlabs/signed-url/route.ts
git commit -m "feat: add elevenlabs signed url route"
```

---

## Task 4: Build The Client Dashboard And Fallback Workflow

**Files:**
- Create: `src/app/FieldBriefApp.tsx`
- Modify: `app/globals.css`

- [ ] **Step 1: Create `src/app/FieldBriefApp.tsx` without ElevenLabs session code**

```tsx
"use client";

import { AlertTriangle, Clipboard, Mic, RefreshCcw, Search, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { generateBriefFromScenario, generateBriefFromText, scenarios, summarizeBrief, toMarkdown } from "@/src/domain/briefs";
import type { FieldBrief } from "@/src/domain/types";

const initialText =
  "Select a scenario or paste a corridor issue. Voice mode connects to the ElevenLabs FieldBrief agent.";

export function FieldBriefApp() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(scenarios[0]?.id ?? "");
  const [freeformText, setFreeformText] = useState("");
  const [brief, setBrief] = useState<FieldBrief>(() => generateBriefFromScenario(scenarios[0].id));
  const [intakeText, setIntakeText] = useState(scenarios[0].input);
  const [copyStatus, setCopyStatus] = useState("Ready");
  const [query, setQuery] = useState("");

  const markdown = useMemo(() => toMarkdown(brief), [brief]);
  const summary = useMemo(() => summarizeBrief(brief), [brief]);

  const visibleScenarios = scenarios.filter((scenario) => {
    const haystack = `${scenario.title} ${scenario.group} ${scenario.input}`.toLowerCase();
    return haystack.includes(query.toLowerCase());
  });

  function selectScenario(id: string) {
    const scenario = scenarios.find((item) => item.id === id);
    if (!scenario) return;
    setSelectedScenarioId(id);
    setIntakeText(scenario.input);
    setFreeformText("");
    setBrief(generateBriefFromScenario(id));
    setCopyStatus("Scenario brief generated");
  }

  function analyzeFreeform() {
    const input = freeformText.trim();
    if (!input) {
      setCopyStatus("Paste or type an issue first");
      return;
    }
    setSelectedScenarioId("");
    setIntakeText(input);
    setBrief(generateBriefFromText(input));
    setCopyStatus("Freeform brief generated");
  }

  async function copyBrief() {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopyStatus("Brief copied");
    } catch {
      setCopyStatus("Copy failed. Select the text manually.");
    }
  }

  function reset() {
    setSelectedScenarioId(scenarios[0].id);
    setFreeformText("");
    setQuery("");
    setIntakeText(scenarios[0].input);
    setBrief(generateBriefFromScenario(scenarios[0].id));
    setCopyStatus("Ready");
  }

  return (
    <main className="app-shell">
      <aside className="side-panel">
        <div className="brand-block">
          <p className="eyebrow">FIELDbrief VOICE</p>
          <h1>Ontario corridor triage</h1>
          <p>Voice-first intake for hydro and rail access, damage, safety, encroachment, and third-party works.</p>
        </div>

        <section className="panel-section">
          <div className="section-title">
            <Mic size={18} />
            <h2>ElevenLabs Agent</h2>
          </div>
          <div className="voice-box">
            <p className="status-pill">Voice integration pending</p>
            <p className="muted">The next task wires this panel to the ElevenLabs Conversational AI session.</p>
          </div>
        </section>

        <section className="panel-section">
          <div className="section-title">
            <Search size={18} />
            <h2>Scenario Library</h2>
          </div>
          <input
            className="search-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter 15 scenarios"
          />
          <div className="scenario-list">
            {visibleScenarios.map((scenario) => (
              <button
                className={scenario.id === selectedScenarioId ? "scenario-button active" : "scenario-button"}
                key={scenario.id}
                onClick={() => selectScenario(scenario.id)}
                type="button"
              >
                <span>{scenario.group}</span>
                {scenario.title}
              </button>
            ))}
          </div>
        </section>

        <section className="panel-section">
          <div className="section-title">
            <Sparkles size={18} />
            <h2>Freeform Intake</h2>
          </div>
          <textarea
            className="freeform-box"
            value={freeformText}
            onChange={(event) => setFreeformText(event.target.value)}
            placeholder={initialText}
          />
          <button className="primary-button" onClick={analyzeFreeform} type="button">
            Analyze Issue
          </button>
        </section>

        <section className="boundary">
          <AlertTriangle size={18} />
          <p>Operational triage only. No legal rights, liability, compensation, or engineering approval decision.</p>
        </section>
      </aside>

      <section className="workspace">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Action Brief</p>
            <h2>{brief.title}</h2>
          </div>
          <div className="header-actions">
            <button className="secondary-button" onClick={copyBrief} type="button">
              <Clipboard size={17} />
              Copy Brief
            </button>
            <button className="secondary-button" onClick={reset} type="button">
              <RefreshCcw size={17} />
              Reset
            </button>
          </div>
        </header>

        <div className="status-row">
          <span>Priority: {brief.priority}</span>
          <span>{copyStatus}</span>
        </div>

        <section className="content-grid">
          <article className="content-panel transcript">
            <h3>Transcript / Intake Notes</h3>
            <p>{intakeText}</p>
          </article>

          <article className="content-panel questions">
            <h3>Clarifying Questions</h3>
            <ol>
              {brief.clarifyingQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ol>
          </article>

          <article className="content-panel summary">
            <h3>Spoken Summary</h3>
            <p>{summary}</p>
          </article>
        </section>

        <article className="brief-panel">
          <pre>{markdown}</pre>
        </article>
      </section>
    </main>
  );
}
```

- [ ] **Step 2: Replace `app/globals.css` with complete app styling**

```css
:root {
  color-scheme: light;
  --bg: #f5f7f4;
  --panel: #ffffff;
  --panel-soft: #eef3ef;
  --ink: #14201b;
  --muted: #5c6c64;
  --line: #d8e1dc;
  --green: #1f6f4a;
  --green-dark: #164d36;
  --amber: #ad6418;
  --red: #a43b35;
  --blue: #215f9a;
  --shadow: 0 18px 50px rgba(20, 32, 27, 0.1);
}

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  min-height: 100%;
}

body {
  background: var(--bg);
  color: var(--ink);
  font-family: Arial, Helvetica, sans-serif;
}

button,
input,
textarea {
  font: inherit;
}

button {
  cursor: pointer;
}

.app-shell {
  display: grid;
  grid-template-columns: minmax(300px, 360px) 1fr;
  min-height: 100vh;
}

.side-panel {
  background: #17231d;
  color: #f4faf5;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
}

.brand-block h1,
.workspace-header h2,
.panel-section h2,
.content-panel h3 {
  margin: 0;
  letter-spacing: 0;
}

.brand-block h1 {
  font-size: 28px;
  line-height: 1.08;
}

.brand-block p {
  color: #c8d8cf;
  line-height: 1.45;
}

.eyebrow {
  color: #88c79c;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  margin: 0 0 8px;
  text-transform: uppercase;
}

.panel-section {
  border-top: 1px solid rgba(255, 255, 255, 0.14);
  padding-top: 16px;
}

.section-title {
  align-items: center;
  display: flex;
  gap: 8px;
  margin-bottom: 10px;
}

.section-title h2 {
  font-size: 15px;
}

.voice-box,
.boundary {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  padding: 12px;
}

.status-pill {
  background: #dff5e7;
  border-radius: 999px;
  color: var(--green-dark);
  display: inline-flex;
  font-size: 12px;
  font-weight: 700;
  margin: 0 0 8px;
  padding: 5px 9px;
}

.muted,
.boundary p {
  color: #c8d8cf;
  font-size: 13px;
  line-height: 1.45;
  margin: 0;
}

.search-input,
.freeform-box {
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.09);
  color: #ffffff;
  outline: none;
  width: 100%;
}

.search-input {
  height: 38px;
  padding: 0 11px;
}

.freeform-box {
  min-height: 108px;
  padding: 10px;
  resize: vertical;
}

.search-input::placeholder,
.freeform-box::placeholder {
  color: #aebfb5;
}

.scenario-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
  max-height: 260px;
  overflow: auto;
  padding-right: 4px;
}

.scenario-button {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 8px;
  color: #f5fff7;
  line-height: 1.25;
  min-height: 52px;
  padding: 9px 10px;
  text-align: left;
}

.scenario-button span {
  color: #8bcf9f;
  display: block;
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 3px;
  text-transform: uppercase;
}

.scenario-button.active {
  background: #e9f8ee;
  color: var(--green-dark);
}

.primary-button,
.secondary-button {
  align-items: center;
  border: 0;
  border-radius: 8px;
  display: inline-flex;
  font-weight: 700;
  gap: 8px;
  justify-content: center;
  min-height: 40px;
  padding: 0 14px;
}

.primary-button {
  background: #8bd99f;
  color: #102318;
  margin-top: 10px;
  width: 100%;
}

.secondary-button {
  background: var(--panel);
  border: 1px solid var(--line);
  color: var(--ink);
}

.boundary {
  align-items: flex-start;
  display: flex;
  gap: 10px;
  margin-top: auto;
}

.workspace {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
}

.workspace-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 18px;
}

.workspace-header h2 {
  font-size: 28px;
  line-height: 1.15;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.status-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.status-row span {
  background: var(--panel-soft);
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--green-dark);
  font-size: 13px;
  font-weight: 700;
  padding: 7px 11px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1.2fr 1fr 0.9fr;
  gap: 14px;
}

.content-panel,
.brief-panel {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: 8px;
  box-shadow: var(--shadow);
}

.content-panel {
  min-height: 170px;
  padding: 16px;
}

.content-panel h3 {
  font-size: 15px;
  margin-bottom: 10px;
}

.content-panel p,
.content-panel li {
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}

.questions ol {
  margin: 0;
  padding-left: 20px;
}

.brief-panel {
  flex: 1;
  min-height: 420px;
  overflow: auto;
}

.brief-panel pre {
  font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
  font-size: 13px;
  line-height: 1.55;
  margin: 0;
  padding: 18px;
  white-space: pre-wrap;
}

@media (max-width: 980px) {
  .app-shell {
    grid-template-columns: 1fr;
  }

  .side-panel {
    min-height: auto;
  }

  .content-grid {
    grid-template-columns: 1fr;
  }

  .workspace-header {
    align-items: flex-start;
    flex-direction: column;
  }
}
```

- [ ] **Step 3: Run tests and build**

Run:

```bash
npm test
npm run build
```

Expected: tests pass and Next.js production build succeeds.

- [ ] **Step 4: Start the dev server**

Run:

```bash
npm run dev
```

Expected: server starts on `http://localhost:3000` or the next available port.

- [ ] **Step 5: Manual browser check**

Open the local URL and verify:

- The app loads without runtime errors.
- Scenario search filters the 15 scenarios.
- Selecting three different scenarios changes the transcript, questions, priority, and brief.
- Freeform text analysis produces a brief.
- Copy brief changes status to `Brief copied`.
- Reset returns to the hydro farmer claim.

- [ ] **Step 6: Commit dashboard**

```bash
git add src/app/FieldBriefApp.tsx app/globals.css
git commit -m "feat: add fieldbrief dashboard"
```

---

## Task 5: Wire ElevenLabs Conversational AI

**Files:**
- Modify: `src/app/FieldBriefApp.tsx`

- [ ] **Step 1: Update `src/app/FieldBriefApp.tsx` imports**

Add the ElevenLabs React import:

```tsx
import { ConversationProvider, useConversationControls, useConversationStatus } from "@elevenlabs/react";
```

- [ ] **Step 2: Wrap the app in `ConversationProvider`**

Replace the exported component with a provider wrapper:

```tsx
export function FieldBriefApp() {
  return (
    <ConversationProvider>
      <FieldBriefDashboard />
    </ConversationProvider>
  );
}
```

Rename the current component body to:

```tsx
function FieldBriefDashboard() {
  // existing state and JSX
}
```

- [ ] **Step 3: Add session controls inside `FieldBriefDashboard`**

Add these hooks and state near the other state declarations:

```tsx
const { startSession, endSession } = useConversationControls();
const status = useConversationStatus();
const [voiceStatus, setVoiceStatus] = useState("Ready to connect");
```

Add this function:

```tsx
async function startVoiceSession() {
  setVoiceStatus("Requesting ElevenLabs signed URL");
  try {
    const response = await fetch("/api/elevenlabs/signed-url", { cache: "no-store" });
    const data = (await response.json()) as { signedUrl?: string; error?: string };
    if (!response.ok || !data.signedUrl) {
      throw new Error(data.error ?? "Signed URL unavailable");
    }
    await startSession({ signedUrl: data.signedUrl });
    setVoiceStatus("Voice session active");
  } catch (error) {
    const message = error instanceof Error ? error.message : "Voice session failed";
    setVoiceStatus(message);
  }
}

async function stopVoiceSession() {
  await endSession();
  setVoiceStatus("Voice session ended");
}
```

- [ ] **Step 4: Replace the pending voice panel JSX**

Replace the `.voice-box` content with:

```tsx
<div className="voice-box">
  <p className="status-pill">{status.status ?? voiceStatus}</p>
  <p className="muted">{voiceStatus}</p>
  <div className="voice-actions">
    <button className="primary-button compact" onClick={startVoiceSession} type="button">
      Start Voice Intake
    </button>
    <button className="secondary-dark-button" onClick={stopVoiceSession} type="button">
      End
    </button>
  </div>
</div>
```

- [ ] **Step 5: Add CSS for voice buttons**

Append to `app/globals.css`:

```css
.voice-actions {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 8px;
  margin-top: 10px;
}

.primary-button.compact {
  margin-top: 0;
}

.secondary-dark-button {
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 8px;
  color: #f5fff7;
  font-weight: 700;
  min-height: 40px;
  padding: 0 12px;
}
```

- [ ] **Step 6: Run build**

Run:

```bash
npm run build
```

Expected: build succeeds with the `@elevenlabs/react` API documented in the references.

- [ ] **Step 7: Manual signed URL test**

Create `.env.local` with:

```text
ELEVENLABS_API_KEY=<provided key>
ELEVENLABS_AGENT_ID=<created agent id>
```

Run:

```bash
npm run dev
```

Open:

```text
http://localhost:3000/api/elevenlabs/signed-url
```

Expected: JSON with `signedUrl` when env vars are valid. If env vars are missing, expected JSON error: `Missing ELEVENLABS_API_KEY or ELEVENLABS_AGENT_ID`.

- [ ] **Step 8: Commit voice integration**

```bash
git add src/app/FieldBriefApp.tsx app/globals.css app/api/elevenlabs/signed-url/route.ts
git commit -m "feat: integrate elevenlabs voice session"
```

---

## Task 6: Add README, Demo Script, And Agent Prompt

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create `README.md`**

```markdown
# FieldBrief Voice

Voice triage for Ontario hydro and rail corridor issues.

FieldBrief Voice is a hackathon prototype that turns messy corridor reports into structured operational briefs. It uses ElevenLabs Conversational AI for voice intake and includes a 15-scenario fallback library plus freeform text analysis for reliable demos.

## Scope Boundary

FieldBrief Voice is an operational intake and routing tool. It does not provide legal advice, determine liability, decide compensation, or replace engineering, safety, land, or legal review.

## Environment

```text
ELEVENLABS_API_KEY=...
ELEVENLABS_AGENT_ID=...
```

## Local Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Tests

```bash
npm test
npm run build
```

## ElevenLabs Agent Prompt

Use this prompt when creating the ElevenLabs Conversational AI agent:

```text
You are FieldBrief Voice, an Ontario hydro and rail corridor operational triage agent.

You help land agents, corridor managers, field inspectors, construction coordinators, claims staff, and stakeholder relations teams convert spoken issue reports into structured action briefs.

You do not provide legal advice. You do not determine liability. You do not make compensation decisions. You do not invent facts. You identify operational issues, missing facts, risk, routing, and next actions.

Scope:
- Ontario hydro transmission and distribution corridors
- Ontario rail and transit corridors
- Hydro One-style transmission/distribution corridor issues
- Metrolinx/CN/CPKC-style rail corridor access, adjacent works, crossings, and encroachments
- Landowner, adjacent owner, tenant, farmer, contractor, municipality, developer, and third-party utility issues

Ask no more than three clarifying questions before producing the brief.

Prioritize questions in this order:
1. Any immediate safety, reliability, energized asset, active track, public access, or emergency risk?
2. What is the property rights basis or agreement type?
3. What evidence exists: notice, agreement, photos, work order, map, contractor report, correspondence?

Final output must include issue classification, priority, known facts, missing facts, operational risk, recommended routing, next three actions, draft stakeholder response, uncertainty flags, and an explicit statement that no legal or liability conclusion has been made.
```

## Demo Script

1. Open the deployed app.
2. Start the ElevenLabs voice intake.
3. Say: "A farmer called saying Hydro crews entered the transmission corridor yesterday, drove across a soybean field, removed part of a fence, and left ruts. He says nobody gave notice and he wants compensation before allowing crews back next week."
4. Answer the agent's clarifying questions if prompted.
5. Show the generated FieldBrief structure.
6. Select the rail work window breach scenario to show breadth.
7. Paste a new freeform issue to show the app works beyond canned examples.
8. Copy the brief.

## Deployment

Deploy to Vercel and set `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID` in project environment variables.
```
```

- [ ] **Step 2: Commit README**

```bash
git add README.md
git commit -m "docs: add fieldbrief setup and demo script"
```

---

## Task 7: Final Verification And Deployment

**Files:**
- No new files expected.

- [ ] **Step 1: Run full verification**

Run:

```bash
npm test
npm run build
```

Expected: all tests pass and production build succeeds.

- [ ] **Step 2: Start local server for final manual test**

Run:

```bash
npm run dev
```

Expected: local URL opens.

- [ ] **Step 3: Manual test checklist**

Verify:

- Public-facing first screen is the operational dashboard.
- Fifteen scenarios appear or are searchable.
- Hydro farmer scenario generates a complete brief.
- Rail work window breach generates an urgent brief.
- Freeform input generates a best-effort brief.
- Copy brief works.
- Signed URL route works after env vars are configured.
- Voice button either connects to ElevenLabs or shows a recoverable error while fallback still works.
- The page clearly states no legal/liability/compensation decision is made.

- [ ] **Step 4: Deploy**

Run one of these deployment paths:

```bash
npm run build
```

Then deploy through Vercel UI, or if Vercel CLI is already authenticated:

```bash
npx vercel --prod
```

Set these Vercel environment variables:

```text
ELEVENLABS_API_KEY
ELEVENLABS_AGENT_ID
```

- [ ] **Step 5: Smoke test deployed URL**

Open the deployed URL and verify:

- App loads.
- Scenario fallback works.
- Freeform fallback works.
- `/api/elevenlabs/signed-url` returns `signedUrl` or a clear configuration error.
- Voice session can start if the ElevenLabs agent is configured.

- [ ] **Step 6: Final commit**

```bash
git status --short
git add .
git commit -m "chore: verify fieldbrief voice prototype"
```

If `git status --short` is clean, skip the final commit.

---

## Self-Review

Spec coverage:

- Public Next.js app: Task 1 and Task 4.
- ElevenLabs Conversational AI primary path: Task 3 and Task 5.
- 15 scenarios: Task 2.
- Freeform fallback: Task 2 and Task 4.
- Copyable FieldBrief markdown: Task 2 and Task 4.
- Scope boundary: Task 2, Task 4, and README.
- Tests and build: Task 2, Task 4, and Task 7.
- Deployment: Task 7.

Implementation risks:

- The exact `@elevenlabs/react` hook names can change. Task 5 requires inspecting installed package types if the build fails and preserving the signed URL flow.
- Completing all 15 full scenario objects is the highest-volume task. Keep the entries concise but complete.
- If ElevenLabs agent setup takes too long, deploy the app with fallback features working and the signed URL route ready for env configuration.

References:

- ElevenLabs React SDK docs: https://elevenlabs.io/docs/conversational-ai/libraries/react
- ElevenLabs signed URL API docs: https://elevenlabs.io/docs/api-reference/conversational-ai/get-signed-url
