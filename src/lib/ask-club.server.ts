import { GatewayError, generateResponse } from "@lovable.dev/ai-gateway";
import { SYSTEM_PROMPT } from "./ask-club";

/** Returns the answer text, or null when the gateway fails. The question is never logged. */
export async function answerWithGateway(question: string, facts: string): Promise<string | null> {
  try {
    const response = await generateResponse({
      model: "openai/gpt-6.1-sol",
      instructions: `${SYSTEM_PROMPT}\n\n<club_info>\n${facts}\n</club_info>`,
      input: question,
      max_output_tokens: 600,
    });
    const text = response.output
      .flatMap((item) => (item.type === "message" ? item.content : []))
      .map((part) => (part.type === "output_text" ? part.text : ""))
      .join("")
      .trim();
    return text || null;
  } catch (error) {
    if (error instanceof GatewayError) console.error("ask-club gateway error", error.code, error.ids);
    else console.error("ask-club failure");
    return null;
  }
}
