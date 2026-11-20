import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Terms of Use — Pharminfo",
  description: "Pharminfo Terms of Use",
};

const Section = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="mt-8">
    <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
    <div className="mt-3 space-y-3 text-slate-700 leading-7">{children}</div>
  </section>
);

const BulletList = ({ items }: { items: string[] }) => (
  <ul className="list-disc pl-6 space-y-2">
    {items.map((item) => (
      <li key={item}>{item}</li>
    ))}
  </ul>
);

export default function TermsOfUsePage() {
  return (
    <main className="flex-1 bg-slate-50">
      <div className="mx-auto max-w-3xl px-6 py-12 md:py-16">
        <h1 className="text-3xl font-black text-slate-900 md:text-4xl">
          Pharminfo Terms of Use
        </h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: October 10, 2026</p>

        <p className="mt-6 text-slate-700 leading-7">
          Welcome to Pharminfo. These Terms of Use (&quot;Terms&quot;) govern your
          access to and use of the Pharminfo website and related services (the
          &quot;Platform&quot;). By creating an account or using the Platform,
          you agree to these Terms. If you do not agree, please do not use the
          Platform.
        </p>

        <Section title="1. About Pharminfo">
          <p>
            Pharminfo is a centralized platform that helps people find open
            pharmacies, check whether specific medications are listed as
            available, and communicate directly with pharmacies through a
            built-in chat. Pharminfo is an information and communication service.
            It is not a pharmacy, does not sell or deliver medications, and does
            not provide medical advice.
          </p>
        </Section>

        <Section title="2. Definitions">
          <BulletList
            items={[
              "User: any member of the public, patient or caregiver who uses the Platform to search for pharmacies or medications.",
              "Pharmacy: a pharmacy or pharmacy staff member who has registered on the Platform and been approved by an Administrator.",
              "Administrator: a person authorized by Pharminfo to manage users, pharmacies, product data and system settings.",
              "Content: any information, text, messages, listings, hours, images or data available on or submitted to the Platform.",
            ]}
          />
        </Section>

        <Section title="3. Eligibility and Accounts">
          <BulletList
            items={[
              "You must be at least 18 years old, or have the consent of a parent or legal guardian, to create an account.",
              "You agree to provide accurate, current and complete information when registering and to keep it up to date.",
              "You are responsible for keeping your login credentials confidential and for all activity under your account. Notify us immediately if you suspect unauthorized use.",
              "Pharmacy accounts are subject to review. Pharminfo may approve, reject or revoke a pharmacy registration at its discretion, including when required documents or licenses cannot be verified.",
            ]}
          />
        </Section>

        <Section title="4. Medical Disclaimer">
          <p>Pharminfo does not provide medical, pharmaceutical or professional health advice.</p>
          <BulletList
            items={[
              "Information on the Platform is for general informational purposes only and is not a substitute for advice from a doctor, pharmacist or other qualified health professional.",
              "Never disregard professional advice or delay seeking it because of something you read or were told on the Platform.",
              "In an emergency, contact your local emergency services or go to the nearest hospital immediately. Do not rely on the Platform or its chat for urgent medical needs.",
              "Chat conversations with pharmacies are for availability and general inquiries. Any dispensing decision, dosage guidance or substitution advice remains the sole responsibility of the licensed pharmacist and you should confirm it in person.",
            ]}
          />
        </Section>

        <Section title="5. Accuracy of Information and Availability">
          <BulletList
            items={[
              "Medication availability, prices (where shown), and pharmacy operating hours, including on-duty, night and weekend schedules, are provided by the pharmacies themselves.",
              "Pharminfo works to display open or closed status based on schedules entered by pharmacies, but we do not guarantee that any information is accurate, complete or up to date.",
              "A medication shown as listed or available may be out of stock by the time you arrive. Please contact the pharmacy through the chat or by phone to confirm before traveling.",
              "Administrators may verify product information to improve data integrity, but verification does not constitute a guarantee of availability, quality or suitability.",
            ]}
          />
        </Section>

        <Section title="6. Responsibilities of Users">
          <p>When using the Platform, you agree to:</p>
          <BulletList
            items={[
              "Use it only for lawful purposes and in accordance with these Terms.",
              "Provide truthful information in your profile, searches and messages.",
              "Treat pharmacists, staff, other users and Administrators with respect.",
              "Not share sensitive personal health information in chat beyond what is necessary for your inquiry.",
            ]}
          />
          <p className="mt-3">You agree not to:</p>
          <BulletList
            items={[
              "Attempt to obtain prescription-only medication unlawfully or request illegal products or services.",
              "Harass, threaten, abuse, defame or impersonate any person.",
              "Send spam, advertising, malware or unsolicited promotional content.",
              "Scrape, copy, reverse engineer or overload the Platform, or interfere with its security or normal operation.",
              "Attempt to access accounts, data or areas of the Platform you are not authorized to access.",
            ]}
          />
        </Section>

        <Section title="7. Responsibilities of Pharmacies">
          <p>Pharmacies using the Platform additionally agree to:</p>
          <BulletList
            items={[
              "Hold all licenses and authorizations required by applicable law to operate as a pharmacy, and provide proof when requested.",
              "Keep their profile, address, contact details, operating hours and on-duty schedules accurate and current.",
              "Keep medication listings and availability status reasonably up to date, and promptly remove or mark as unavailable any product that is out of stock.",
              "Not list counterfeit, expired, unauthorized or unlawfully sold products.",
              "Respond to user inquiries in a professional, timely and lawful manner, and comply with professional ethics and confidentiality obligations.",
              "Understand that Pharminfo may suspend or remove a pharmacy listing that contains inaccurate, misleading or non-compliant information.",
            ]}
          />
          <p>
            Pharmacies remain fully and solely responsible for the dispensing of
            medication, professional advice given to users, and compliance with all
            laws and regulations governing their activity.
          </p>
        </Section>

        <Section title="8. Live Chat">
          <BulletList
            items={[
              "The chat feature allows users to communicate directly with pharmacies that are registered on the Platform.",
              "Messages are stored to provide conversation history, support the service, and help resolve disputes or abuse reports.",
              "Pharminfo does not guarantee that a pharmacy will respond, or respond within a particular time.",
              "Chat messages must not contain unlawful, offensive, fraudulent or misleading content. We may restrict or suspend accounts that violate this rule.",
              "Chat is not intended for emergencies or for sharing payment card details, passwords or other highly sensitive data.",
            ]}
          />
        </Section>

        <Section title="9. Subscriptions and Notifications">
          <BulletList
            items={[
              "You may subscribe to specific medications or products to receive automated alerts, for example when a pharmacy lists the product.",
              "Notifications are provided on a best-effort basis. Delays, failures or inaccuracies may occur, and you should not rely solely on them for time-critical needs.",
              "You can manage or cancel your subscriptions and notification preferences at any time from your account settings.",
            ]}
          />
        </Section>

        <Section title="10. Privacy and Personal Data">
          <p>
            We collect and process personal data, such as account details,
            subscription preferences, chat messages and usage information, in
            order to operate the Platform. We use it to provide search, chat and
            notification features, to keep the Platform secure, to prevent abuse,
            and to produce aggregated analytics such as the number of registered
            users, pharmacies and listings.
          </p>
          <p>
            We do not sell your personal data. Access to data is restricted to
            what is needed for the service, and we apply reasonable technical and
            organizational safeguards. Your use of the Platform is also subject to
            our Privacy Policy, which explains in more detail what we collect,
            why, how long we keep it, and your rights regarding your data.
          </p>
        </Section>

        <Section title="11. Intellectual Property">
          <BulletList
            items={[
              "The Platform, including its design, source code, logo, name and original content, is owned by the Pharminfo team or its licensors and is protected by intellectual property laws.",
              "You are granted a limited, non-exclusive, non-transferable, revocable right to use the Platform for its intended purpose.",
              "Content you or a pharmacy submits remains yours. By submitting it, you grant Pharminfo a non-exclusive right to host, display and process it solely to operate and improve the Platform.",
              "You may not copy, modify, distribute or create derivative works from the Platform without our prior written permission.",
            ]}
          />
        </Section>

        <Section title="12. Third-Party Links and Services">
          <p>
            The Platform may include links to third-party websites or use
            third-party services such as maps or notification providers. We do not
            control and are not responsible for their content, availability or
            practices. Your use of them is at your own risk and subject to their
            own terms.
          </p>
        </Section>

        <Section title="13. Suspension and Termination">
          <p>
            We may suspend or terminate your access, with or without notice, if
            you breach these Terms, provide false information, misuse the
            Platform, or if required by law. You may stop using the Platform and
            request deletion of your account at any time. Provisions that by
            their nature should survive termination, including disclaimers,
            limitations of liability and intellectual property, will continue to
            apply.
          </p>
        </Section>

        <Section title="14. Disclaimer of Warranties">
          <p>
            The Platform is provided on an &quot;as is&quot; and &quot;as
            available&quot; basis, without warranties of any kind, whether express
            or implied, including accuracy, reliability, availability, fitness
            for a particular purpose and non-infringement. We do not warrant
            that the Platform will be uninterrupted, error-free or secure.
          </p>
        </Section>

        <Section title="15. Limitation of Liability">
          <p>
            To the fullest extent permitted by law, Pharminfo, its team members
            and contributors will not be liable for any indirect, incidental,
            special or consequential damages, or for any loss arising from:
          </p>
          <BulletList
            items={[
              "Reliance on information, availability, prices or operating hours displayed on the Platform.",
              "Any interaction, transaction or dispute between users and pharmacies, including the quality, safety or legality of products dispensed.",
              "Any health outcome related to the use of medication or advice obtained through or in connection with the Platform.",
              "Unauthorized access, service interruptions, data loss or technical failures.",
            ]}
          />
          <p>
            Nothing in these Terms excludes liability that cannot be excluded
            under applicable law.
          </p>
        </Section>

        <Section title="16. Indemnification">
          <p>
            You agree to indemnify and hold harmless Pharminfo and its team from
            any claims, damages or expenses arising out of your misuse of the
            Platform, your breach of these Terms, or your violation of any law or
            third-party rights.
          </p>
        </Section>

        <Section title="17. Changes to These Terms">
          <p>
            We may update these Terms from time to time. When we make material
            changes, we will update the &quot;Last updated&quot; date and may
            notify you through the Platform or by email. Continued use of the
            Platform after changes take effect means you accept the revised
            Terms.
          </p>
        </Section>

        <Section title="18. Governing Law">
          <p>
            These Terms are governed by the laws of Morocco.
            Any dispute that cannot be resolved amicably will be submitted to the
            competent courts of khouribga.
          </p>
        </Section>

        <Section title="19. Contact">
          <p>If you have questions about these Terms, please contact us:</p>
          <BulletList
            items={[
              "Email: pharminfo.contact@gmail.com",
              "Platform: Pharminfo",
            ]}
          />
        </Section>

        <p className="mt-10 rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-500 leading-6">
          Note: Pharminfo is developed as an academic project. This document is
          a general template and should be reviewed by a qualified legal
          professional before being relied upon for a live, public service.
        </p>
      </div>
    </main>
  );
}
