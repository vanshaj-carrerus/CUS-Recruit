import type { Candidate } from "@/lib/types";

/** Pre-fills the recruiter's mail client with the candidate's interview lobby link. */
export function buildInviteMailto(
  candidate: Pick<Candidate, "email" | "name" | "firstName">,
  topic: string,
  joinUrl: string,
) {
  const firstName = candidate.firstName || candidate.name.split(/\s+/)[0] || "there";
  const subject = `Interview invitation — ${topic}`;
  const body = [
    `Hi ${firstName},`,
    "",
    "Your interview has been scheduled. You can join from the link below:",
    joinUrl,
    "",
    "Please join a few minutes early and make sure your camera and microphone work.",
    "",
    "Best regards,",
  ].join("\n");

  return `mailto:${encodeURIComponent(candidate.email)}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}
