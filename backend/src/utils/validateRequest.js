export const STUDY_MODES = ["Notes", "Summary", "Quiz", "Explanation"];
export const DIFFICULTY_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const MIN_TOPIC_LENGTH = 2;
const MAX_TOPIC_LENGTH = 200;

/**
 * Validates and normalizes the incoming study generation request body.
 * @param {unknown} body
 * @returns {{ valid: true, data: { topic: string, mode: string, difficulty: string } } | { valid: false, error: string }}
 */
export function validateStudyRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { valid: false, error: "Request body must be a JSON object." };
  }

  const rawTopic = typeof body.topic === "string" ? body.topic.trim() : "";
  if (rawTopic.length < MIN_TOPIC_LENGTH) {
    return {
      valid: false,
      error: `Please enter a topic with at least ${MIN_TOPIC_LENGTH} characters.`,
    };
  }
  if (rawTopic.length > MAX_TOPIC_LENGTH) {
    return {
      valid: false,
      error: `Topic must be ${MAX_TOPIC_LENGTH} characters or fewer.`,
    };
  }

  const mode = typeof body.mode === "string" ? body.mode.trim() : "";
  if (!STUDY_MODES.includes(mode)) {
    return {
      valid: false,
      error: `Study mode must be one of: ${STUDY_MODES.join(", ")}.`,
    };
  }

  const difficulty = typeof body.difficulty === "string" ? body.difficulty.trim() : "";
  if (!DIFFICULTY_LEVELS.includes(difficulty)) {
    return {
      valid: false,
      error: `Difficulty level must be one of: ${DIFFICULTY_LEVELS.join(", ")}.`,
    };
  }

  return {
    valid: true,
    data: {
      topic: rawTopic,
      mode,
      difficulty,
    },
  };
}
