import { GoogleGenAI } from "@google/genai";

export const DEFAULT_MODEL = "gemini-4-hydrogen";

const MODE_INSTRUCTIONS = {
  Notes:
    "Create well-organized study notes in clean Markdown. Include a brief overview, clear section headings, bullet points for key concepts, important definitions, and concrete examples.",
  Summary:
    "Create a clear, concise summary in Markdown. Highlight the core thesis, 4-6 key takeaways, essential terms, and why the topic matters.",
  Quiz:
    "Create an engaging practice quiz in Markdown with 5 multiple-choice questions (labeled A-D) and 2 short-answer questions. Put a separate '## Answer Key & Explanations' section at the very end with brief explanations for every answer.",
  Explanation:
    "Provide a clear, step-by-step explanation in Markdown. Start with intuitive intuition or an analogy, build up the core ideas logically, highlight common misconceptions, and finish with a brief recap.",
};

const DIFFICULTY_INSTRUCTIONS = {
  Beginner:
    "Target audience: Complete beginner. Use plain, everyday language, explain any technical terms immediately, and rely on relatable real-world analogies.",
  Intermediate:
    "Target audience: Intermediate learner. Use standard terminology with concise clarifications, connect related concepts, and provide practical examples.",
  Advanced:
    "Target audience: Advanced learner. Provide rigorous technical depth, precise terminology, nuances, edge cases, and deeper analytical insights.",
};

export class AppError extends Error {
  /**
   * @param {string} message
   * @param {number} statusCode
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

/**
 * Builds the system instruction and prompt for a study request.
 * @param {{ topic: string, mode: string, difficulty: string }} params
 */
export function buildStudyPrompt({ topic, mode, difficulty }) {
  const modeGuide = MODE_INSTRUCTIONS[mode];
  const difficultyGuide = DIFFICULTY_INSTRUCTIONS[difficulty];

  const systemInstruction = [
    "You are an expert, supportive Study Assistant.",
    modeGuide,
    difficultyGuide,
    "Format the response using clean Markdown so students can read and study it easily. Do not wrap the entire output in a markdown code block.",
  ].join(" ");

  const userPrompt = `Topic: ${topic}\nFormat: ${mode}\nDifficulty Level: ${difficulty}`;

  return { systemInstruction, userPrompt };
}

/**
 * Generates study material using the Google Gemini API.
 * @param {{ topic: string, mode: string, difficulty: string }} params
 * @param {{ client?: { interactions: { create: Function } }, apiKey?: string }} [options]
 */
export async function generateStudyContent(params, options = {}) {
  const apiKey = options.apiKey ?? process.env.GEMINI_API_KEY;

  if (!options.client && (!apiKey || apiKey === "your_gemini_api_key_here")) {
    throw new AppError(
      "Server configuration error: GEMINI_API_KEY is missing. Add it to backend/.env locally or in your Vercel project settings.",
      503
    );
  }

  const client = options.client ?? new GoogleGenAI({ apiKey });
  const { systemInstruction, userPrompt } = buildStudyPrompt(params);

  try {
    const interaction = await client.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction: systemInstruction,
      input: userPrompt,
      store: false,
    });

    const content = interaction?.output_text?.trim();
    if (!content) {
      throw new AppError(
        "Gemini returned an empty response. Please try again with a slightly more specific topic.",
        502
      );
    }

    return {
      content,
      model: DEFAULT_MODEL,
    };
  } catch (err) {
    if (err instanceof AppError) {
      throw err;
    }

    const status = err?.status ?? err?.statusCode;
    if (status === 429) {
      throw new AppError(
        "The Gemini API rate limit was reached. Please wait a few seconds and try again.",
        429
      );
    }
    if (status === 401 || status === 403) {
      throw new AppError(
        "Unable to authenticate with the Gemini API. Please verify your GEMINI_API_KEY.",
        502
      );
    }

    throw new AppError(
      "Could not generate study content right now. Please try again in a moment.",
      502
    );
  }
}
