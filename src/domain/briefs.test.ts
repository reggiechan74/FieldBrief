import { describe, expect, it } from "vitest";
import {
  generateBriefFromScenario,
  generateBriefFromText,
  scenarios,
  toMarkdown
} from "./briefs";

describe("scenario library", () => {
  it("contains exactly 15 complete scenarios", () => {
    expect(scenarios).toHaveLength(15);

    for (const scenario of scenarios) {
      expect(scenario.id).toBeTruthy();
      expect(scenario.title).toBeTruthy();
      expect(scenario.input.length).toBeGreaterThan(80);
      expect(scenario.brief.knownFacts.length).toBeGreaterThan(2);
      expect(scenario.brief.missingFacts.length).toBeGreaterThan(2);
      expect(scenario.brief.operationalRisks.length).toBeGreaterThan(2);
      expect(scenario.brief.recommendedRouting.length).toBeGreaterThan(2);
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

  it("classifies a Metrolinx rail corridor excavation as rail instead of unknown", () => {
    const brief = generateBriefFromText(
      "A municipal contractor needs to excavate beside a Metrolinx rail corridor next week to repair a storm sewer. Their staging area may cross the fence line and they want approval today."
    );

    expect(brief.corridorType).toBe("shared_rail_transit");
    expect(brief.issueClasses).toContain("third_party_works");
    expect(brief.issueClasses).toContain("drainage_issue");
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
    expect(markdown).toContain(
      "This brief does not determine legal rights, liability, or compensation."
    );
  });
});
