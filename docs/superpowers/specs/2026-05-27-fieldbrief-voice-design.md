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

The app includes three canned demo scenarios for reliability:

- Hydro farmer access/damage/notice complaint.
- Rail municipal storm sewer excavation near a Metrolinx corridor.
- Hydro corridor private storage yard encroachment.

The MVP excludes login, database persistence, RAG, map integrations, document upload, agreement parsing, legal citations, claims adjudication, and engineering approval workflows.

## Architecture

Use a small Next.js app deployed publicly, preferably on Vercel. Next.js is suitable because it provides a React UI and server-side API routes for secret handling in one deployable package.

Client responsibilities:

- Render the FieldBrief dashboard.
- Start and stop the ElevenLabs voice session.
- Display connection/microphone/session status.
- Display transcript or selected scenario text.
- Display clarifying questions.
- Display and copy the generated markdown brief.
- Provide scenario fallback buttons.

Server responsibilities:

- Read ElevenLabs secrets from environment variables.
- Request an ElevenLabs signed conversation URL for the configured agent.
- Return only the short-lived signed URL to the browser.

Domain logic responsibilities:

- Store the corridor taxonomy and issue class definitions.
- Store the three demo scenarios.
- Generate deterministic fallback briefs from scenario data.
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
- Three demo scenario buttons.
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

## Demo Scenarios

### Hydro Farmer Claim

Input:

```text
A farmer called saying Hydro crews entered the transmission corridor yesterday, drove across a soybean field, removed part of a fence, and left ruts. He says nobody gave notice and he wants compensation before allowing crews back next week.
```

Expected classification:

- Corridor type: hydro transmission corridor.
- Issue classes: access dispute, damage claim, notice issue, stakeholder escalation.
- Priority: high because return access may be blocked.

### Rail Municipal Excavation

Input:

```text
A municipal contractor says they need to excavate beside a Metrolinx rail corridor next week to repair a storm sewer. They think the work is outside the rail property line, but their staging area may cross the fence line. They want approval today.
```

Expected classification:

- Corridor type: rail corridor.
- Issue classes: third-party works, corridor access, safety, utility/drainage work.
- Priority: high if near active track or within rail property.

### Hydro Storage Yard Encroachment

Input:

```text
A patrol found a private storage yard using part of a hydro corridor for trailers, aggregate piles, and parked equipment. There is no visible permit on file and the owner says they have been using it for years.
```

Expected classification:

- Corridor type: hydro corridor.
- Issue classes: encroachment, unauthorized secondary land use, safety clearance issue, property rights issue.
- Priority: high if clearance, access, environmental, or reliability risk exists.

## Failure Handling

If signed URL creation fails:

- Show an agent-unavailable message.
- Keep scenario buttons usable.
- Keep deterministic FieldBrief generation available.

If microphone permission is denied:

- Show a browser permission message.
- Keep scenario buttons usable.

If ElevenLabs output is slow or inconsistent:

- Presenter can select a scenario and generate the brief immediately.
- The app still demonstrates the target output shape and workflow.

If copy fails:

- Keep the brief visible and selectable.
- Show a short failure message.

## Testing

Testing is scoped to what can be verified quickly before submission:

- Unit tests for scenario classification and fallback brief generation.
- Unit tests for markdown formatting.
- API route smoke test for missing environment variables.
- Manual signed URL test after `ELEVENLABS_API_KEY` and `ELEVENLABS_AGENT_ID` are configured.
- `npm run build` before deployment.
- Manual demo test in browser: scenario fallback, voice session start, copy brief, reset.

Real microphone automation and full ElevenLabs conversation automation are out of scope for the hackathon build.

## Public Deployment

Deploy to Vercel if project creation and environment setup are available. Required Vercel environment variables are:

```text
ELEVENLABS_API_KEY
ELEVENLABS_AGENT_ID
```

The app should remain useful in public demo mode even if the live voice agent cannot connect, because the scenario buttons and deterministic brief generation remain available.

## Acceptance Criteria

- Public app loads.
- App clearly presents FieldBrief Voice as voice triage for Ontario hydro and rail corridor issues.
- ElevenLabs Conversational AI is integrated as the primary voice session path.
- User can run at least one complete demo from issue report to structured FieldBrief.
- Canned scenarios generate complete copyable briefs.
- The app explicitly states that it does not determine legal rights, liability, or compensation.
- No ElevenLabs API key is exposed to client code.
- Production build succeeds before deployment.
