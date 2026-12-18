import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";

function legacyCopy(text) {
  const previousFocus = document.activeElement;
  const field = Object.assign(document.createElement("textarea"), {
    value: text,
  });
  field.setAttribute("readonly", "");
  field.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    previousFocus?.focus?.({ preventScroll: true });
  }
}

export default function ResultPanel({
  content,
  meta,
  isLoading,
  error,
  activeRequest,
  onRetry,
}) {
  const [copyState, setCopyState] = useState("idle"); // "idle" | "copied" | "failed"
  const [statusMessage, setStatusMessage] = useState("");
  const timerRef = useRef(null);
  const lastAnnouncementRef = useRef("");

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Reset copy state whenever new content arrives
  useEffect(() => {
    setCopyState("idle");
    setStatusMessage("");
  }, [content]);

  async function handleCopy() {
    if (!content) return;

    let succeeded = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content);
        succeeded = true;
      } else {
        succeeded = legacyCopy(content);
      }
    } catch {
      succeeded = legacyCopy(content);
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    let msg = succeeded ? "Copied!" : "Copy failed";
    // Append a non-breaking space on identical consecutive announcements so VoiceOver announces repeats
    if (msg === lastAnnouncementRef.current) {
      msg += "\u00A0";
    }
    lastAnnouncementRef.current = msg;

    setCopyState(succeeded ? "copied" : "failed");
    setStatusMessage(msg);

    timerRef.current = setTimeout(() => {
      setCopyState("idle");
      setStatusMessage("");
    }, 2200);
  }

  return (
    <section
      className="card result-card"
      aria-labelledby="result-panel-heading"
    >
      <div className="result-header">
        <div>
          <h2 id="result-panel-heading" className="card-title">
            Study Output
          </h2>
          {meta && !isLoading && !error && (
            <div className="meta-badges">
              <span className="badge">{meta.mode}</span>
              <span className="badge badge-secondary">{meta.difficulty}</span>
              <span className="meta-topic">{meta.topic}</span>
            </div>
          )}
        </div>

        {content && !isLoading && (
          <div className="copy-wrapper">
            <button
              type="button"
              className={`copy-btn${copyState === "copied" ? " is-copied" : ""}${
                copyState === "failed" ? " is-failed" : ""
              }`}
              onClick={handleCopy}
            >
              {copyState === "copied" ? (
                <>
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <svg
                    aria-hidden="true"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span>Copy</span>
                </>
              )}
            </button>
            <span className="copy-status" role="status">
              {statusMessage}
            </span>
          </div>
        )}
      </div>

      {isLoading && (
        <div className="state-box loading-box">
          <div className="loader-ring" aria-hidden="true" />
          <p className="state-title">
            Generating {activeRequest?.difficulty} {activeRequest?.mode}…
          </p>
          <p className="state-desc">
            Preparing your study material on{" "}
            <strong>{activeRequest?.topic}</strong>.
          </p>
          <progress
            className="loading-progress"
            aria-label="Generating study material"
          />
        </div>
      )}

      {!isLoading && error && (
        <div className="state-box error-box" role="alert">
          <p className="state-title">
            <span aria-hidden="true">⚠</span> Something went wrong
          </p>
          <p className="state-desc">{error}</p>
          <button type="button" className="retry-btn" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && !content && (
        <div className="state-box empty-box">
          <svg
            aria-hidden="true"
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <p className="state-title">Your study guide will appear here</p>
          <p className="state-desc">
            Pick a topic on the left, choose Notes, Summary, Quiz, or
            Explanation, and click <strong>Generate</strong>.
          </p>
        </div>
      )}

      {!isLoading && !error && content && (
        <article className="markdown-body">
          <Markdown>{content}</Markdown>
        </article>
      )}
    </section>
  );
}
