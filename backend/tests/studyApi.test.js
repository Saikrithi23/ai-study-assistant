import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { createApp } from "../src/app.js";
import {
  AppError,
  buildStudyPrompt,
  DEFAULT_MODEL,
  generateStudyContent,
} from "../src/services/geminiService.js";
import { validateStudyRequest } from "../src/utils/validateRequest.js";

describe("validateStudyRequest", () => {
  it("accepts a valid topic, mode, and difficulty and trims whitespace", () => {
    const result = validateStudyRequest({
      topic: "  Photosynthesis  ",
      mode: "Notes",
      difficulty: "Beginner",
    });

    assert.equal(result.valid, true);
    assert.deepEqual(result.data, {
      topic: "Photosynthesis",
      mode: "Notes",
      difficulty: "Beginner",
    });
  });

  it("rejects empty or too-short topics", () => {
    const emptyResult = validateStudyRequest({
      topic: "   ",
      mode: "Summary",
      difficulty: "Intermediate",
    });
    assert.equal(emptyResult.valid, false);
    assert.match(emptyResult.error, /at least 2 characters/i);
  });

  it("rejects unsupported study modes and difficulty levels", () => {
    const badMode = validateStudyRequest({
      topic: "Black Holes",
      mode: "Poem",
      difficulty: "Beginner",
    });
    assert.equal(badMode.valid, false);
    assert.match(badMode.error, /Notes, Summary, Quiz, Explanation/);

    const badDifficulty = validateStudyRequest({
      topic: "Black Holes",
      mode: "Quiz",
      difficulty: "Expert",
    });
    assert.equal(badDifficulty.valid, false);
    assert.match(badDifficulty.error, /Beginner, Intermediate, Advanced/);
  });
});

describe("geminiService", () => {
  it("builds tailored system instructions for each mode and difficulty", () => {
    const { systemInstruction, userPrompt } = buildStudyPrompt({
      topic: "Recursion",
      mode: "Quiz",
      difficulty: "Intermediate",
    });

    assert.match(systemInstruction, /5 multiple-choice questions/i);
    assert.match(systemInstruction, /Intermediate learner/i);
    assert.match(userPrompt, /Topic: Recursion/);
  });

  it("throws 503 AppError when GEMINI_API_KEY is missing", async () => {
    await assert.rejects(
      () =>
        generateStudyContent(
          { topic: "HTTP", mode: "Summary", difficulty: "Beginner" },
          { apiKey: "" }
        ),
      (err) => err instanceof AppError && err.statusCode === 503
    );
  });

  it("calls interactions.create with gemini-4-hydrogen and returns trimmed text", async () => {
    let capturedParams = null;
    const mockClient = {
      interactions: {
        create: async (params) => {
          capturedParams = params;
          return { output_text: "  # Photosynthesis Notes\n- Light reactions  " };
        },
      },
    };

    const result = await generateStudyContent(
      { topic: "Photosynthesis", mode: "Notes", difficulty: "Beginner" },
      { client: mockClient }
    );

    assert.equal(capturedParams.model, DEFAULT_MODEL);
    assert.equal(capturedParams.store, false);
    assert.equal(result.model, DEFAULT_MODEL);
    assert.equal(result.content, "# Photosynthesis Notes\n- Light reactions");
  });

  it("maps 429 rate limit errors cleanly without leaking internal errors", async () => {
    const mockClient = {
      interactions: {
        create: async () => {
          const err = new Error("Quota exceeded");
          err.status = 429;
          throw err;
        },
      },
    };

    await assert.rejects(
      () =>
        generateStudyContent(
          { topic: "Calculus", mode: "Explanation", difficulty: "Advanced" },
          { client: mockClient }
        ),
      (err) =>
        err instanceof AppError &&
        err.statusCode === 429 &&
        /rate limit/i.test(err.message)
    );
  });
});

describe("Study API HTTP endpoints", () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp({
      generator: async ({ topic, mode, difficulty }) => ({
        content: `Generated ${mode} (${difficulty}) for ${topic}`,
        model: DEFAULT_MODEL,
      }),
    });

    await new Promise((resolve) => {
      server = app.listen(0, "127.0.0.1", () => {
        const address = server.address();
        baseUrl = `http://127.0.0.1:${address.port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it("GET /api/health returns ok status", async () => {
    const response = await fetch(`${baseUrl}/api/health`);
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.status, "ok");
  });

  it("POST /api/generate returns 400 for invalid input", async () => {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: "", mode: "Notes", difficulty: "Beginner" }),
    });
    const body = await response.json();

    assert.equal(response.status, 400);
    assert.match(body.error, /at least 2 characters/i);
  });

  it("POST /api/generate returns generated study content for valid input", async () => {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: "Neural Networks",
        mode: "Explanation",
        difficulty: "Beginner",
      }),
    });
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(
      body.content,
      "Generated Explanation (Beginner) for Neural Networks"
    );
    assert.equal(body.meta.topic, "Neural Networks");
    assert.equal(body.meta.model, DEFAULT_MODEL);
  });
});
