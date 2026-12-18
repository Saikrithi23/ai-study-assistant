export const STUDY_MODES = [
  {
    value: "Notes",
    description: "Structured headings, bullets & examples",
  },
  {
    value: "Summary",
    description: "Concise overview & key takeaways",
  },
  {
    value: "Quiz",
    description: "Practice questions with answer key",
  },
  {
    value: "Explanation",
    description: "Clear step-by-step walkthrough",
  },
];

export const DIFFICULTY_LEVELS = ["Beginner", "Intermediate", "Advanced"];

/**
 * Calls the backend /api/generate endpoint to generate study content.
 * The Gemini API key stays strictly on the server and is never used here.
 * @param {{ topic: string, mode: string, difficulty: string }} payload
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function generateStudyMaterial(payload, options = {}) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
    signal: options.signal,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Non-JSON response (for example, proxy or network gateway error)
  }

  if (!response.ok) {
    const fallbackMessage =
      !data && response.status >= 500
        ? "Could not reach the backend server. If running locally, make sure the backend is running in a second terminal (cd backend && npm run dev)."
        : `Request failed with status ${response.status}. Please try again.`;
    const message = data?.error || fallbackMessage;
    throw new Error(message);
  }

  if (!data?.content) {
    throw new Error("Received an empty response from the server.");
  }

  return data;
}