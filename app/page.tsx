/* eslint-disable react/no-array-index-key */
"use client";

import {
  type ChangeEvent,
  useCallback,
  useMemo,
  useState
} from "react";
import {
  buildOutline,
  type PlannerInput,
  type Tone,
  type VideoOutline
} from "../lib/generator";
import type { Difficulty } from "../lib/oddsets";

const difficultyOptions: Array<{
  value: PlannerInput["selectedDifficulty"];
  label: string;
  helper: string;
}> = [
  { value: "easy", label: "Easy", helper: "Great for younger audiences." },
  { value: "medium", label: "Medium", helper: "Balanced challenge curve." },
  { value: "hard", label: "Hard", helper: "Brain-busters for trivia pros." },
  {
    value: "mixed",
    label: "Mixed",
    helper: "Starts easy and ramps difficulty automatically."
  }
];

const toneOptions: Array<{
  value: Tone;
  label: string;
  tagline: string;
}> = [
  {
    value: "high-energy",
    label: "High Energy",
    tagline: "Fast paced, punchy edits, hype delivery."
  },
  {
    value: "storyteller",
    label: "Storyteller",
    tagline: "Dramatic suspense and narrative reveals."
  },
  {
    value: "educator",
    label: "Educator",
    tagline: "Clear explanations and calm authority."
  }
];

const DEFAULT_FORM: PlannerInput = {
  channelName: "BrainSpark Studios",
  coreTheme: "STEM Trivia",
  targetAudience: "Curious teens & family game night fans",
  selectedDifficulty: "mixed",
  roundCount: 5,
  includeBonusRound: true,
  runtimeGoal: "twice a week",
  customTwist: "Retro neon HUD overlays",
  tone: "high-energy"
};

function parseRounds(value: string): number {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) {
    return DEFAULT_FORM.roundCount;
  }
  return Math.min(9, Math.max(3, parsed));
}

export default function PlannerPage(): JSX.Element {
  const [form, setForm] = useState<PlannerInput>(DEFAULT_FORM);
  const [outline, setOutline] = useState<VideoOutline>(() =>
    buildOutline(DEFAULT_FORM)
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value, type } = event.target;
      setForm((prev) => {
        if (
          event.target instanceof HTMLInputElement &&
          type === "checkbox"
        ) {
          return {
            ...prev,
            [name]: event.target.checked
          };
        }

        if (name === "roundCount") {
          return {
            ...prev,
            roundCount: parseRounds(value)
          };
        }

        return {
          ...prev,
          [name]:
            name === "selectedDifficulty"
              ? (value as PlannerInput["selectedDifficulty"])
              : name === "tone"
              ? (value as Tone)
              : value
        };
      });
    },
    []
  );

  const handleSelectChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const { name, value } = event.target;
      setForm((prev) => ({
        ...prev,
        [name]:
          name === "selectedDifficulty"
            ? (value as PlannerInput["selectedDifficulty"])
            : (value as Tone)
      }));
    },
    []
  );

  const handleGenerate = useCallback(() => {
    setIsGenerating(true);
    const next = buildOutline(form);
    setOutline(next);
    setTimeout(() => setIsGenerating(false), 250);
  }, [form]);

  const handleReset = useCallback(() => {
    setForm(DEFAULT_FORM);
    setIsGenerating(true);
    const resetOutline = buildOutline(DEFAULT_FORM);
    setOutline(resetOutline);
    setTimeout(() => setIsGenerating(false), 200);
  }, []);

  const handleCopyScript = useCallback(async () => {
    if (!outline) {
      return;
    }
    try {
      await navigator.clipboard.writeText(outline.scriptSummary);
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2000);
    } catch (error) {
      console.error("Failed to copy script summary", error);
      setCopyState("error");
      setTimeout(() => setCopyState("idle"), 2500);
    }
  }, [outline]);

  const roundDifficultySpread = useMemo(() => {
    const spread = new Map<Difficulty, number>();
    outline.rounds.forEach((round) => {
      spread.set(
        round.difficulty,
        (spread.get(round.difficulty) ?? 0) + 1
      );
    });
    if (outline.bonusRound) {
      spread.set(
        outline.bonusRound.difficulty,
        (spread.get(outline.bonusRound.difficulty) ?? 0) + 1
      );
    }
    return Array.from(spread.entries()).map(
      ([difficulty, count]) => `${difficulty.toUpperCase()}: ${count}`
    );
  }, [outline]);

  return (
    <div className="app-shell">
      <main className="container">
        <section className="hero">
          <h1>Odd One Out Video Blueprint</h1>
          <p>
            Craft puzzle-packed episodes the audience can&apos;t skip. Tune the
            difficulty, tone, and pacing—then drop straight into scripting and
            production with a ready-to-film outline.
          </p>
          <div className="button-row">
            <button
              className="button primary"
              onClick={handleGenerate}
              type="button"
              disabled={isGenerating}
            >
              {isGenerating ? "Generating…" : "Generate Fresh Outline"}
            </button>
            <button
              className="button secondary"
              onClick={handleReset}
              type="button"
            >
              Reset to Sample Channel
            </button>
            <button
              className="button secondary"
              onClick={handleCopyScript}
              type="button"
              disabled={!outline}
            >
              {copyState === "copied"
                ? "Copied!"
                : copyState === "error"
                ? "Clipboard Error"
                : "Copy Script Summary"}
            </button>
          </div>
        </section>

        <section className="planner-grid">
          <article className="card">
            <h2>Channel Identity</h2>
            <div className="input-grid">
              <div className="input-stack">
                <label htmlFor="channelName">Channel name</label>
                <input
                  className="input"
                  id="channelName"
                  name="channelName"
                  value={form.channelName}
                  onChange={handleInputChange}
                  placeholder="Your channel brand"
                  autoComplete="off"
                />
              </div>

              <div className="input-stack">
                <label htmlFor="coreTheme">Video topic focus</label>
                <input
                  className="input"
                  id="coreTheme"
                  name="coreTheme"
                  value={form.coreTheme}
                  onChange={handleInputChange}
                  placeholder="e.g. Science oddities, pop culture, math puzzles"
                  autoComplete="off"
                />
              </div>

              <div className="input-stack">
                <label htmlFor="targetAudience">Primary audience</label>
                <input
                  className="input"
                  id="targetAudience"
                  name="targetAudience"
                  value={form.targetAudience}
                  onChange={handleInputChange}
                  placeholder="Describe who you're speaking to"
                  autoComplete="off"
                />
              </div>
            </div>
          </article>

          <article className="card">
            <h2>Format &amp; Pacing</h2>
            <div className="input-grid">
              <div className="input-stack">
                <label htmlFor="selectedDifficulty">Difficulty curve</label>
                <select
                  className="select"
                  id="selectedDifficulty"
                  name="selectedDifficulty"
                  value={form.selectedDifficulty}
                  onChange={handleSelectChange}
                >
                  {difficultyOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <small>
                  {
                    difficultyOptions.find(
                      (option) => option.value === form.selectedDifficulty
                    )?.helper
                  }
                </small>
              </div>

              <div className="input-stack">
                <label htmlFor="roundCount">Number of rounds</label>
                <div className="range-wrapper">
                  <input
                    id="roundCount"
                    name="roundCount"
                    type="range"
                    min={3}
                    max={9}
                    value={form.roundCount}
                    onChange={handleInputChange}
                  />
                  <span className="badge">{form.roundCount} rounds</span>
                </div>
              </div>

              <div className="input-stack">
                <label htmlFor="tone">Host style</label>
                <select
                  className="select"
                  id="tone"
                  name="tone"
                  value={form.tone}
                  onChange={handleSelectChange}
                >
                  {toneOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <small>
                  {
                    toneOptions.find((option) => option.value === form.tone)
                      ?.tagline
                  }
                </small>
              </div>

              <div className="input-stack">
                <label>
                  <input
                    type="checkbox"
                    name="includeBonusRound"
                    checked={form.includeBonusRound}
                    onChange={handleInputChange}
                  />
                  <span style={{ marginLeft: "0.5rem" }}>
                    Add lightning bonus round
                  </span>
                </label>
              </div>
            </div>
          </article>

          <article className="card">
            <h2>Brand Flavor</h2>
            <div className="input-grid">
              <div className="input-stack">
                <label htmlFor="customTwist">Visual / narrative twist</label>
                <input
                  className="input"
                  id="customTwist"
                  name="customTwist"
                  value={form.customTwist}
                  onChange={handleInputChange}
                  placeholder="e.g. Vaporwave overlays, detective noir vibe"
                />
              </div>

              <div className="input-stack">
                <label htmlFor="runtimeGoal">Publishing cadence</label>
                <input
                  className="input"
                  id="runtimeGoal"
                  name="runtimeGoal"
                  value={form.runtimeGoal}
                  onChange={handleInputChange}
                  placeholder="e.g. every Friday night"
                />
              </div>

              <div className="input-stack">
                <label htmlFor="notes">Creative notes</label>
                <textarea
                  className="textarea"
                  id="notes"
                  name="notes"
                  placeholder="Capture thumbnails concepts, collab ideas, or script thoughts."
                  onChange={() => {
                    /* kept for journaling, unused in generator */
                  }}
                />
              </div>
            </div>
          </article>

          {outline && (
            <article className="card outline-card">
              <h2>Episode Blueprint</h2>

              <div className="summary-box">
                <h3>{outline.videoTitle}</h3>
                {outline.alternateTitles.length > 0 && (
                  <p>
                    Alternate pitches:{" "}
                    <span className="highlight">
                      {outline.alternateTitles.join(" · ")}
                    </span>
                  </p>
                )}
                <p>
                  <strong>Hook:</strong> {outline.hook}
                </p>
                <p>
                  <strong>Call to action:</strong> {outline.callToAction}
                </p>
              </div>

              <section className="outline-section">
                <h3>Production Focus</h3>
                <div className="bullet">
                  <span className="badge">Retention</span>
                  <span>{outline.retentionBeats.join(" • ")}</span>
                </div>
                <div className="bullet">
                  <span className="badge">Difficulty</span>
                  <span>{roundDifficultySpread.join(" / ")}</span>
                </div>
                <div className="bullet">
                  <span className="badge">B-Roll</span>
                  <span>{outline.bRollIdeas.join(" • ")}</span>
                </div>
              </section>

              <section className="outline-section">
                <h3>Rounds</h3>
                {outline.rounds.map((round) => (
                  <div className="round-card" key={round.roundNumber}>
                    <div className="round-header">
                      <span className="badge">
                        {round.heading} · {round.difficulty.toUpperCase()}
                      </span>
                      <span className="round-meta">
                        <span>{round.revealMoment}</span>
                      </span>
                    </div>
                    <p>{round.prompt}</p>
                    <div className="round-items">
                      {round.displayItems.map((item, itemIndex) => (
                        <span key={itemIndex}>{`${String.fromCharCode(
                          65 + itemIndex
                        )}. ${item}`}</span>
                      ))}
                    </div>
                    <div className="round-meta">
                      <span>
                        Reveal: <span className="highlight">{round.oddOne}</span>
                      </span>
                      <span>{round.explanation}</span>
                    </div>
                    <div className="round-meta">
                      <span>{round.engagementLine}</span>
                      <span>{round.retentionCue}</span>
                    </div>
                    <p style={{ color: "rgba(148,163,184,0.85)" }}>
                      {round.storytellingHook}
                      {round.productionNote ? ` ${round.productionNote}` : ""}
                    </p>
                  </div>
                ))}
                {outline.bonusRound && (
                  <div className="round-card">
                    <div className="round-header">
                      <span className="badge">
                        {outline.bonusRound.heading} · Bonus ·{" "}
                        {outline.bonusRound.difficulty.toUpperCase()}
                      </span>
                    </div>
                    <p>{outline.bonusRound.prompt}</p>
                    <div className="round-items">
                      {outline.bonusRound.displayItems.map((item, itemIndex) => (
                        <span key={itemIndex}>{`${String.fromCharCode(
                          65 + itemIndex
                        )}. ${item}`}</span>
                      ))}
                    </div>
                    <div className="round-meta">
                      <span>
                        Reveal:{" "}
                        <span className="highlight">
                          {outline.bonusRound.oddOne}
                        </span>
                      </span>
                      <span>{outline.bonusRound.explanation}</span>
                    </div>
                    <div className="round-meta">
                      <span>{outline.bonusRound.engagementLine}</span>
                      <span>{outline.bonusRound.retentionCue}</span>
                    </div>
                    <p style={{ color: "rgba(148,163,184,0.85)" }}>
                      {outline.bonusRound.storytellingHook}{" "}
                      {outline.bonusRound.productionNote}
                    </p>
                  </div>
                )}
              </section>

              <section className="outline-section">
                <h3>Publishing Checklist</h3>
                <div className="bullet">
                  <span className="badge">Hashtags</span>
                  <span>{outline.hashtags.join(" ")}</span>
                </div>
                <div className="bullet">
                  <span className="badge">Description</span>
                  <span>{outline.description}</span>
                </div>
                <div className="bullet">
                  <span className="badge">Outro</span>
                  <span>{outline.outro}</span>
                </div>
                <div className="bullet">
                  <span className="badge">Notes</span>
                  <span>{outline.publishingNotes.join(" • ")}</span>
                </div>
              </section>

              <section className="outline-section">
                <h3>Script Snapshot</h3>
                <pre>{outline.scriptSummary}</pre>
                <p className="footnote">
                  Generated on {outline.generatedAt}. Keep iterating and drop
                  fresh puzzles to keep the algorithm smiling.
                </p>
              </section>
            </article>
          )}
        </section>
      </main>
    </div>
  );
}
