# FieldBrief Voice Design

## Context

FieldBrief Voice is a public hackathon prototype for Ontario hydro and rail corridor issue triage. The submission target is before 2:45pm Eastern, with implementation aimed to finish by 2:30pm Eastern. The product must use ElevenLabs, and the selected direction is an ElevenLabs Conversational AI centered demo with an app-level fallback.

The project starts from an empty repository, so the implementation can choose a minimal web stack optimized for fast public deployment.

## Product Goal

Build a voice-first operational triage app that converts a messy corridor issue report into a structured FieldBrief: issue classification, priority, known facts, missing facts, operational risk, recommended routing, next actions, stakeholder response language, uncertainty flags, and an explicit no-legal-conclusion statement.

The prototype is not a legal advice system. It does not determine liability, legal rights, compensation, or engineering/safety approval.

## Primary Users

- Hydro corridor land agents handling landowner access, notice, damage, and compensation complaints.
- Transmission corridor inspectors reporting encroachments, vegetation, construction, storage, or unsafe activity.
- Rail corridor access coordinators handling municipal, contractor, utility, and adjacent development requests.
- Claims and stakeholder relations staff routing public complaints before technical or legal review.

## Approved Demo Scope

The MVP is a single public web app with one polished demo path:

1. User opens the deployed app.
2. User starts an ElevenLabs Conversational AI voice session.
3. The FieldBrief agent gathers the corridor issue and asks no more than three clarifying questions.
4. The app shows transcript/intake notes and clarifying questions.
5. The app displays a structured action brief.
6. The agent or app provides a spoken summary through ElevenLabs.
7. Presenter can copy the markdown brief for an issue file.

The app includes a 15-scenario demo library for reliability and breadth:

- Hydro farmer access/damage/notice complaint.
- Rail municipal storm sewer excavation near a Metrolinx corridor.
- Hydro corridor private storage yard encroachment.
- Twelve additional hydro and rail scenarios covering safety, emergency, compensation, third-party works, utilities, adjacent development, contractor non-compliance, communications, and agreement ambiguity.

The app also includes a freeform text intake box so the presenter can paste or type a new issue outside the scenario library. The fallback classifier will use corridor and issue keywords to produce a best-effort operational brief when the live voice agent is unavailable.

The MVP excludes login, database persistence, RAG, map integrations, document upload, agreement parsing, legal citations, claims adjudication, engineering approval workflows, and exhaustive legal/technical classification accuracy.

## Architecture

Use a small Next.js app deployed publicly, preferably on Vercel. Next.js is suitable because it provides a React UI and server-side API routes for secret handling in one deployable package.

Client responsibilities:

- Render the FieldBrief dashboard.
- Start and stop the ElevenLabs voice session.
- Display connection/microphone/session status.
- Display transcript or selected scenario text.
- Accept pasted or typed freeform issue text.
- Display clarifying questions.
- Display and copy the generated markdown brief.
- Provide a searchable or grouped 15-scenario fallback library.

Server responsibilities:

- Read ElevenLabs secrets from environment variables.
- Request an ElevenLabs signed conversation URL for the configured agent.
- Return only the short-lived signed URL to the browser.

Domain logic responsibilities:

- Store the corridor taxonomy and issue class definitions.
- Store the 15 demo scenarios.
- Generate deterministic fallback briefs from scenario data.
- Generate best-effort fallback briefs from freeform text using keyword-driven classification.
- Format a FieldBrief as markdown.

## ElevenLabs Configuration

Required environment variables:

```text
ELEVENLABS_API_KEY=...
ELEVENLABS_AGENT_ID=...
```

Optional environment variables:

```text
NEXT_PUBLIC_APP_NAME=FieldBrief Voice
NEXT_PUBLIC_DEMO_MODE=true
```

The browser must not receive `ELEVENLABS_API_KEY`. The deployed app will call a local API route to obtain an ElevenLabs signed conversation URL.

The ElevenLabs agent should be configured with the FieldBrief Voice system prompt. The prompt instructs the agent to:

- Act as an Ontario hydro and rail corridor operational triage agent.
- Avoid legal advice, liability determinations, and compensation decisions.
- Classify corridor type, rights basis, issue classes, and urgency.
- Ask no more than three clarifying questions.
- Prioritize safety, rights/tenure basis, and evidence.
- Produce an operational brief in concise copyable language.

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

Classify each issue into one or more categories:
- access dispute
- damage claim
- notice issue
- compensation claim
- encroachment
- unauthorized secondary land use
- safety clearance issue
- third-party works
- utility crossing
- adjacent development
- agreement ambiguity
- contractor non-compliance
- stakeholder escalation
- emergency reliability or rail safety issue

First determine:
1. Corridor type: hydro transmission, hydro distribution, rail corridor, shared rail/transit corridor, unknown.
2. Property/rights basis: fee-owned land, easement, licence, lease, temporary access agreement, crossing agreement, expropriation/acquisition file, municipal road allowance, unknown.
3. Urgency: low, medium, high, urgent.

Ask no more than three clarifying questions before producing the brief.

Prioritize questions in this order:
1. Any immediate safety, reliability, energized asset, active track, public access, or emergency risk?
2. What is the property rights basis or agreement type?
3. What evidence exists: notice, agreement, photos, work order, map, contractor report, correspondence?

Final output must include:
- Issue classification
- Priority
- Known facts
- Missing facts
- Operational risk
- Recommended routing
- Next three actions
- Draft stakeholder response
- Uncertainty flags
- Explicit statement that no legal or liability conclusion has been made

Use concise operational language suitable for copying into an internal issue file.
```

## UI Design

The app is a single-screen operational tool, not a landing page.

Left control rail:

- Product name and tagline.
- Start/end voice session controls.
- Agent connection status and microphone status.
- Scenario library with 15 examples grouped by hydro, rail, and cross-cutting issue type.
- Freeform issue text box and analyze action.
- Scope boundary text.

Main workspace:

- Transcript / intake notes panel.
- Clarifying questions panel.
- Generated FieldBrief panel.
- Copy brief action.
- Reset action.

The visual tone should be professional, utilitarian, and field-operations oriented. The page should prioritize scanning, confidence, and demo clarity over decorative marketing content.

## FieldBrief Output Shape

The displayed brief must include:

- Issue classification.
- Priority.
- Known facts.
- Missing facts.
- Operational risk.
- Recommended routing.
- Next three actions.
- Draft stakeholder response.
- Uncertainty flags.
- Statement that no legal or liability conclusion has been made.

The fallback JSON shape is:

```json
{
  "corridor_type": "hydro_transmission",
  "issue_classes": ["access_dispute", "damage_claim", "notice_issue", "stakeholder_escalation"],
  "priority": "high",
  "known_facts": [],
  "missing_facts": [],
  "operational_risks": [],
  "recommended_routing": [],
  "next_actions": [],
  "draft_stakeholder_response": "",
  "uncertainty_flags": [],
  "not_legal_advice_statement": "This brief does not determine legal rights, liability, or compensation."
}
```

## Demo Scenario Library

The scenario library should include 15 examples. Each scenario has title, corridor type, issue classes, priority, transcript/intake text, clarifying questions, known facts, missing facts, risks, routing, next actions, stakeholder response, and uncertainty flags.

### 1. Hydro Farmer Claim

Input:

```text
A farmer called saying Hydro crews entered the transmission corridor yesterday, drove across a soybean field, removed part of a fence, and left ruts. He says nobody gave notice and he wants compensation before allowing crews back next week.
```

Expected classification:

- Corridor type: hydro transmission corridor.
- Issue classes: access dispute, damage claim, notice issue, stakeholder escalation.
- Priority: high because return access may be blocked.

### 2. Rail Municipal Excavation

Input:

```text
A municipal contractor says they need to excavate beside a Metrolinx rail corridor next week to repair a storm sewer. They think the work is outside the rail property line, but their staging area may cross the fence line. They want approval today.
```

Expected classification:

- Corridor type: rail corridor.
- Issue classes: third-party works, corridor access, safety, utility/drainage work.
- Priority: high if near active track or within rail property.

### 3. Hydro Storage Yard Encroachment

Input:

```text
A patrol found a private storage yard using part of a hydro corridor for trailers, aggregate piles, and parked equipment. There is no visible permit on file and the owner says they have been using it for years.
```

Expected classification:

- Corridor type: hydro corridor.
- Issue classes: encroachment, unauthorized secondary land use, safety clearance issue, property rights issue.
- Priority: high if clearance, access, environmental, or reliability risk exists.

### 4. Hydro Crane Clearance Concern

Input:

```text
A developer says their contractor plans to use a mobile crane beside a transmission corridor tomorrow. The lift plan shows the boom may swing near the overhead lines, but the site supervisor says they will stay outside the easement.
```

Expected classification:

- Corridor type: hydro transmission corridor.
- Issue classes: safety clearance issue, third-party works, adjacent development, stakeholder escalation.
- Priority: urgent if equipment can approach energized assets.

### 5. Hydro Emergency Tree Hazard

Input:

```text
A landowner reports a large damaged tree leaning toward distribution lines after last night's storm. They say children are playing nearby and they want to know whether crews can enter the property today.
```

Expected classification:

- Corridor type: hydro distribution corridor.
- Issue classes: emergency reliability issue, safety clearance issue, access, notice.
- Priority: urgent because public safety and energized assets may be involved.

### 6. Hydro Municipal Trail Request

Input:

```text
A municipality wants to build a multi-use trail along a hydro corridor and asks whether temporary grading, lighting, fencing, and snow clearing can be permitted under a secondary land use arrangement.
```

Expected classification:

- Corridor type: hydro corridor.
- Issue classes: secondary land use request, municipal works, agreement ambiguity, safety clearance issue.
- Priority: medium unless work is imminent or near energized assets.

### 7. Hydro Fibre Crossing Request

Input:

```text
A telecom contractor wants to install fibre under a transmission corridor by directional drilling next month. They have a sketch but no stamped drawings, no utility locates, and no proposed access route.
```

Expected classification:

- Corridor type: hydro transmission corridor.
- Issue classes: third-party works, utility crossing, safety clearance issue, agreement ambiguity.
- Priority: medium-high because technical review and access controls are missing.

### 8. Hydro Contractor Restoration Complaint

Input:

```text
A rural owner says a contractor finished pole replacement work two weeks ago but left gravel on the field entrance, damaged a culvert, and did not restore the agreed access route.
```

Expected classification:

- Corridor type: hydro distribution corridor.
- Issue classes: contractor non-compliance, damage claim, restoration issue, stakeholder escalation.
- Priority: medium-high because restoration and contractor records need review.

### 9. Hydro Compensation Escalation

Input:

```text
A farmer says crop losses from last summer's transmission work were never resolved. They are now refusing survey access for a new project until the prior compensation claim is settled.
```

Expected classification:

- Corridor type: hydro transmission corridor.
- Issue classes: compensation claim, access dispute, damage claim, stakeholder escalation.
- Priority: high because unresolved compensation may block new access.

### 10. Rail Fence Trespass Report

Input:

```text
A corridor patrol reports a cut fence near an active rail line with footpaths leading from a neighbouring subdivision. Local residents say the shortcut has been used for months.
```

Expected classification:

- Corridor type: rail corridor.
- Issue classes: trespass, rail safety issue, encroachment, stakeholder escalation.
- Priority: urgent if public access to active track is possible.

### 11. Rail Developer Shoring Request

Input:

```text
A developer beside a GO rail corridor wants approval for excavation shoring. The drawings show tiebacks may extend under rail lands, and they want a response before excavation starts next week.
```

Expected classification:

- Corridor type: shared rail/transit corridor.
- Issue classes: adjacent development, third-party works, agreement ambiguity, rail safety issue.
- Priority: high because work may affect rail lands or operations.

### 12. Rail Utility Crossing Renewal

Input:

```text
A gas utility says its pipeline crossing agreement for a rail corridor is expiring. It needs access for inspection and asks whether the old crossing terms still apply.
```

Expected classification:

- Corridor type: rail corridor.
- Issue classes: utility crossing, agreement ambiguity, corridor access, third-party works.
- Priority: medium unless inspection timing or safety risk is immediate.

### 13. Rail Work Window Breach

Input:

```text
A rail access coordinator reports that a contractor stayed on site after the approved work window ended and equipment was still near the track when operations resumed.
```

Expected classification:

- Corridor type: rail corridor.
- Issue classes: contractor non-compliance, rail safety issue, work window breach, stakeholder escalation.
- Priority: urgent because active rail operations may have been affected.

### 14. Rail Drainage Damage Claim

Input:

```text
An adjacent owner says recent corridor work changed drainage and caused flooding in their basement. They have photos, emails to the project team, and want someone to inspect before the next rain.
```

Expected classification:

- Corridor type: rail corridor.
- Issue classes: damage claim, drainage issue, stakeholder escalation, third-party works.
- Priority: medium-high because evidence and site inspection are time-sensitive.

### 15. Shared Corridor Ownership Confusion

Input:

```text
A municipality is not sure whether CN, Metrolinx, or another party owns the corridor segment beside a planned road project. They need permission for survey crews and boreholes, but the operator contact keeps changing.
```

Expected classification:

- Corridor type: shared rail/transit corridor or unknown.
- Issue classes: corridor access, third-party works, agreement ambiguity, stakeholder escalation.
- Priority: medium-high because ownership/operator clarity is blocking field work.

## Freeform Fallback Classification

The app must support issue text outside the scenario library. The freeform fallback does not need legal-grade accuracy, but it should produce a useful first-pass FieldBrief by detecting:

- Corridor terms: hydro, transmission, distribution, rail, GO, Metrolinx, CN, CPKC, track, line, corridor, easement.
- Issue terms: access, notice, damage, crop, ruts, fence, encroachment, storage, crane, excavation, crossing, drainage, trespass, compensation, emergency, work window, contractor.
- Urgency terms: active track, energized, downed line, blocked access, tomorrow, today, emergency, children, public access.

If the classifier is uncertain, it should mark corridor type as unknown, include agreement/rights basis in missing facts, and route to land/real estate plus the relevant technical or safety team.

## Failure Handling

If signed URL creation fails:

- Show an agent-unavailable message.
- Keep scenario buttons usable.
- Keep deterministic FieldBrief generation available.
- Keep freeform text analysis available.

If microphone permission is denied:

- Show a browser permission message.
- Keep scenario buttons usable.
- Keep freeform text analysis available.

If ElevenLabs output is slow or inconsistent:

- Presenter can select a scenario and generate the brief immediately.
- The app still demonstrates the target output shape and workflow.

If copy fails:

- Keep the brief visible and selectable.
- Show a short failure message.

## Testing

Testing is scoped to what can be verified quickly before submission:

- Unit tests for scenario classification and fallback brief generation.
- Unit tests covering all 15 scenarios.
- Unit tests for freeform keyword classification on at least three non-scenario inputs.
- Unit tests for markdown formatting.
- API route smoke test for missing environment variables.
- Manual signed URL test after `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID` are configured.
- `npm run build` before deployment.
- Manual demo test in browser: scenario fallback, freeform text fallback, voice session start, copy brief, reset.

Real microphone automation and full ElevenLabs conversation automation are out of scope for the hackathon build.

## Public Deployment

Deploy to Vercel if project creation and environment setup are available. Required Vercel environment variables are:

```text
ELEVENLABS_API_KEY
ELEVENLABS_AGENT_ID
```

The app should remain useful in public demo mode even if the live voice agent cannot connect, because the scenario library, freeform text fallback, and deterministic brief generation remain available.

## Acceptance Criteria

- Public app loads.
- App clearly presents FieldBrief Voice as voice triage for Ontario hydro and rail corridor issues.
- ElevenLabs Conversational AI is integrated as the primary voice session path.
- User can run at least one complete demo from issue report to structured FieldBrief.
- 15 canned scenarios generate complete copyable briefs.
- Freeform in-scope issue text generates a best-effort copyable brief.
- The app explicitly states that it does not determine legal rights, liability, or compensation.
- No ElevenLabs API key is exposed to client code.
- Production build succeeds before deployment.
