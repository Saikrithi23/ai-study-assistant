import { Router } from "express";
import { generateStudyContent } from "../services/geminiService.js";
import { validateStudyRequest } from "../utils/validateRequest.js";

/**
 * Creates the Express router for study assistant API endpoints.
 * Accepts an optional generator function so tests can inject a mock.
 * @param {{ generator?: typeof generateStudyContent }} [deps]
 */
export function createStudyRouter({ generator = generateStudyContent } = {}) {
  const router = Router();

  router.get("/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
    });
  });

  router.post("/generate", async (req, res, next) => {
    const validation = validateStudyRequest(req.body);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    try {
      const result = await generator(validation.data);
      return res.status(200).json({
        content: result.content,
        meta: {
          ...validation.data,
          model: result.model,
        },
      });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
