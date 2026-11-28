import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "PADHLE MITTAR is an independent study tool. Not affiliated with NTA, CBSE, NBE or any exam body.",
  alternates: { canonical: "/disclaimer" },
  robots: { index: true, follow: true },
};

export default function DisclaimerPage() {
  return (
    <LegalShell title="Disclaimer" updated="1 November 2026">
      <p>
        PADHLE MITTAR is an independent educational product. This page explains the limits of what we provide,
        in plain language.
      </p>

      <h2>No affiliation</h2>
      <p>
        We are not affiliated with, endorsed by, or sponsored by the National Testing Agency (NTA), CBSE, the
        National Board of Examinations (NBE), BITS Pilani, any state examination authority, or any other exam
        body. Names such as JEE Main, JEE Advanced, NEET UG, CUET, BITSAT, NDA and CBSE are trademarks of
        their respective owners and are used only to describe the exam a student is preparing for
        (nominative use).
      </p>

      <h2>Dates, syllabus and patterns</h2>
      <p>
        Exam dates, eligibility rules, syllabus and paper patterns shown on this site are indicative. They can
        change at any time. Always confirm with the official information bulletin or the conducting body before
        making a decision. Do not rely on this site for a deadline.
      </p>

      <h2>Questions and explanations</h2>
      <p>
        Every practice question is written in-house, using publicly available syllabi and past-paper patterns
        as inspiration. Questions are not actual exam questions, and we do not claim to predict papers. Despite
        careful review, errors can happen. If you find one, email{" "}
        <a href="mailto:hello@padhlebhai.app">hello@padhlebhai.app</a> and we will fix it.
      </p>

      <h2>No guarantees</h2>
      <p>
        Using PADHLE MITTAR does not guarantee a score, rank, admission or any particular outcome. We provide a
        study structure, not a promise.
      </p>

      <h2>Not professional advice</h2>
      <p>
        Nothing on this site is medical, psychological, legal or financial advice. If you are struggling with
        stress, sleep or mental health, speak to a trusted adult or a qualified professional.
      </p>

      <h2>External links</h2>
      <p>
        Links to third-party sites are provided for convenience. We do not control and are not responsible for
        their content or practices.
      </p>

      <h2>Advertising</h2>
      <p>
        If the service displays partner links, they will be clearly labelled and kept outside practice
        sessions. They do not influence our questions or explanations.
      </p>
    </LegalShell>
  );
}
