import type { Metadata } from "next";
import { LegalShell } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How PADHLE MITTAR handles student data: local-first, minimal, and no behavioural ads.",
  alternates: { canonical: "/privacy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy" updated="27 November 2026">
      <p>
        PADHLE MITTAR is a study tool for students. This policy explains what we collect, why, and what you can
        do about it. It is written to be read, not to be survived.
      </p>

      <h2>The short version</h2>
      <ul>
        <li>This build keeps your profile, XP, streak, answers and mistakes in your own browser.</li>
        <li>We do not ask for a phone number, and there is no OTP.</li>
        <li>We do not run behavioural advertising, and there are no ads inside practice sessions.</li>
        <li>We use aggregate analytics to see which public pages are useful and which pages load slowly.</li>
        <li>You can download your data from Analytics, or wipe it from the pet page.</li>
      </ul>

      <h2>What we collect</h2>
      <p>
        <strong>On this device.</strong> Your name, class, target exam, attempt year, prep level, pet name and
        colour, XP, streak, answers, mistakes and mission checkmarks are stored in your browser's local
        storage. This data does not leave your device in the current build.
      </p>
      <p>
        <strong>Server logs.</strong> When you load the site, our hosting provider may process standard
        technical data such as your IP address, browser type, requested URL and timestamps for security,
        debugging and abuse prevention. We do not use these logs to build a profile of you.
      </p>
      <p>
        <strong>Product analytics.</strong> Google Analytics 4 and Vercel Analytics/Speed Insights may process
        aggregate page views, approximate location, device and browser category, referrer and performance
        timings so we can improve the site. We do not use session replay or heatmaps.
      </p>
      <p>
        <strong>What we do not collect.</strong> We do not ask for your phone number, home address, government
        ID, precise location, contacts or camera access. We do not sell personal data.
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>To make the desk work: remember your progress, show your mistakes, adjust the countdown.</li>
        <li>To keep the service safe: detect abuse, fix errors and understand aggregate usage.</li>
        <li>To improve the product using aggregated, non-identifying information.</li>
      </ul>

      <h2>Children and consent</h2>
      <p>
        Many of our users are under 18. If you are under 18, please use PADHLE MITTAR with the knowledge of a
        parent or guardian. When accounts and cloud sync launch, we will require verifiable parental consent
        for users under 18 in line with India's Digital Personal Data Protection Act, 2023, and we will not
        knowingly collect personal data from a child without it.
      </p>

      <h2>Sharing</h2>
      <p>
        We do not sell personal data. We may share limited technical data with infrastructure and analytics
        providers (for example, hosting, database, Google Analytics and Vercel) who process it on our
        instructions and under contract. We may disclose data if required by law or to protect the safety and
        rights of users.
      </p>

      <h2>Retention</h2>
      <p>
        Local data stays until you clear it in your browser or use the reset option on the pet page. Server
        logs are kept for a short period for security and then deleted or aggregated.
      </p>

      <h2>Your rights</h2>
      <p>
        Subject to applicable law, you can request access to, correction of, or deletion of your personal data,
        and you can withdraw consent. Because this build stores your data locally, you can exercise most of
        these rights immediately by downloading or resetting your data. For anything else, email{" "}
        <a href="mailto:legal@padhlebhai.app">legal@padhlebhai.app</a>. We aim to respond within 30 days.
      </p>

      <h2>Cookies and ads</h2>
      <p>
        The current build uses storage that is essential to remember your progress. Product analytics may use
        cookies or similar identifiers to count visits and measure performance; blocking them will not stop the
        app from working. We do not use advertising cookies, session replay or heatmaps. If we introduce
        sponsorships, they will be clearly labelled, will not appear inside a question, and will not use
        behavioural targeting of minors.
      </p>

      <h2>Security</h2>
      <p>
        We use reasonable technical and organisational safeguards. No method of transmission or storage is
        completely secure, so please do not put sensitive personal information into free-text fields.
      </p>

      <h2>Changes</h2>
      <p>
        If this policy changes materially, we will update the date above and, where appropriate, ask for
        consent again. Continuing to use the service after a change means you accept the updated policy.
      </p>

      <h2>Grievance Officer</h2>
      <p>
        For complaints or data requests, contact our Grievance Officer at{" "}
        <a href="mailto:legal@padhlebhai.app">legal@padhlebhai.app</a>. Include "Grievance" in the subject
        line so it is routed correctly.
      </p>
    </LegalShell>
  );
}
