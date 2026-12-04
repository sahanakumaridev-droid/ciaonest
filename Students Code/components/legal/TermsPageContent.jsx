"use client";

import LegalDocument, { LegalSection } from "@/components/legal/LegalDocument";
import { TERMS_LAST_UPDATED } from "@/lib/legal/constants";
import { COMPANY } from "@/lib/company";

const toc = [
  { id: "introduction", label: "Introduction" },
  { id: "about", label: "About CiaoNest" },
  { id: "eligibility", label: "Eligibility" },
  { id: "accounts", label: "User accounts" },
  { id: "student-responsibilities", label: "Student responsibilities" },
  { id: "landlord-responsibilities", label: "Landlord responsibilities" },
  { id: "listings", label: "Property listings" },
  { id: "ai-recommendations", label: "AI recommendations" },
  { id: "safety", label: "Safety & suitability" },
  { id: "communications", label: "Communications" },
  { id: "user-content", label: "User content & reviews" },
  { id: "prohibited", label: "Prohibited activities" },
  { id: "intellectual-property", label: "Intellectual property" },
  { id: "third-party", label: "Third-party services" },
  { id: "verification", label: "Verification disclaimer" },
  { id: "warranties", label: "Disclaimer of warranties" },
  { id: "liability", label: "Limitation of liability" },
  { id: "assumption-of-risk", label: "Assumption of risk" },
  { id: "indemnification", label: "Indemnification" },
  { id: "disputes", label: "Disputes between users" },
  { id: "termination", label: "Suspension & termination" },
  { id: "force-majeure", label: "Force majeure" },
  { id: "platform-modifications", label: "Platform modifications" },
  { id: "terms-modifications", label: "Modifications to Terms" },
  { id: "governing-law", label: "Governing law" },
  { id: "severability", label: "Severability" },
  { id: "entire-agreement", label: "Entire agreement" },
  { id: "contact", label: "Contact" },
];

const listClass = "list-disc pl-5 space-y-2 marker:text-[#A51C30]";

export default function TermsPageContent() {
  return (
    <LegalDocument
      badge="Legal"
      title="Terms of"
      titleAccent="Service"
      subtitle={`Last updated: ${TERMS_LAST_UPDATED} · ${COMPANY.name}`}
      toc={toc}
      crossLink={{ href: "/policies", label: "Privacy Policy" }}
    >
      <LegalSection id="introduction" title="Introduction">
        <p>
          Welcome to CiaoNest (&quot;CiaoNest&quot;, &quot;we&quot;, &quot;our&quot;, or
          &quot;us&quot;).
        </p>
        <p>
          These Terms of Service (&quot;Terms&quot;) govern your access to and use of the
          CiaoNest website, mobile applications, services, features, content, communication
          tools, and related technologies (collectively, the &quot;Platform&quot;).
        </p>
        <p>
          By accessing, browsing, registering for, or using the Platform, you acknowledge
          that you have read, understood, and agree to be legally bound by these Terms. If
          you do not agree with these Terms, you must not access or use the Platform.
        </p>
      </LegalSection>

      <LegalSection id="about" title="1. About CiaoNest">
        <p>
          CiaoNest is an AI-powered student housing marketplace designed to connect students
          seeking accommodation with landlords, property owners, hostel operators,
          accommodation providers, and housing managers.
        </p>
        <p>
          CiaoNest does not own, lease, manage, operate, control, inspect, endorse, or
          guarantee any property listed on the Platform unless explicitly stated otherwise.
        </p>
        <p>
          CiaoNest acts solely as an independent technology platform that facilitates
          communication and information exchange between users.
        </p>
        <p>
          All rental agreements, accommodation arrangements, property transactions,
          negotiations, payments, and housing-related decisions occur directly between
          students and accommodation providers.
        </p>
        <p>
          CiaoNest is not a party to any rental agreement, tenancy agreement, lease
          agreement, accommodation arrangement, roommate agreement, or housing-related
          contract entered into between users.
        </p>
      </LegalSection>

      <LegalSection id="eligibility" title="2. Eligibility">
        <p>To use the Platform, you must:</p>
        <ul className={listClass}>
          <li>Be at least 18 years of age or the legal age of majority in your jurisdiction.</li>
          <li>Possess the legal authority to enter into binding agreements.</li>
          <li>Provide accurate and complete registration information.</li>
          <li>Comply with all applicable laws and regulations.</li>
        </ul>
        <p>
          If you are under 18 years of age, you may only use the Platform under the
          supervision and consent of a parent or legal guardian.
        </p>
        <p>
          We reserve the right to refuse service, suspend accounts, or terminate access to
          users who fail to meet eligibility requirements.
        </p>
      </LegalSection>

      <LegalSection id="accounts" title="3. User Accounts">
        <p>
          To access certain features of the Platform, users may be required to create an
          account.
        </p>
        <p>You agree to:</p>
        <ul className={listClass}>
          <li>Provide accurate, current, and complete information.</li>
          <li>Keep account information updated.</li>
          <li>Maintain the confidentiality of login credentials.</li>
          <li>Accept responsibility for all activities occurring under your account.</li>
        </ul>
        <p>Users are prohibited from:</p>
        <ul className={listClass}>
          <li>Creating multiple accounts to circumvent restrictions.</li>
          <li>Impersonating another individual or organization.</li>
          <li>Using false identities.</li>
          <li>Providing fraudulent verification documents.</li>
          <li>Sharing accounts with third parties.</li>
        </ul>
        <p>
          CiaoNest reserves the right to suspend, restrict, or permanently terminate any
          account that violates these Terms.
        </p>
      </LegalSection>

      <LegalSection id="student-responsibilities" title="4. Student Responsibilities">
        <p>Students using the Platform agree that they shall:</p>
        <ul className={listClass}>
          <li>Provide truthful information.</li>
          <li>Submit accurate verification documents when requested.</li>
          <li>Respect property rules established by accommodation providers.</li>
          <li>Comply with applicable laws.</li>
          <li>Maintain respectful communication with landlords and other users.</li>
          <li>Use the Platform solely for lawful housing-related purposes.</li>
        </ul>
        <p>Students must not:</p>
        <ul className={listClass}>
          <li>Submit false applications.</li>
          <li>Misrepresent identity or student status.</li>
          <li>Engage in harassment, discrimination, abuse, threats, or illegal conduct.</li>
          <li>Damage property.</li>
          <li>Use the Platform for unlawful purposes.</li>
        </ul>
        <p>
          Students are solely responsible for evaluating accommodation options and determining
          whether a property meets their needs.
        </p>
      </LegalSection>

      <LegalSection id="landlord-responsibilities" title="5. Landlord and Property Provider Responsibilities">
        <p>Accommodation providers agree that:</p>
        <ul className={listClass}>
          <li>They possess legal authority to advertise the property.</li>
          <li>Property information is accurate and truthful.</li>
          <li>Photos and descriptions are genuine representations.</li>
          <li>Pricing information is accurate.</li>
          <li>Property availability information is current.</li>
          <li>All applicable laws are followed.</li>
        </ul>
        <p>Accommodation providers shall not:</p>
        <ul className={listClass}>
          <li>Post fraudulent listings.</li>
          <li>Misrepresent ownership or management authority.</li>
          <li>Publish deceptive pricing.</li>
          <li>Discriminate unlawfully against users.</li>
          <li>Upload misleading photographs.</li>
          <li>Engage in scams or fraudulent conduct.</li>
        </ul>
        <p>Accommodation providers bear sole responsibility for the accuracy of listings.</p>
      </LegalSection>

      <LegalSection id="listings" title="6. Property Listings">
        <p>
          Property listings displayed on the Platform are created and supplied by
          accommodation providers.
        </p>
        <p>
          CiaoNest does not independently verify every statement, photograph, amenity,
          description, price, safety claim, distance measurement, or feature associated with
          a listing.
        </p>
        <p>
          While we may conduct certain verification procedures, such procedures do not
          constitute a guarantee regarding:
        </p>
        <ul className={listClass}>
          <li>Ownership.</li>
          <li>Safety.</li>
          <li>Habitability.</li>
          <li>Legality.</li>
          <li>Quality.</li>
          <li>Future conduct of any user.</li>
          <li>Listing accuracy.</li>
        </ul>
        <p>
          Users acknowledge that property information may change over time and should
          independently verify information before making housing decisions.
        </p>
      </LegalSection>

      <LegalSection id="ai-recommendations" title="7. AI-Powered Recommendations">
        <p>
          The Platform may utilize artificial intelligence, machine learning, automated
          decision-making systems, algorithms, predictive analytics, recommendation engines,
          trust scores, ranking systems, and similar technologies.
        </p>
        <p>AI-generated outputs are provided solely for informational and convenience purposes.</p>
        <p>Users acknowledge that:</p>
        <ul className={listClass}>
          <li>AI recommendations may contain inaccuracies.</li>
          <li>AI-generated rankings are estimates.</li>
          <li>AI compatibility scores are not guarantees.</li>
          <li>AI-generated trust scores do not constitute endorsements.</li>
          <li>
            AI recommendations should not be considered legal, financial, housing, safety, or
            professional advice.
          </li>
        </ul>
        <p>CiaoNest shall not be liable for decisions made based on AI-generated outputs.</p>
      </LegalSection>

      <LegalSection id="safety" title="8. No Guarantee of Safety or Suitability">
        <p>CiaoNest does not guarantee:</p>
        <ul className={listClass}>
          <li>Personal safety.</li>
          <li>Property safety.</li>
          <li>User behavior.</li>
          <li>Accommodation quality.</li>
          <li>Roommate compatibility.</li>
          <li>Property condition.</li>
          <li>Neighborhood suitability.</li>
          <li>Future availability.</li>
          <li>Landlord conduct.</li>
          <li>Student conduct.</li>
        </ul>
        <p>
          Users assume all risks associated with housing arrangements, communications,
          visits, inspections, negotiations, and accommodation decisions.
        </p>
      </LegalSection>

      <LegalSection id="communications" title="9. Communications Between Users">
        <p>
          The Platform may provide messaging, communication, inquiry, and contact-sharing
          features.
        </p>
        <p>Users are solely responsible for their communications.</p>
        <p>
          CiaoNest does not routinely monitor private communications and is not responsible
          for statements, representations, promises, agreements, or commitments made between
          users.
        </p>
        <p>Users should exercise caution when sharing personal information with others.</p>
      </LegalSection>

      <LegalSection id="user-content" title="10. User Content, Reviews and Ratings">
        <p>
          Users may submit reviews, ratings, comments, feedback, photographs, messages,
          descriptions, and other content (&quot;User Content&quot;).
        </p>
        <p>
          By submitting User Content, users grant CiaoNest a worldwide, non-exclusive,
          royalty-free, transferable, sublicensable license to use, reproduce, display,
          modify, distribute, and promote such content for Platform operations, marketing,
          safety monitoring, and business purposes.
        </p>
        <p>Users are solely responsible for content they publish.</p>
        <p>Users shall not post:</p>
        <ul className={listClass}>
          <li>False information</li>
          <li>Defamatory statements</li>
          <li>Hate speech</li>
          <li>Harassment</li>
          <li>Threats</li>
          <li>Sexually explicit content</li>
          <li>Illegal content</li>
          <li>Spam</li>
          <li>Fake reviews</li>
          <li>Manipulated ratings</li>
          <li>Misleading information</li>
        </ul>
        <p>
          CiaoNest reserves the right to remove, edit, restrict, or delete any content
          without prior notice.
        </p>
      </LegalSection>

      <LegalSection id="prohibited" title="11. Prohibited Activities">
        <p>Users shall not:</p>
        <ul className={listClass}>
          <li>Violate any applicable law</li>
          <li>Engage in fraud or scams</li>
          <li>Use automated bots or scraping tools</li>
          <li>Reverse engineer the Platform</li>
          <li>Attempt unauthorized access</li>
          <li>Distribute malware or harmful code</li>
          <li>Interfere with Platform functionality</li>
          <li>Misrepresent identity</li>
          <li>Create fake accounts</li>
          <li>Upload false documentation</li>
          <li>Manipulate reviews</li>
          <li>Harass users</li>
          <li>Discriminate against users</li>
          <li>Conduct illegal transactions</li>
          <li>Use the Platform for criminal purposes</li>
        </ul>
        <p>Any violation may result in immediate suspension or permanent termination.</p>
      </LegalSection>

      <LegalSection id="intellectual-property" title="12. Intellectual Property Rights">
        <p>
          The Platform, including all software, designs, logos, trademarks, graphics,
          interfaces, databases, AI systems, algorithms, content, source code, branding, and
          technology, is owned by CiaoNest or its licensors.
        </p>
        <p>
          Users receive a limited, non-exclusive, non-transferable, revocable license to
          access and use the Platform solely for personal and lawful purposes.
        </p>
        <p>Users may not:</p>
        <ul className={listClass}>
          <li>Copy Platform content</li>
          <li>Reproduce Platform designs</li>
          <li>Create derivative works</li>
          <li>Reverse engineer Platform technology</li>
          <li>Use CiaoNest trademarks without authorization</li>
          <li>Sell or commercialize Platform content</li>
        </ul>
        <p>All rights not expressly granted remain reserved by CiaoNest.</p>
      </LegalSection>

      <LegalSection id="third-party" title="13. Third-Party Services">
        <p>
          The Platform may contain links to third-party websites, applications, services,
          advertisements, maps, payment providers, social media platforms, universities,
          landlords, or other external resources.
        </p>
        <p>CiaoNest does not control and is not responsible for:</p>
        <ul className={listClass}>
          <li>Third-party content</li>
          <li>Third-party services</li>
          <li>Third-party policies</li>
          <li>Third-party actions</li>
          <li>Third-party security practices</li>
        </ul>
        <p>Users access third-party services at their own risk.</p>
      </LegalSection>

      <LegalSection id="verification" title="14. Verification Disclaimer">
        <p>CiaoNest may conduct verification procedures relating to:</p>
        <ul className={listClass}>
          <li>Student identities</li>
          <li>Landlord identities</li>
          <li>Property ownership</li>
          <li>Property information</li>
          <li>Contact information</li>
          <li>Student status</li>
        </ul>
        <p>However, verification does not guarantee:</p>
        <ul className={listClass}>
          <li>Safety</li>
          <li>Accuracy</li>
          <li>Authenticity</li>
          <li>Ownership</li>
          <li>Future conduct</li>
          <li>Legality</li>
          <li>Reliability</li>
        </ul>
        <p>
          Users acknowledge that verification is intended to improve trust but does not
          eliminate risk.
        </p>
      </LegalSection>

      <LegalSection id="warranties" title="15. Disclaimer of Warranties">
        <p>
          The Platform is provided on an &quot;AS IS&quot; and &quot;AS AVAILABLE&quot;
          basis.
        </p>
        <p>
          To the fullest extent permitted by law, CiaoNest disclaims all warranties, whether
          express, implied, statutory, or otherwise, including but not limited to:
        </p>
        <ul className={listClass}>
          <li>Merchantability</li>
          <li>Fitness for a particular purpose</li>
          <li>Non-infringement</li>
          <li>Availability</li>
          <li>Accuracy</li>
          <li>Reliability</li>
          <li>Security</li>
          <li>Performance</li>
        </ul>
        <p>CiaoNest does not warrant that:</p>
        <ul className={listClass}>
          <li>The Platform will be uninterrupted</li>
          <li>The Platform will be error-free</li>
          <li>Listings will be accurate</li>
          <li>Users will behave appropriately</li>
          <li>Accommodation will meet expectations</li>
          <li>Communications will be secure</li>
        </ul>
      </LegalSection>

      <LegalSection id="liability" title="16. Limitation of Liability">
        <p>To the maximum extent permitted by applicable law, CiaoNest shall not be liable for:</p>
        <ul className={listClass}>
          <li>Personal injury</li>
          <li>Death</li>
          <li>Assault</li>
          <li>Harassment</li>
          <li>Theft</li>
          <li>Fraud</li>
          <li>Property damage</li>
          <li>Financial losses</li>
          <li>Lost profits</li>
          <li>Business interruption</li>
          <li>Emotional distress</li>
          <li>Housing disputes</li>
          <li>Contract disputes</li>
          <li>Landlord misconduct</li>
          <li>Student misconduct</li>
          <li>Utility failures</li>
          <li>Internet outages</li>
          <li>Building defects</li>
          <li>Property conditions</li>
          <li>Accommodation quality</li>
        </ul>
        <p>
          CiaoNest&apos;s total liability arising from or relating to the Platform shall not
          exceed the greater of:
        </p>
        <ul className={listClass}>
          <li>(a) One hundred Pakistani Rupees (PKR 100); or</li>
          <li>
            (b) Any fees directly paid to CiaoNest by the user during the preceding six
            months.
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="assumption-of-risk" title="17. User Assumption of Risk">
        <p>Users acknowledge that housing decisions involve inherent risks.</p>
        <p>Users voluntarily assume all risks associated with:</p>
        <ul className={listClass}>
          <li>Viewing properties</li>
          <li>Visiting properties</li>
          <li>Renting accommodations</li>
          <li>Sharing personal information</li>
          <li>Meeting landlords</li>
          <li>Meeting students</li>
          <li>Entering agreements</li>
          <li>Housing transactions</li>
        </ul>
        <p>Users are solely responsible for conducting their own due diligence.</p>
      </LegalSection>

      <LegalSection id="indemnification" title="18. Indemnification">
        <p>
          Users agree to defend, indemnify, and hold harmless CiaoNest, its founders,
          employees, affiliates, advisors, investors, officers, contractors, and
          representatives from any claims, liabilities, damages, losses, expenses, costs,
          penalties, or legal fees arising from:
        </p>
        <ul className={listClass}>
          <li>User conduct</li>
          <li>Violation of these Terms</li>
          <li>User content</li>
          <li>Housing disputes</li>
          <li>Property disputes</li>
          <li>Contract disputes</li>
          <li>Violations of law</li>
          <li>Misrepresentations made by the user</li>
        </ul>
        <p>This obligation survives termination of the account.</p>
      </LegalSection>

      <LegalSection id="disputes" title="19. Disputes Between Users">
        <p>CiaoNest is not a party to disputes between students and accommodation providers.</p>
        <p>
          Although CiaoNest may attempt to facilitate communication, mediation, or
          resolution, it has no obligation to:
        </p>
        <ul className={listClass}>
          <li>Investigate disputes</li>
          <li>Resolve disputes</li>
          <li>Provide compensation</li>
          <li>Enforce agreements</li>
        </ul>
        <p>
          Users remain solely responsible for resolving disputes arising from their
          interactions.
        </p>
      </LegalSection>

      <LegalSection id="termination" title="20. Account Suspension and Termination">
        <p>
          CiaoNest may suspend, restrict, deactivate, or permanently terminate accounts at its
          sole discretion if a user:
        </p>
        <ul className={listClass}>
          <li>Violates these Terms</li>
          <li>Engages in fraud</li>
          <li>Harasses others</li>
          <li>Provides false information</li>
          <li>Creates safety concerns</li>
          <li>Violates laws</li>
          <li>Damages Platform integrity</li>
        </ul>
        <p>Termination may occur without prior notice.</p>
        <p>Users may also delete their accounts at any time.</p>
      </LegalSection>

      <LegalSection id="force-majeure" title="21. Force Majeure">
        <p>
          CiaoNest shall not be liable for delays, failures, interruptions, or damages caused
          by events beyond its reasonable control, including:
        </p>
        <ul className={listClass}>
          <li>Natural disasters</li>
          <li>Floods</li>
          <li>Earthquakes</li>
          <li>Fires</li>
          <li>Government actions</li>
          <li>Political unrest</li>
          <li>Terrorism</li>
          <li>Pandemics</li>
          <li>Internet failures</li>
          <li>Utility failures</li>
          <li>Cyberattacks</li>
          <li>Labor disputes</li>
        </ul>
      </LegalSection>

      <LegalSection id="platform-modifications" title="22. Modifications to the Platform">
        <p>CiaoNest reserves the right to:</p>
        <ul className={listClass}>
          <li>Modify Platform features</li>
          <li>Add or remove services</li>
          <li>Update algorithms</li>
          <li>Change functionality</li>
          <li>Introduce paid features</li>
          <li>Discontinue features</li>
        </ul>
        <p>At any time and without liability.</p>
      </LegalSection>

      <LegalSection id="terms-modifications" title="23. Modifications to These Terms">
        <p>CiaoNest may update these Terms periodically.</p>
        <p>Updated Terms become effective upon publication on the Platform.</p>
        <p>Continued use of the Platform constitutes acceptance of revised Terms.</p>
      </LegalSection>

      <LegalSection id="governing-law" title="24. Governing Law">
        <p>
          These Terms shall be governed by and interpreted in accordance with the laws of the
          Islamic Republic of Pakistan.
        </p>
        <p>
          Any legal proceedings shall be subject to the exclusive jurisdiction of the courts
          located in Pakistan.
        </p>
      </LegalSection>

      <LegalSection id="severability" title="25. Severability">
        <p>
          If any provision of these Terms is found invalid or unenforceable, the remaining
          provisions shall remain in full force and effect.
        </p>
      </LegalSection>

      <LegalSection id="entire-agreement" title="26. Entire Agreement">
        <p>
          These Terms constitute the entire agreement between users and CiaoNest regarding use
          of the Platform and supersede all prior agreements, understandings, and
          communications.
        </p>
      </LegalSection>

      <LegalSection id="contact" title="27. Contact Information">
        <p>For questions regarding these Terms, users may contact:</p>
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
          By accessing or using the Platform, you acknowledge that you have read, understood,
          and agree to be legally bound by these Terms of Service.
        </p>
      </LegalSection>
    </LegalDocument>
  );
}
