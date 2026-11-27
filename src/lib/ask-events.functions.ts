import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { events } from "@/data/club";
import { askSchema, buildMessages, createRateLimiter, type AskResult } from "./event-assistant";

const GATEWAY_URL = "https://ai-gateway.vercel.sh/v1/chat/completions";
// Gateway model ids use the creator/model form. Override with AI_GATEWAY_MODEL.
const DEFAULT_MODEL = "anthropic/claude-sonnet-4.5";

const perVisitor = createRateLimiter(8, 10 * 60_000);
const overall = createRateLimiter(300, 24 * 60 * 60_000);

/**
 * Answers a question about the club's events through Vercel AI Gateway. The API key stays on the
 * server (AI_GATEWAY_API_KEY) and the model only ever sees the published event list.
 */
export const askAboutEvents = createServerFn({ method: "POST" })
  .inputValidator(askSchema)
  .handler(async ({ data }): Promise<AskResult> => {
    const apiKey = process.env["AI_GATEWAY_API_KEY"];
    if (!apiKey) {
      return { ok: false, reason: "unavailable", message: "The events assistant is not switched on yet. Please ask a board member at school." };
    }
    const visitor = getRequestIP({ xForwardedFor: true }) ?? "unknown";
    if (!perVisitor(visitor) || !overall("all")) {
      return { ok: false, reason: "rate_limited", message: "Too many questions for now. Please try again in a few minutes." };
    }
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
    try {
      const response = await fetch(GATEWAY_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env["AI_GATEWAY_MODEL"] || DEFAULT_MODEL,
          messages: buildMessages(events, today, data.question),
          max_tokens: 300,
          temperature: 0.2,
        }),
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`Gateway responded with status ${response.status}`);
      const json = (await response.json()) as { choices?: { message?: { content?: unknown } }[] };
      const answer = json.choices?.[0]?.message?.content;
      if (typeof answer !== "string" || !answer.trim()) throw new Error("Empty answer from gateway");
      return { ok: true, answer: answer.trim() };
    } catch (error) {
      console.error("askAboutEvents failed", error instanceof Error ? error.message : error);
      return { ok: false, reason: "error", message: "Sorry, the assistant could not answer just now. Please try again shortly." };
    }
  });
