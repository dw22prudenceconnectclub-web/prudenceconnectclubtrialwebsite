import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronDown,
  CircleCheck,
  Lock,
  Mail,
  MessageSquareText,
  Search,
  Send,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { fieldClass } from "@/components/portal/ui";
import { Reveal } from "@/components/ui/reveal";
import { useAction } from "@/hooks/use-load";
import { useAuth } from "@/hooks/use-auth";
import { sendMessage } from "@/lib/portal-api";
import { contact, faqs, hasContact } from "@/data/club";

const topics = ["General", "Events", "Membership", "Collaboration", "Website"] as const;

type SendState = "idle" | "needSignIn" | "sent";

/**
 * The message box writes to the director/admin inbox. It reports success only after the API call
 * resolves, and says plainly when sign-in or the backend is missing — no pretend submissions.
 */
export function HelpDesk() {
  const { userId, profile, configured } = useAuth();
  const { busy, error, run } = useAction();
  const [topic, setTopic] = useState<(typeof topics)[number]>("General");
  const [body, setBody] = useState("");
  const [state, setState] = useState<SendState>("idle");

  const approved = Boolean(userId && profile?.status === "approved");
  const canSend = approved && configured;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = body.trim();
    if (!message) return;
    setState("idle");
    if (!canSend) {
      setState("needSignIn");
      return;
    }
    void run(async () => {
      await sendMessage({ topic, body: message });
      setBody("");
      setState("sent");
    });
  };

  return (
    <div className="help-desk">
      <Reveal className="tile help-compose">
        <div className="tile-head">
          <div>
            <span className="tile-label">Write to us</span>
            <h2 className="tile-title">Send a message</h2>
          </div>
          <span className="icon-chip">
            <MessageSquareText aria-hidden="true" />
          </span>
        </div>
        <p className="tile-sub">
          Messages go to the directors’ inbox. You will see any reply in your portal.
        </p>
        {!approved && state === "needSignIn" && (
          <p className="help-callout" role="status">
            <Lock aria-hidden="true" />
            Your message is still here. Sign in with an approved account to send it.
          </p>
        )}
        {state === "sent" && (
          <p className="help-success" role="status">
            <CircleCheck aria-hidden="true" /> Sent to the directors.
          </p>
        )}
        <form className="help-form" onSubmit={submit}>
          <label className="field">
            <span className="tile-label">Topic</span>
            <select
              className={fieldClass}
              value={topic}
              onChange={(event) => setTopic(event.target.value as (typeof topics)[number])}
            >
              {topics.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span className="tile-label">Your message</span>
            <textarea
              className={fieldClass}
              name="body"
              rows={5}
              maxLength={2000}
              required
              value={body}
              placeholder="Tell us what you need help with"
              onChange={(event) => {
                setBody(event.target.value);
                setState("idle");
              }}
            />
          </label>
          {error && (
            <p role="alert" className="help-callout">
              <TriangleAlert aria-hidden="true" /> {error}
            </p>
          )}
          {!configured && (
            <p className="tile-sub">
              The message inbox is not connected in this build, so nothing can be sent yet.
            </p>
          )}
          <div className="help-form-actions">
            <Button type="submit" variant="gold" disabled={busy || body.trim().length === 0}>
              {busy ? (
                "Sending…"
              ) : (
                <>
                  <Send aria-hidden="true" /> Send message
                </>
              )}
            </Button>
            <span className="tile-sub">{body.length}/2000</span>
          </div>
        </form>
      </Reveal>

      <Reveal className="help-contact" delay={80}>
        <div className="tile help-contact-card">
          <div className="tile-head">
            <h2 className="tile-title">Other ways to reach us</h2>
            <span className="icon-chip">
              <Mail aria-hidden="true" />
            </span>
          </div>
          {hasContact ? (
            <ul className="help-contact-list">
              {contact.email && (
                <li>
                  <span>Email</span>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </li>
              )}
              {contact.phone && (
                <li>
                  <span>Phone</span>
                  <a href={`tel:${contact.phone.replace(/\s/g, "")}`}>{contact.phone}</a>
                </li>
              )}
              {contact.advisor && (
                <li>
                  <span>Faculty advisor</span>
                  <strong>{contact.advisor}</strong>
                </li>
              )}
            </ul>
          ) : (
            <p className="tile-sub">
              Contact details and the faculty advisor have not been published yet. Please speak to a
              member of the board at Prudence School.
            </p>
          )}
        </div>
        <div className="tile help-portal-card tile--navy">
          <span className="tile-label">Member portal</span>
          <h3>Announcements, duties and attendance in one place.</h3>
          <p className="tile-sub">
            Approved members, directors and admins each have their own view of the club record.
          </p>
          <Button variant="gold" size="sm" asChild>
            <Link to={userId ? "/portal" : "/login"}>
              {userId ? "Open my portal" : "Sign in"} <ArrowRight />
            </Link>
          </Button>
        </div>
      </Reveal>
    </div>
  );
}

/** Accessible, searchable FAQ. Native details keep keyboard support without extra state. */
export function FaqList() {
  const [query, setQuery] = useState("");
  const needle = query.trim().toLowerCase();
  const list = faqs.filter(
    (item) =>
      !needle ||
      item.question.toLowerCase().includes(needle) ||
      item.answer.toLowerCase().includes(needle),
  );

  return (
    <div className="faq">
      <label className="search faq-search">
        <Search aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the answers"
          aria-label="Search frequently asked questions"
        />
      </label>
      <div className="faq-list">
        {list.length === 0 && <p className="tile-sub">No answers match that search.</p>}
        {list.map((item) => (
          <details className="faq-item" key={item.question}>
            <summary>
              <span>{item.question}</span>
              <ChevronDown aria-hidden="true" />
            </summary>
            <div className="faq-answer">
              <p>{item.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}
