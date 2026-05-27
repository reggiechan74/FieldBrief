"use client";

import {
  ConversationProvider,
  useConversation
} from "@elevenlabs/react";
import {
  AlertTriangle,
  Clipboard,
  Mic,
  RefreshCcw,
  Search,
  Sparkles
} from "lucide-react";
import { useMemo, useState } from "react";
import {
  generateBriefFromScenario,
  generateBriefFromText,
  scenarios,
  summarizeBrief,
  toMarkdown
} from "@/src/domain/briefs";
import type { FieldBrief } from "@/src/domain/types";

const initialText =
  "Select a scenario or paste a corridor issue. Voice mode connects to the ElevenLabs FieldBrief agent.";

export function FieldBriefApp() {
  return (
    <ConversationProvider>
      <FieldBriefDashboard />
    </ConversationProvider>
  );
}

function FieldBriefDashboard() {
  const [selectedScenarioId, setSelectedScenarioId] = useState(scenarios[0]?.id ?? "");
  const [freeformText, setFreeformText] = useState("");
  const [brief, setBrief] = useState<FieldBrief>(() => generateBriefFromScenario(scenarios[0].id));
  const [intakeText, setIntakeText] = useState(scenarios[0].input);
  const [copyStatus, setCopyStatus] = useState("Ready");
  const [query, setQuery] = useState("");
  const [voiceStatus, setVoiceStatus] = useState("Ready to connect");
  const [agentBriefMarkdown, setAgentBriefMarkdown] = useState<string | null>(null);
  const [agentPending, setAgentPending] = useState(false);
  const {
    startSession,
    endSession,
    sendUserMessage,
    status,
    message,
    mode,
    isSpeaking,
    isListening
  } = useConversation({
    onConnect: () => {
      setVoiceStatus("Voice session connected");
    },
    onDisconnect: () => {
      setVoiceStatus("Voice session disconnected");
      setAgentPending(false);
    },
    onError: (errorMessage) => {
      setVoiceStatus(errorMessage);
      setAgentPending(false);
    },
    onMessage: (payload) => {
      const speaker = payload.role === "agent" ? "Agent" : "User";
      const line = `${speaker}: ${payload.message}`;

      setIntakeText((current) =>
        current.startsWith("Voice session started") || current.startsWith("Sent to ElevenLabs agent")
          ? line
          : `${current}\n${line}`
      );

      if (payload.role === "agent" && /fieldbrief|issue classification|priority/i.test(payload.message)) {
        setAgentBriefMarkdown(payload.message);
        setAgentPending(false);
        setCopyStatus("Agent FieldBrief received");
      }
    }
  });

  const fallbackMarkdown = useMemo(() => toMarkdown(brief), [brief]);
  const markdown = agentPending && !agentBriefMarkdown
    ? "## Awaiting ElevenLabs Agent\n\nThe issue has been sent to the FieldBrief Voice agent. The final classification and action brief will appear here when the agent responds.\n\nOffline fallback remains available if the agent is unavailable."
    : agentBriefMarkdown ?? fallbackMarkdown;
  const summary = useMemo(() => summarizeBrief(brief), [brief]);
  const canUseAgent = status === "connected";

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
    setAgentBriefMarkdown(null);

    if (canUseAgent) {
      sendIssueToAgent(scenario.input, "Scenario sent to ElevenLabs agent");
    } else {
      setAgentPending(false);
      setCopyStatus("Offline fallback brief generated. Start voice intake to use the LLM agent.");
    }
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
    setAgentBriefMarkdown(null);

    if (canUseAgent) {
      sendIssueToAgent(input, "Freeform issue sent to ElevenLabs agent");
    } else {
      setAgentPending(false);
      setCopyStatus("Offline fallback brief generated. Start voice intake to use the LLM agent.");
    }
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
    setAgentBriefMarkdown(null);
    setAgentPending(false);
    setCopyStatus("Ready");
  }

  function sendIssueToAgent(input: string, statusText: string) {
    setAgentPending(true);
    setCopyStatus(statusText);
    setIntakeText(`Sent to ElevenLabs agent:\n${input}`);
    sendUserMessage(
      `Prepare a FieldBrief for this Ontario corridor intake. Ask no more than three clarifying questions if needed, then return the final answer as markdown beginning with "## FieldBrief". Intake: ${input}`
    );
  }

  async function startVoiceSession() {
    setVoiceStatus("Requesting ElevenLabs signed URL");
    try {
      const response = await fetch("/api/elevenlabs/signed-url", { cache: "no-store" });
      const data = (await response.json()) as {
        signedUrl?: string;
        fallbackAgentId?: string;
        error?: string;
        warning?: string;
      };
      if (!response.ok) {
        throw new Error(data.error ?? "Signed URL unavailable");
      }
      setSelectedScenarioId("");
      setFreeformText("");
      setAgentBriefMarkdown(null);
      setAgentPending(false);
      setIntakeText("Voice session started. Speak the corridor issue to the agent.");
      setCopyStatus("Voice intake active");
      if (data.signedUrl) {
        await startSession({ signedUrl: data.signedUrl });
        setVoiceStatus("Voice session active");
      } else if (data.fallbackAgentId) {
        await startSession({ agentId: data.fallbackAgentId });
        setVoiceStatus(data.warning ?? "Voice session active via public agent");
      } else {
        throw new Error("No ElevenLabs signed URL or public agent ID returned");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Voice session failed";
      setVoiceStatus(errorMessage);
      setAgentPending(false);
    }
  }

  async function stopVoiceSession() {
    await endSession();
    setVoiceStatus("Voice session ended");
  }

  const voiceDetail = [
    `status: ${status}`,
    message ? `message: ${message}` : null,
    mode ? `mode: ${mode}` : null,
    isListening ? "listening" : null,
    isSpeaking ? "speaking" : null
  ]
    .filter(Boolean)
    .join(" | ");

  return (
    <main className="app-shell">
      <aside className="side-panel">
        <div className="brand-block">
          <p className="eyebrow">FIELDbrief VOICE</p>
          <h1>Ontario corridor triage</h1>
          <p>
            Voice-first intake for hydro and rail access, damage, safety, encroachment,
            and third-party works.
          </p>
        </div>

        <section className="panel-section">
          <div className="section-title">
            <Mic size={18} />
            <h2>ElevenLabs Agent</h2>
          </div>
          <div className="voice-box">
            <p className="status-pill">{status}</p>
            <p className="muted">{voiceStatus}</p>
            <p className="micro-status">{voiceDetail}</p>
            <div className="voice-actions">
              <button className="primary-button compact" onClick={startVoiceSession} type="button">
                Start Voice Intake
              </button>
              <button className="secondary-dark-button" onClick={stopVoiceSession} type="button">
                End
              </button>
            </div>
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
          <p>
            Operational triage only. No legal rights, liability, compensation, or
            engineering approval decision.
          </p>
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
          <span>{agentBriefMarkdown ? "Source: ElevenLabs agent" : "Source: offline fallback"}</span>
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
