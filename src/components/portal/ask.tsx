import { useState, type FormEvent } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorLine, Panel, fieldClass } from "@/components/portal/ui";
import { useAction } from "@/hooks/use-load";
import { MAX_QUESTION_LENGTH, questionProblem } from "@/lib/ask-club";
import { askClub } from "@/lib/portal-api";

export function AskClubPanel() {
  const { busy, error, run } = useAction();
  const [problem, setProblem] = useState("");
  const [answer, setAnswer] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const question = String(new FormData(e.currentTarget).get("question") ?? "");
    const message = questionProblem(question);
    setProblem(message);
    if (message) return;
    setAnswer("");
    void run(async () => {
      setAnswer(await askClub(question));
    });
  };

  return (
    <Panel
      title="Ask about the club"
      note="Ask about events, sessions and how the portal works. Answers come from published club information."
    >
      <form onSubmit={submit} className="grid max-w-xl gap-3">
        <label className="field">
          <span className="tile-label">Your question</span>
          <textarea
            className={fieldClass}
            name="question"
            aria-label="Your question"
            rows={3}
            maxLength={MAX_QUESTION_LENGTH}
            placeholder="When is the next session?"
            required
          />
        </label>
        <ErrorLine message={problem || error} />
        <div>
          <Button variant="gold" type="submit" disabled={busy}>
            <Sparkles aria-hidden="true" />
            {busy ? "Thinking…" : "Ask"}
          </Button>
        </div>
      </form>
      {answer && (
        <div role="status" className="mt-4 max-w-xl rounded-md border border-input p-3 text-sm">
          <p className="whitespace-pre-wrap">{answer}</p>
          <p className="mt-2 text-xs text-muted-foreground">
            AI-generated, so it can be wrong. Check with the directors for anything important, and
            do not type personal details.
          </p>
        </div>
      )}
    </Panel>
  );
}
