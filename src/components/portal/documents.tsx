import { useState, type FormEvent } from "react";
import { FileText, ImageUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAction } from "@/hooks/use-load";
import { useAuth } from "@/hooks/use-auth";
import { getDocumentUrl, uploadMemberDocument } from "@/lib/portal-api";
import { documentProblem } from "@/lib/registration";

const inputClass =
  "block w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-secondary file:px-3 file:py-1";

/**
 * Lets a signed-in member add or replace their formal photo and ID card. Files are private: only the
 * member and club staff can open them. Kept free of portal/ui imports so the approval screen can use it.
 */
export function DocumentUploader() {
  const { profile, refresh } = useAuth();
  const { busy, error, run } = useAction();
  const [problem, setProblem] = useState("");
  const [saved, setSaved] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const photo = form.get("photo");
    const idCard = form.get("idcard");
    const files = [
      { kind: "photo" as const, file: photo instanceof File && photo.size > 0 ? photo : null },
      { kind: "id-card" as const, file: idCard instanceof File && idCard.size > 0 ? idCard : null },
    ].filter((item): item is { kind: "photo" | "id-card"; file: File } => item.file !== null);
    setSaved("");
    if (files.length === 0) {
      setProblem("Choose a file first.");
      return;
    }
    const first = files.map((item) => documentProblem(item.file, item.kind)).find(Boolean) ?? "";
    setProblem(first);
    if (first) return;
    void run(async () => {
      for (const item of files) await uploadMemberDocument(item.kind, item.file);
      await refresh();
      formElement.reset();
      setSaved("Saved. Only you and the club admins can see these files.");
    });
  };

  return (
    <form onSubmit={submit} className="grid max-w-md gap-3 text-left">
      <label className="grid gap-1 text-sm">
        <span className="font-medium">
          Formal photo {profile?.photo_path ? "(uploaded — choose a file to replace)" : ""}
        </span>
        <input
          className={inputClass}
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp"
        />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="font-medium">
          Formal ID card {profile?.id_card_path ? "(uploaded — choose a file to replace)" : ""}
        </span>
        <input
          className={inputClass}
          type="file"
          name="idcard"
          accept="image/jpeg,image/png,image/webp,application/pdf"
        />
      </label>
      <p className="text-xs text-muted-foreground">
        JPG, PNG or WebP (ID card can also be a PDF), up to 5 MB.
      </p>
      {(problem || error) && (
        <p role="alert" className="text-sm text-destructive">
          {problem || error}
        </p>
      )}
      {saved && (
        <p role="status" className="text-sm">
          {saved}
        </p>
      )}
      <div>
        <Button type="submit" variant="gold" disabled={busy}>
          <ImageUp aria-hidden="true" />
          {busy ? "Uploading…" : "Upload"}
        </Button>
      </div>
    </form>
  );
}

/** Staff-only: opens a private document through a short-lived link. */
export function DocumentLink({ path, label }: { path: string; label: string }) {
  const { busy, error, run } = useAction();
  if (!path) return <span className="text-xs text-muted-foreground">No {label.toLowerCase()}</span>;
  return (
    <span className="inline-flex flex-col">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={busy}
        onClick={() =>
          void run(async () => {
            const url = await getDocumentUrl(path);
            window.open(url, "_blank", "noopener,noreferrer");
          })
        }
      >
        <FileText aria-hidden="true" /> {label}
      </Button>
      {error && <span className="text-xs text-destructive">{error}</span>}
    </span>
  );
}
