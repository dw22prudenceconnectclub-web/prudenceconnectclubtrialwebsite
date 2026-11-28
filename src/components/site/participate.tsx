import { useState, type FormEvent } from "react";
import { ArrowRight, CircleCheck, HeartHandshake, LoaderCircle, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ClubGear } from "@/components/club-gear";
import { formatEventDate, participation, upcomingEvents } from "@/data/club";

type Status = "idle" | "sending" | "sent" | "preview" | "error";

export function Participate({
  selected,
  onSelectEvent,
  today = "",
  showHeading = true,
}: {
  selected: string;
  onSelectEvent: (title: string) => void;
  today?: string;
  showHeading?: boolean;
}) {
  const open = upcomingEvents(today);
  const [status, setStatus] = useState<Status>("idle");
  const chosen = open.some((e) => e.title === selected) ? selected : (open[0]?.title ?? "");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    if (!participation.endpoint) {
      setStatus("preview");
      return;
    }
    setStatus("sending");
    try {
      const response = await fetch(participation.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: field("name"),
          grade: field("grade"),
          event: chosen,
          note: field("note"),
        }),
      });
      if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const heading = showHeading ? (
    <div className="reveal">
      <div className="eyebrow">Participation</div>
      <h2>
        Would you like to <em>participate in events?</em>
      </h2>
      <p>Register your interest in an upcoming event. Every student is welcome to take part.</p>
      <div className="rotary-note">
        <HeartHandshake size={26} />
        <span>Small steps. Shared purpose. Real change.</span>
      </div>
    </div>
  ) : null;

  if (status === "sent" || status === "preview") {
    return (
      <section id="participate" className="section join-section">
        <ClubGear className="join-gear" />
        <div className="site-container join-layout">
          {heading}
          <div className="join-success" role="status">
            <CircleCheck size={42} />
            {status === "sent" ? (
              <>
                <h3>Your registration has been received.</h3>
                <p>
                  Thank you. The organising team will be in touch through school if any further
                  details are needed.
                </p>
              </>
            ) : (
              <>
                <h3>Preview only: nothing was sent.</h3>
                <p>
                  Online registration is not connected yet, so your details were not saved or
                  shared. Please confirm your place with a member of the board at Prudence School.
                </p>
              </>
            )}
            <Button variant="heroOutline" onClick={() => setStatus("idle")}>
              Back to the form <ArrowRight />
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="participate" className="section join-section">
      <ClubGear className="join-gear" />
      <div className="site-container join-layout">
        {heading}
        {open.length === 0 ? (
          <div className="join-success">
            <h3>No events are open right now.</h3>
            <p>
              New events will be announced here and through the club at school. Please check back
              soon.
            </p>
          </div>
        ) : (
          <form className="join-form" onSubmit={handleSubmit}>
            <label>
              Event
              <select
                name="event"
                className="form-select"
                value={chosen}
                onChange={(e) => onSelectEvent(e.target.value)}
                required
              >
                {open.map((e) => (
                  <option key={e.title} value={e.title}>
                    {e.title} · {formatEventDate(e.date, { day: "numeric", month: "long" })}
                  </option>
                ))}
              </select>
            </label>
            <div className="form-row">
              <label>
                Full name
                <Input
                  name="name"
                  autoComplete="name"
                  placeholder="Your full name"
                  required
                  maxLength={100}
                />
              </label>
              <label>
                Grade and section
                <Input name="grade" placeholder="e.g. XI – A" required maxLength={30} />
              </label>
            </div>
            <label>
              Anything the organisers should know? (optional)
              <Textarea
                name="note"
                placeholder="Questions or special requirements"
                maxLength={500}
              />
            </label>
            <label className="consent-row">
              <input type="checkbox" name="consent" required />
              <span>
                I agree that these details may be shared with the club’s organising team for this
                event.
              </span>
            </label>
            <Button variant="gold" type="submit" className="h-12" disabled={status === "sending"}>
              {status === "sending" ? (
                <>
                  <LoaderCircle className="animate-spin" /> Sending…
                </>
              ) : (
                <>
                  Register to participate <ArrowRight />
                </>
              )}
            </Button>
            {status === "error" && (
              <span className="form-error" role="alert">
                <TriangleAlert /> We could not send your registration. Please try again, or speak
                with a board member at school.
              </span>
            )}
            {!participation.endpoint && (
              <span className="form-note">
                Preview form: online registration is not connected yet and no details are saved.
              </span>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
