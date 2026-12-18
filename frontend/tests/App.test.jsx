import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";

describe("AI Study Assistant App", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows validation error when submitting without a topic", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /generate/i }));

    expect(
      screen.getByText(/please enter a topic with at least 2 characters/i)
    ).toBeInTheDocument();
  });

  it("submits topic, mode, and difficulty, shows loading state, renders response, and copies text", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    let resolveFetch;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);

    await user.type(
      screen.getByRole("textbox", { name: /topic/i }),
      "Binary Search"
    );
    await user.click(screen.getByRole("radio", { name: /quiz/i }));
    await user.click(screen.getByRole("radio", { name: /intermediate/i }));
    await user.click(screen.getByRole("button", { name: /generate/i }));

    // Loading state is visible while request is pending
    expect(screen.getByRole("button", { name: /generating/i })).toBeDisabled();
    expect(
      screen.getByText(/generating intermediate quiz/i)
    ).toBeInTheDocument();

    // Verify request payload
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/generate",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          topic: "Binary Search",
          mode: "Quiz",
          difficulty: "Intermediate",
        }),
      })
    );

    // Resolve API response
    resolveFetch({
      ok: true,
      json: async () => ({
        content: "## Binary Search Quiz\n\n1. What is the time complexity?",
        meta: {
          topic: "Binary Search",
          mode: "Quiz",
          difficulty: "Intermediate",
        },
      }),
    });

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /binary search quiz/i })
      ).toBeInTheDocument();
    });

    const copyBtn = screen.getByRole("button", { name: /copy/i });
    await user.click(copyBtn);

    expect(writeText).toHaveBeenCalledWith(
      "## Binary Search Quiz\n\n1. What is the time complexity?"
    );
    expect(screen.getByRole("status")).toHaveTextContent("Copied!");
  });

  it("displays an error alert when the backend request fails", async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({
          error: "Server configuration error: GEMINI_API_KEY is missing.",
        }),
      })
    );

    render(<App />);

    await user.type(screen.getByRole("textbox", { name: /topic/i }), "Gravity");
    await user.click(screen.getByRole("button", { name: /generate/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(
        /GEMINI_API_KEY is missing/i
      );
    });
  });
});
