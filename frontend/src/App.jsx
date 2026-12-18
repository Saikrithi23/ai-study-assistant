import { useRef, useState } from "react";
import Header from "./components/Header";
import ResultPanel from "./components/ResultPanel";
import StudyForm from "./components/StudyForm";
import { generateStudyMaterial } from "./services/api";
import "./App.css";

export default function App() {
  const [topic, setTopic] = useState("");
  const [mode, setMode] = useState("Notes");
  const [difficulty, setDifficulty] = useState("Beginner");

  const [content, setContent] = useState("");
  const [meta, setMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeRequest, setActiveRequest] = useState(null);

  const abortControllerRef = useRef(null);

  async function handleGenerate() {
    const cleanTopic = topic.trim();
    if (!cleanTopic) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const requestPayload = {
      topic: cleanTopic,
      mode,
      difficulty,
    };

    setActiveRequest(requestPayload);
    setIsLoading(true);
    setError("");

    try {
      const data = await generateStudyMaterial(requestPayload, {
        signal: controller.signal,
      });
      setContent(data.content);
      setMeta(data.meta ?? requestPayload);
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(
        err.message || "Unable to generate study content. Please try again."
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  }

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header />

      <main id="main-content" className="main-grid">
        <StudyForm
          topic={topic}
          mode={mode}
          difficulty={difficulty}
          isLoading={isLoading}
          onTopicChange={setTopic}
          onModeChange={setMode}
          onDifficultyChange={setDifficulty}
          onSubmit={handleGenerate}
        />

        <ResultPanel
          content={content}
          meta={meta}
          isLoading={isLoading}
          error={error}
          activeRequest={activeRequest}
          onRetry={handleGenerate}
        />
      </main>
    </div>
  );
}