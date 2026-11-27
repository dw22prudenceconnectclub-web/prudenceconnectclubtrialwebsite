import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/prudence-connect-club-logo.jpeg";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [
    { title: "Member Login — Prudence Connect Club" },
    { name: "description", content: "The Prudence Connect Club member portal is coming soon." },
    { property: "og:title", content: "Member Login — Prudence Connect Club" },
    { property: "og:description", content: "A dedicated space for Prudence Connect Club members. Coming soon." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Login,
});
function Login() {
  return <main className="login-page"><div><img src={logo} alt="Prudence Connect Club logo" width="90" height="90" /><div className="mb-5 flex justify-center text-gold"><LockKeyhole size={25} /></div><h1>Our members’ corner.</h1><p>The member portal is coming soon. For now, stay connected with the club at Prudence School.</p><Button variant="gold" asChild><Link to="/"><ArrowLeft /> Back to the club</Link></Button></div></main>;
}