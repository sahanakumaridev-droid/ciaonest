"use client";

import LegalDocument, { LegalSection } from "@/components/legal/LegalDocument";
import { PRIVACY_LAST_UPDATED } from "@/lib/legal/constants";
import { COMPANY } from "@/lib/company";

const toc = [
  { id: "introduction", label: "Introduction" },
  { id: "about", label: "About CiaoNest" },
  { id: "collect", label: "Information we collect" },
  { id: "use", label: "How we use information" },
  { id: "communications", label: "User communications" },
  { id: "ai", label: "AI & automated systems" },
  { id: "sharing", label: "Information sharing" },
  { id: "responsibility", label: "User responsibility" },
  { id: "property", label: "Property listings" },
  { id: "retention", label: "Data retention" },
  { id: "security", label: "Security" },
  { id: "third-party", label: "Third-party services" },
  { id: "legal", label: "Legal compliance" },
  { id: "limitation", label: "Limitation of responsibility" },
  { id: "changes", label: "Changes" },
  { id: "contact", label: "Contact" },
  { id: "platform-notice", label: "Platform notice" },
];

export default function PrivacyPageContent() {
  return (
    <LegalDocument
      badge="Legal"
      title="Privacy"
      titleAccent="Policy"
      subtitle={`Last updated: ${PRIVACY_LAST_UPDATED} · ${COMPANY.name}`}
      toc={toc}
      crossLink={{ href: "/terms", label: "Terms of Service" }}
    >
      <LegalSection id="introduction" title="Introduction">
        <p>
          CiaoNest (&quot;CiaoNest&quot;, &quot;Company&quot;, &quot;we&quot;, &quot;our&quot;, or
          &quot;us&quot;) respects your privacy and is committed to protecting the personal
          information of students, landlords, accommodation providers, visitors, and other
          users of the CiaoNest platform (&quot;Platform&quot;).
        </p>
        <p>
          This Privacy Policy explains how we collect, use, store, disclose, and protect
          information when you access or use our website, applications, communication tools,
          services, and related technologies.
        </p>
        <p>
          By accessing or using the Platform, you acknowledge that you have read and
          understood this Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection id="about" title="1. About CiaoNest">
        <p>
          CiaoNest is an AI-powered student housing marketplace that facilitates connections
          between students seeking accommodation and accommodation providers offering housing
          opportunities.
        </p>
        <p>
          CiaoNest does not own, operate, lease, manage, control, inspect, or guarantee any
          property listed on the Platform. Any accommodation arrangement, rental agreement,
          tenancy agreement, payment arrangement, property viewing, or housing-related
          transaction occurs directly between users.
        </p>
        <p>
          CiaoNest acts solely as a technology platform that facilitates information exchange
          and communication between users.
        </p>
      </LegalSection>

      <LegalSection id="collect" title="2. Information We Collect">
        <p>
          We may collect information that users voluntarily provide, including account
          registration information, identity verification information, student verification
          information, contact details, accommodation preferences, property information,
          communications, photographs, reviews, ratings, support requests, and other
          information submitted through the Platform.
        </p>
        <p>
          We may also collect technical information including device identifiers, browser
          information, operating system information, IP addresses, location-related
          information, usage statistics, cookies, analytics information, and interaction
          data relating to use of the Platform.
        </p>
        <p>
          Where applicable, we may collect identity verification documents, student
          identification documents, landlord verification documents, ownership-related
          information, and other materials necessary to support Platform trust and safety
          procedures.
        </p>
      </LegalSection>

      <LegalSection id="use" title="3. How We Use Information">
        <p>
          We use collected information to operate, maintain, improve, secure, and develop
          the Platform.
        </p>
        <p>
          Information may be used to verify users, facilitate communication, improve housing
          recommendations, personalize user experiences, detect fraudulent activity, investigate
          potential misuse, provide customer support, enforce our policies, improve platform
          security, conduct analytics, develop artificial intelligence systems, and comply with
          legal obligations.
        </p>
        <p>
          We may also use information to improve the accuracy and effectiveness of
          recommendation engines, trust scoring systems, verification processes, search
          functionality, and platform performance.
        </p>
      </LegalSection>

      <LegalSection id="communications" title="4. Communications Between Users">
        <p>
          The Platform may enable students and accommodation providers to communicate directly.
        </p>
        <p>
          Users acknowledge that information voluntarily shared with another user may become
          available to that user.
        </p>
        <p>
          CiaoNest is not responsible for how users utilize information voluntarily exchanged
          between users through or outside the Platform.
        </p>
        <p>Users are encouraged to exercise caution when sharing personal information.</p>
      </LegalSection>

      <LegalSection id="ai" title="5. AI and Automated Systems">
        <p>
          CiaoNest may utilize artificial intelligence, machine learning models, automated
          recommendation systems, trust scoring systems, ranking technologies, fraud detection
          tools, and similar technologies.
        </p>
        <p>
          Information provided by users may be processed through such systems to improve platform
          functionality, matching accuracy, safety processes, user experience, and operational
          efficiency.
        </p>
        <p>
          Automated outputs are intended to assist users and should not be interpreted as
          guarantees, endorsements, legal advice, financial advice, safety assurances, or
          professional recommendations.
        </p>
      </LegalSection>

      <LegalSection id="sharing" title="6. Information Sharing">
        <p>
          We may share information with service providers, technology partners, verification
          providers, hosting providers, analytics providers, legal advisors, auditors, law
          enforcement authorities, regulators, and other entities where reasonably necessary
          for Platform operations, legal compliance, security, fraud prevention, or business
          purposes.
        </p>
        <p>
          Information may also be shared with other users where necessary to facilitate
          accommodation inquiries, housing arrangements, property communications, verification
          processes, and related interactions.
        </p>
        <p>We do not sell personal information to third parties.</p>
      </LegalSection>

      <LegalSection id="responsibility" title="7. User Responsibility">
        <p>
          Users are responsible for ensuring that information submitted to the Platform is
          accurate, complete, lawful, and up to date.
        </p>
        <p>
          Students and accommodation providers remain solely responsible for their decisions,
          communications, negotiations, agreements, property visits, housing arrangements, and
          transactions.
        </p>
        <p>
          CiaoNest does not independently verify every statement, photograph, review, property
          description, amenity listing, pricing detail, ownership claim, or user representation
          appearing on the Platform.
        </p>
      </LegalSection>

      <LegalSection id="property" title="8. Property Information and Listings">
        <p>
          Property information displayed on the Platform is generally supplied by accommodation
          providers.
        </p>
        <p>
          Although CiaoNest may perform certain verification activities, we do not guarantee the
          completeness, accuracy, legality, availability, quality, safety, ownership status,
          condition, suitability, or reliability of any listing.
        </p>
        <p>
          Users are responsible for conducting their own independent assessment and due diligence
          before entering into any accommodation arrangement.
        </p>
      </LegalSection>

      <LegalSection id="retention" title="9. Data Retention">
        <p>
          We retain information for as long as reasonably necessary to operate the Platform,
          comply with legal obligations, resolve disputes, enforce agreements, maintain security,
          and support legitimate business purposes.
        </p>
        <p>
          We reserve the right to retain information where retention is required by law,
          regulatory requirements, fraud prevention measures, dispute resolution processes, or
          security investigations.
        </p>
      </LegalSection>

      <LegalSection id="security" title="10. Security">
        <p>
          CiaoNest implements reasonable administrative, technical, and organizational measures
          designed to protect information against unauthorized access, disclosure, alteration,
          misuse, or destruction.
        </p>
        <p>
          However, no electronic system, network, database, transmission method, or storage
          solution can be guaranteed to be completely secure.
        </p>
        <p>
          Users acknowledge and accept the inherent risks associated with electronic
          communications and internet-based services.
        </p>
      </LegalSection>

      <LegalSection id="third-party" title="11. Third-Party Services">
        <p>
          The Platform may contain links to third-party websites, services, advertisements, maps,
          social media platforms, accommodation providers, universities, or external resources.
        </p>
        <p>
          CiaoNest is not responsible for the privacy practices, content, security measures,
          policies, or activities of any third party.
        </p>
        <p>Users interact with third-party services at their own discretion and risk.</p>
      </LegalSection>

      <LegalSection id="legal" title="12. Legal Compliance and Protection">
        <p>
          We may access, preserve, use, or disclose information where we reasonably believe such
          action is necessary to comply with applicable laws, regulations, court orders, legal
          proceedings, governmental requests, law enforcement investigations, security
          requirements, fraud prevention efforts, or the protection of CiaoNest, its users, and
          the public.
        </p>
      </LegalSection>

      <LegalSection id="limitation" title="13. Limitation of Responsibility">
        <p>
          CiaoNest provides a technology platform intended to facilitate connections between
          students and accommodation providers.
        </p>
        <p>
          CiaoNest is not a landlord, property owner, property manager, real estate broker,
          housing operator, accommodation provider, insurer, financial institution, or party to
          any rental arrangement.
        </p>
        <p>
          CiaoNest does not control and is not responsible for user conduct, rental agreements,
          tenancy agreements, payments made between users, property conditions, housing disputes,
          accommodation outcomes, personal interactions, property visits, safety incidents,
          financial losses, contractual disputes, property damage, or any actions taken by
          students, landlords, or third parties.
        </p>
        <p>
          Any accommodation arrangement or transaction is entered into solely between the relevant
          users.
        </p>
      </LegalSection>

      <LegalSection id="changes" title="14. Changes to This Privacy Policy">
        <p>
          CiaoNest reserves the right to modify, update, revise, or replace this Privacy Policy
          at any time.
        </p>
        <p>
          Updated versions shall become effective upon publication on the Platform unless
          otherwise required by law.
        </p>
        <p>
          Continued use of the Platform following publication of changes constitutes acceptance
          of the updated Privacy Policy.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="15. Contact Information">
        <p>Questions regarding this Privacy Policy may be directed to:</p>
        <p>
          CiaoNest
          <br />
          Email:{" "}
          <a
            href={`mailto:${COMPANY.email}`}
            className="text-[#A51C30] font-medium hover:underline"
          >
            {COMPANY.email}
          </a>
          <br />
          Website:{" "}
          <a
            href="https://www.ciaonest.com"
            className="text-[#A51C30] font-medium hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            www.ciaonest.com
          </a>
        </p>
        <p>
          By accessing or using the Platform, you acknowledge that you have read and understood
          this Privacy Policy and consent to the collection, use, storage, and disclosure of
          information as described herein.
        </p>
      </LegalSection>

      <LegalSection id="platform-notice" title="Important Platform Notice">
        <p>
          CiaoNest is an independent technology platform that facilitates connections between
          students seeking accommodation and accommodation providers offering housing
          opportunities.
        </p>
        <p>
          CiaoNest does not own, lease, manage, operate, control, broker, inspect, endorse, or
          guarantee any property listed on the Platform. CiaoNest is not a landlord, property
          manager, real estate broker, accommodation provider, financial institution, insurer, or
          party to any rental, tenancy, accommodation, or housing-related agreement entered into
          between users.
        </p>
        <p>
          All communications, negotiations, property visits, rental arrangements, tenancy
          agreements, accommodation bookings, financial transactions, deposits, payments, refunds,
          and housing-related decisions occur directly between students and accommodation providers.
        </p>
        <p>
          While CiaoNest may provide verification tools, trust features, AI-powered
          recommendations, safety resources, communication tools, and informational assistance,
          such services are provided solely to enhance the user experience and do not constitute a
          guarantee, warranty, endorsement, certification, or representation regarding any user,
          property, listing, accommodation provider, student, or housing arrangement.
        </p>
        <p>
          Users acknowledge and agree that they are solely responsible for evaluating accommodation
          options, verifying information, conducting appropriate due diligence, assessing risks,
          entering into agreements, making payments, and making housing-related decisions.
        </p>
        <p>
          To the fullest extent permitted by applicable law, CiaoNest shall not be responsible or
          liable for any disputes, losses, damages, injuries, claims, costs, expenses, property
          damage, personal injury, safety incidents, fraudulent activity, misrepresentations,
          contractual disputes, accommodation issues, financial losses, payment disputes, landlord
          conduct, student conduct, third-party actions, or any consequences arising directly or
          indirectly from interactions between users.
        </p>
        <p>
          By accessing or using the Platform, users acknowledge that CiaoNest acts solely as a
          technology intermediary and that any accommodation arrangement or transaction is entered
          into at their own discretion and risk.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
