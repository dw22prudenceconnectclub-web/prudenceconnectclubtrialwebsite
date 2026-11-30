import { createServerFn } from "@tanstack/react-start";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import {
  buildFacts,
  cleanQuestion,
  createLimiter,
  questionProblem,
  type AskAnnouncement,
  type AskSession,
} from "./ask-club";

export type AskResult = { ok: true; answer: string } | { ok: false; message: string };

const allow = createLimiter(10, 10 * 60_000);

const fail = (message: string): AskResult => ({ ok: false, message });

/** Member-only. Reads club-wide info with the caller's own session, so row level security still applies. */
export const askClubFn = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ question: z.string().max(4000) }).parse(input))
  .handler(async ({ data, context }): Promise<AskResult> => {
    const problem = questionProblem(data.question);
    if (problem) return fail(problem);

    // Untyped client: the generated types may not list every portal table.
    const client = context.supabase as unknown as SupabaseClient;
    const { data: role, error: roleError } = await client.rpc("app_role");
    if (roleError || !role) return fail("Only approved club members can use the assistant.");

    if (!allow(context.userId))
      return fail("You have asked a lot of questions. Please wait a few minutes and try again.");

    const [announcements, sessions] = await Promise.all([
      client
        .from("announcements")
        .select("title, category, body, created_at")
        .order("created_at", { ascending: false })
        .limit(10),
      client
        .from("sessions")
        .select("title, session_date, status, note")
        .order("session_date", { ascending: false })
        .limit(10),
    ]);

    const facts = buildFacts({
      today: new Date().toISOString().slice(0, 10),
      announcements: (announcements.data ?? []) as AskAnnouncement[],
      sessions: (sessions.data ?? []) as AskSession[],
    });

    const { answerWithGateway } = await import("./ask-club.server");
    const answer = await answerWithGateway(cleanQuestion(data.question), facts);
    if (!answer) return fail("The assistant could not answer just now. Please try again.");
    return { ok: true, answer };
  });
      if (!response.ok) return fail("The assistant could not answer just now. Please try again.");
      const body = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const answer = body.choices?.[0]?.message?.content?.trim();
      if (!answer) return fail("The assistant did not return an answer. Please try again.");
      return { ok: true, answer };
    } catch {
      // The question text is never logged: members are mostly minors.
      return fail("The assistant could not answer just now. Please try again.");
    }
  });
