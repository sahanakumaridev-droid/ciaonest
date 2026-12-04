import InfoPageShell from "@/components/layout/InfoPageShell";
import Link from "next/link";
import { COMPANY } from "@/lib/company";
import { StaticPageSeoShell, generateStaticPageMetadata } from "@/lib/seo/withPageSeo";

export async function generateMetadata() {
  return generateStaticPageMetadata("/support");
}

export default async function SupportPage() {
  return (
    <StaticPageSeoShell pagePath="/support">
      <InfoPageShell
        badge="Support"
        title="We're here to"
        titleAccent="help"
        subtitle="Accounts, listings, safety, complaints, and partnerships."
        sectionBg="muted"
      >
        <h2>Contact us</h2>
        <ul>
          <li>
            <strong>Email:</strong>{" "}
            <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
          </li>
          <li>
            <strong>Phone:</strong>{" "}
            <a href={`tel:${COMPANY.phoneTel}`}>{COMPANY.phone}</a> (Mon–Sat,
            9am–6pm PKT)
          </li>
        </ul>

        <h2>What we can help with</h2>
        <ul>
          <li>Account access, sign-up, and profile updates</li>
          <li>Reporting inaccurate or misleading listings</li>
          <li>Complaints and dispute guidance between students and landlords</li>
          <li>Referral program and partnership applications</li>
          <li>University and institutional onboarding</li>
        </ul>

        <h2>Response times</h2>
        <p>
          We aim to reply to email within 1–2 business days. Urgent safety issues
          (fraud, harassment, or immediate housing risk) are prioritized. Please
          include your registered email and any property or booking reference.
        </p>

        <h2>Submit a complaint</h2>
        <p>
          If you have an issue with a listing or landlord, email support with
          evidence (screenshots, messages, receipts). Our team will review and
          follow up according to our{" "}
          <Link href="/terms">Terms of Service</Link>.
        </p>

        <h2>Help articles</h2>
        <p>
          Browse the <Link href="/help">Help Center</Link> for common questions
          about search, verification, and referrals.
        </p>
      </InfoPageShell>
    </StaticPageSeoShell>
  );
}
