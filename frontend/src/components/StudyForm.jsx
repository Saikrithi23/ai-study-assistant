import { useId, useRef, useState } from "react";
import { DIFFICULTY_LEVELS, STUDY_MODES } from "../services/api";

const SAMPLE_TOPICS = ["Photosynthesis", "Python Loops", "HTTP & REST APIs"];

export default function StudyForm({
  topic,
  mode,
  difficulty,
  isLoading,
  onTopicChange,
  onModeChange,
  onDifficultyChange,
  onSubmit,
}) {
  const [topicError, setTopicError] = useState("");
  const [hasBlurredTopic, setHasBlurredTopic] = useState(false);
  const topicInputRef = useRef(null);
  const topicId = useId();
  const hintId = useId();
  const errorId = useId();

  function validateTopic(value) {
    const trimmed = value.trim();
    if (trimmed.length < 2) {
      return "Please enter a topic with at least 2 characters.";
    }
    if (trimmed.length > 200) {
      return "Topic must be 200 characters or fewer.";
    }
    return "";
  }

  function handleTopicChange(event) {
    const nextValue = event.target.value;
    onTopicChange(nextValue);

    // Clear or re-check error once the user edits after an initial error
    if (topicError || hasBlurredTopic) {
      setTopicError(validateTopic(nextValue));
    }
  }

  function handleTopicBlur() {
    if (topic.length > 0) {
      setHasBlurredTopic(true);
      setTopicError(validateTopic(topic));
    }
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const validationError = validateTopic(topic);
    setHasBlurredTopic(true);
    setTopicError(validationError);

    if (validationError) {
      topicInputRef.current?.focus();
      return;
    }

    onSubmit();
  }

  const describedBy = topicError ? `${hintId} ${errorId}` : hintId;

  return (
    <section className="card form-card" aria-labelledby="study-form-heading">
      <h2 id="study-form-heading" className="card-title">
        Create Study Material
      </h2>

      <form onSubmit={handleFormSubmit} method="POST" noValidate>
        <div className="field">
          <label htmlFor={topicId} className="field-label">
            Topic <span aria-hidden="true">*</span>
          </label>
          <span id={hintId} className="field-hint">
            Enter a concept, chapter, or skill (2–200 characters).
          </span>
          <input
            ref={topicInputRef}
            id={topicId}
            name="topic"
            type="text"
            className={`text-input${topicError ? " input-invalid" : ""}`}
            placeholder="e.g., Quantum Entanglement or React Hooks"
            value={topic}
            onChange={handleTopicChange}
            onBlur={handleTopicBlur}
            maxLength={200}
            required
            aria-invalid={topicError ? "true" : "false"}
            aria-describedby={describedBy}
            enterKeyHint="done"
          />
          {topicError && (
            <p id={errorId} className="field-error" role="alert">
              <span aria-hidden="true">⚠</span> {topicError}
            </p>
          )}

          <div className="sample-topics">
            <span className="sample-label">Try:</span>
            {SAMPLE_TOPICS.map((sample) => (
              <button
                key={sample}
                type="button"
                className="sample-chip"
                onClick={() => {
                  onTopicChange(sample);
                  setTopicError("");
                }}
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        <fieldset className="fieldset">
          <legend className="field-label">Study format</legend>
          <div className="mode-grid">
            {STUDY_MODES.map((item) => {
              const isSelected = mode === item.value;
              return (
                <label
                  key={item.value}
                  className={`option-card${isSelected ? " is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="mode"
                    value={item.value}
                    checked={isSelected}
                    onChange={() => onModeChange(item.value)}
                    className="visually-hidden"
                  />
                  <span className="option-title">{item.value}</span>
                  <span className="option-desc">{item.description}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="fieldset">
          <legend className="field-label">Difficulty level</legend>
          <div className="difficulty-group">
            {DIFFICULTY_LEVELS.map((level) => {
              const isSelected = difficulty === level;
              return (
                <label
                  key={level}
                  className={`pill-option${isSelected ? " is-selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="difficulty"
                    value={level}
                    checked={isSelected}
                    onChange={() => onDifficultyChange(level)}
                    className="visually-hidden"
                  />
                  <span>{level}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <button
          type="submit"
          className="generate-btn"
          disabled={isLoading}
          aria-busy={isLoading ? "true" : "false"}
        >
          {isLoading ? (
            <>
              <span className="btn-spinner" aria-hidden="true" />
              <span>Generating…</span>
            </>
          ) : (
            <>
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
              </svg>
              <span>Generate</span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
