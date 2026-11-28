import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Terms",
  description: "The rules for using PADHLE MITTAR. Independent, educational, no score guarantees.",
  alternates: { canonical: "/terms" },
  robots: { index: true, follow: true },
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of use" updated="1 November 2026">
      <p>
        These terms govern your use of PADHLE MITTAR. By using the service, you agree to them. If you do not
        agree, please do not use the service.
      </p>

      <h2>1. Who we are</h2>
      <p>
        PADHLE MITTAR is an independent study tool. We are not a coaching institute, school, examination board
        or government body. We are not affiliated with, endorsed by, or sponsored by any exam-conducting
        authority.
      </p>

      <h2>2. Eligibility</h2>
      <p>
        You may use the service if you can form a binding contract under applicable law. If you are under 18,
        you must use it with the involvement of a parent or guardian. Do not use the service if you are under
        13.
      </p>

      <h2>3. Your account and your data</h2>
      <p>
        The current build does not require an account and stores your progress on your device. You are
        responsible for the device and browser you use. Clearing browser data may delete your progress.
      </p>

      <h2>4. Acceptable use</h2>
      <ul>
        <li>Use the service for personal study and learning.</li>
        <li>Do not scrape, bulk-download, resell or republish our content.</li>
        <li>Do not attempt to break, overload or reverse-engineer the service.</li>
        <li>Do not upload unlawful, harmful or infringing material.</li>
        <li>Do not misrepresent your results or use the service to cheat in a live examination.</li>
      </ul>
      <p>We may suspend or restrict access if these rules are broken.</p>

      <h2>5. Content and intellectual property</h2>
      <p>
        Our questions, explanations, design, copy and code are owned by us or licensed to us. Exam names and
        trademarks belong to their respective owners and are used only to describe what you are preparing for.
        You keep ownership of any content you create, such as notes you type.
      </p>

      <h2>6. No guarantees</h2>
      <p>
        We do not guarantee any score, rank, admission, eligibility or outcome. Study tools are not a
        substitute for the official syllabus, your teachers, or your own work. Exam dates, patterns and
        eligibility rules can change; always verify them with the official conducting body.
      </p>

      <h2>7. Third-party links</h2>
      <p>
        The service may link to third-party websites. We do not control them and are not responsible for their
        content, terms or privacy practices.
      </p>

      <h2>8. Paid features</h2>
      <p>
        The core loop is free. If we introduce paid features, pricing and cancellation terms will be shown
        before purchase, and we will not sell ranks, answers or score advantages.
      </p>

      <h2>9. Disclaimers and limitation of liability</h2>
      <p>
        The service is provided "as is" and "as available", without warranties of any kind to the maximum
        extent permitted by law. To the maximum extent permitted by law, we are not liable for indirect,
        incidental, special or consequential losses, or for loss of data, marks, opportunity or profits. Where
        liability cannot be excluded, our total liability is limited to the amount you paid us in the twelve
        months before the claim, or INR 1,000, whichever is greater.
      </p>
      <p>
        Nothing in these terms limits rights that cannot be limited under applicable consumer law.
      </p>

      <h2>10. Indemnity</h2>
      <p>
        You agree to indemnify us against claims arising from your misuse of the service, your violation of
        these terms, or your infringement of another person's rights.
      </p>

      <h2>11. Termination</h2>
      <p>
        You can stop using the service at any time. We may suspend or end access if you breach these terms or
        if we discontinue the service. Sections that by their nature should survive will survive.
      </p>

      <h2>12. Governing law</h2>
      <p>
        These terms are governed by the laws of India. The courts at our registered office location will have
        exclusive jurisdiction, subject to any mandatory rights you have under applicable law.
      </p>

      <h2>13. Changes</h2>
      <p>
        We may update these terms. If a change is material, we will update the date above and provide
        reasonable notice. Continued use after the change means you accept the updated terms.
      </p>

      <h2>14. Contact</h2>
      <p>
        For questions about these terms, email{" "}
        <a href="mailto:legal@padhlebhai.app">legal@padhlebhai.app</a>.
      </p>
    </LegalShell>
  );
}
