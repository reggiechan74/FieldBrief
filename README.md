# FieldBrief Voice

FieldBrief Voice is a hackathon prototype for Ontario hydro and rail corridor triage. It uses an ElevenLabs Conversational AI agent as the primary LLM-driven classifier and brief generator, with a 15-scenario fallback library and freeform offline fallback for reliable demos if the agent is unavailable.

The app is an operational intake aid. It does not provide legal advice, determine liability, decide compensation, approve engineering work, or replace corridor safety review.

## Setup

Install dependencies:

```bash
npm install
```

Create a local environment file:

```bash
cp .env.example .env.local
```

If `.env.example` is not present, create `.env.local` manually using the variables below.

Run the app:

```bash
npm run dev
```

Open the local URL printed by Next.js, usually `http://localhost:3000`.

## ElevenLabs Environment Variables

Required server-side variables:

```bash
ELEVENLABS_API_KEY=your_elevenlabs_api_key
ELEVENLABS_AGENT_ID=your_conversational_ai_agent_id
```

Optional public variables:

```bash
NEXT_PUBLIC_APP_NAME=FieldBrief Voice
NEXT_PUBLIC_DEMO_MODE=true
```

`ELEVENLABS_API_KEY` must stay server-side. The browser should only receive a short-lived signed conversation URL from the app route, not the raw API key.

## Agent-Driven Classification

The intended classification path is:

```text
Voice or text issue
→ ElevenLabs Conversational AI agent
→ agent asks up to three clarifying questions
→ agent returns markdown beginning with "## FieldBrief"
→ app displays and copies the agent-generated brief
```

The deterministic TypeScript classifier is only an offline fallback for demos without a connected agent. It should not be presented as the primary intelligence layer.

## Scope Boundary

FieldBrief Voice is designed to organize corridor intake, not to make final decisions. Use it for:

- Hydro transmission and distribution corridor access, notice, damage, restoration, encroachment, and stakeholder escalation triage.
- Rail and transit corridor access, adjacent works, utilities, drainage, trespass, work-window, and safety escalation triage.
- Drafting concise operational briefs for internal review.
- Identifying missing facts, routing paths, uncertainty flags, and next actions.

Do not use it for:

- Legal advice or legal rights determinations.
- Liability, fault, or compensation decisions.
- Engineering approval, rail safety approval, electrical clearance approval, or work authorization.
- Final claims adjudication.
- Agreement interpretation without qualified review.

Every generated brief should preserve the scope statement: this brief does not determine legal rights, liability, or compensation.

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

## Demo Script

1. Open FieldBrief Voice and point out the scope boundary: operational triage only, no legal advice, no liability or compensation decision.
2. Start the ElevenLabs voice session.
3. Read or paraphrase this intake:

```text
A farmer called saying Hydro crews entered the transmission corridor yesterday, drove across a soybean field, removed part of a fence, and left ruts. He says nobody gave notice and he wants compensation before allowing crews back next week.
```

4. Let the agent ask up to three clarifying questions. Answer with concise facts, for example:

```text
There is no immediate electrical safety issue, but the farmer may block access next week. The corridor appears to be an easement. We have photos from the farmer and a crew work order, but no confirmed notice record yet.
```

5. Show the agent-generated FieldBrief: classification, priority, known facts, missing facts, risks, routing, next actions, draft stakeholder response, uncertainty flags, and scope boundary.
6. Copy the markdown brief for the issue file.
7. Stop the voice session.
8. Demonstrate resilience by selecting a fallback scenario from the 15-scenario library.
9. Demonstrate breadth by pasting a freeform rail issue:

```text
A municipal contractor needs to excavate beside a Metrolinx rail corridor next week to repair a storm sewer. Their staging area may cross the fence line and they want approval today.
```

10. Show that the app still produces an operational brief without live voice input.

## Tests

Run the unit tests:

```bash
npm test
```

Run a production build before deployment:

```bash
npm run build
```

The domain tests cover the 15-scenario fallback library, offline freeform classification, and markdown brief formatting.

## Vercel Deployment

1. Push the repository to GitHub.
2. Import the project in Vercel as a Next.js app.
3. Add the required environment variables in Vercel Project Settings:

```bash
ELEVENLABS_API_KEY=...
ELEVENLABS_AGENT_ID=...
```

4. Add optional public variables if needed:

```bash
NEXT_PUBLIC_APP_NAME=FieldBrief Voice
NEXT_PUBLIC_DEMO_MODE=true
```

5. Deploy.
6. After deployment, verify:

- The app loads publicly.
- The ElevenLabs voice session can start and stop.
- The signed URL route does not expose `ELEVENLABS_API_KEY` in browser code or network responses.
- Scenario fallback works without a voice session.
- Freeform text analysis creates a copyable FieldBrief.
- `npm test` and `npm run build` pass locally or in CI before the demo.
