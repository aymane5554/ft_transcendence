import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | PharmInfo",
  description: "Privacy Policy for the PharmInfo platform.",
};

const sections = [
  {
    title: "1. Introduction",
    content: (
      <>
        <p className="leading-7">
          Welcome to PharmInfo . PharmInfo is a platform that allows users to search
          for medicaments, check nearby pharmacies, and receive notifications about
          medication availability. Pharmacies can create accounts to manage
          their information and share availability details.
        </p>
        <p className="mt-4 leading-7">
          This Privacy Policy explains how we collect, use, store, and protect
          your personal data, the legal basis for each use, and the rights you
          have over it. It is written to meet the requirements of the EU
          General Data Protection Regulation (GDPR).
        </p>
      </>
    ),
  },
  {
    title: "2. Who Is Responsible for Your Data",
    content: (
      <>
        <p className="leading-7">
          PharmInfo is the data controller for the personal data described in
          this policy, meaning we decide why and how it is processed.
        </p>
        <p className="mt-4 leading-7">
          Where a pharmacy publishes its own listings, opening hours, or stock
          information, the pharmacy is responsible for the accuracy and
          lawfulness of the information it provides.
        </p>
      </>
    ),
  },
  {
    title: "3. Information We Collect",
    content: (
      <>
        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Account Information
        </h3>
        <p className="leading-7">
          When you create an account (directly or via Google OAuth 2.0), we may
          collect your first and last name, email address, phone number, city,
          region, password in securely hashed form, two-factor authentication
          (2FA) settings, profile avatar, and account type (such as client or
          pharmacy).
        </p>
        <p className="mt-4 leading-7">
          Pharmacy accounts may also provide a pharmacy name, phone number,
          city, region, coordinates, standard opening hours, guard duty
          schedules, listed medication inventory, and pharmacy images.
        </p>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Medication Searches
        </h3>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Messages, Uploaded Files &amp; Availability Notifications
        </h3>
        <p className="leading-7">
          If you chat with pharmacies, upload profile photos or chat
          attachments (subject to our 30 MB per-user storage quota), or
          subscribe to availability notifications, we store your messages,
          uploaded files, watched medications, and notification history to
          deliver those features.
        </p>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Technical Information
        </h3>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Location Information
        </h3>
        <p className="leading-7">
          We may use pharmacy locations, including city and region, to help you
          find relevant pharmacies. If a feature requires your device location,
          we will ask for your permission first, and you can withdraw it at any
          time in your device or browser settings.
        </p>
      </>
    ),
  },
  {
    title: "4. How We Use Your Information",
    content: (
      <>
        <p className="leading-7">
          We use the information we collect to provide and maintain PharmInfo,
          including to:
        </p>

        <div className="mt-4">
          <p className="mb-2 leading-7">
            Create and manage user and pharmacy accounts.
          </p>
          <p className="mb-2 leading-7">
            Authenticate users and protect account access.
          </p>
          <p className="mb-2 leading-7">
            Search for medicaments and display pharmacy information.
          </p>
          <p className="mb-2 leading-7">
            Send requested medication availability notifications.
          </p>
          <p className="mb-2 leading-7">
            Allow pharmacies to maintain their profiles and listings.
          </p>
          <p className="mb-2 leading-7">
            Respond to support requests and improve our services.
          </p>
          <p className="leading-7">
            Comply with applicable legal obligations.
          </p>
        </div>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Legal Bases (GDPR)
        </h3>
        <p className="leading-7">
          We only process personal data where we have a valid legal basis:
        </p>

        <div className="mt-4">
          <p className="mb-2 leading-7">
            Contract (Art. 6(1)(b)): to create and manage your account, and to
            let pharmacies maintain their profiles and listings.
          </p>
          <p className="mb-2 leading-7">
            Legitimate interests (Art. 6(1)(f)): to provide search, secure the
            platform,and improve the service.
          </p>
          <p className="mb-2 leading-7">
            Consent (Art. 6(1)(a)): for availability notifications where you
            opt in, for any health-related information, and for non-essential
            cookies if we use them.
          </p>
          <p className="leading-7">
            Legal obligation (Art. 6(1)(c)): where the law requires us to
            process or keep certain data.
          </p>
        </div>

        <p className="mt-4 leading-7">
          Where we rely on legitimate interests, we balance them against your
          rights and freedoms. We do not use your personal data for automated
          decision-making that produces legal or similarly significant effects
          on you.
        </p>
      </>
    ),
  },
  {
    title: "5. How We Share Your Information",
    content: (
      <>
        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Public Pharmacy Information
        </h3>
        <p className="leading-7">
          Pharmacy names, locations, contact details, and medication
          availability information may be visible to PharmInfo users when
          published on the platform.
        </p>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Legal Requirements
        </h3>
        <p className="leading-7">
          We may disclose information when required by law or when reasonably
          necessary to protect users, the platform, or public safety.
        </p>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Sale of Personal Information
        </h3>
        <p className="leading-7">
          We do not sell personal information to third parties. We will update
          this policy if our practices change and provide any notices required
          by law.
        </p>
      </>
    ),
  },
  {
    title: "6. International Data Transfers",
    content: (
      <p className="leading-7">
        Our service providers may be located outside your country, including
        outside the European Economic Area or Morocco. Where personal data is
        transferred to a country that has not been recognized as providing an
        adequate level of protection, we use appropriate safeguards, such as
        the European Commission&apos;s Standard Contractual Clauses, and, where
        required, obtain authorization or give notice under Moroccan law. You
        can contact us for more information about the safeguards we use.
      </p>
    ),
  },
  {
    title: "7. Medication Availability Notifications",
    content: (
      <p className="leading-7">
        Availability information is based on information supplied by
        participating pharmacies or other available sources. Availability may
        change, and a notification does not guarantee that a medication will
        still be in stock when you contact or visit a pharmacy. PharmInfo is an
        information service and does not replace advice from a qualified
        healthcare professional. You can manage or cancel notifications at any
        time through the options provided by the platform, or by contacting us.
        Withdrawing consent does not affect the lawfulness of processing
        carried out before withdrawal.
      </p>
    ),
  },
  {
    title: "6. Data Retention",
    content: (
      <>
        <p className="leading-7">
          We retain personal information for as long as your account remains
          active or as reasonably necessary to provide our services, maintain
          account security, fulfil notification requests, resolve disputes, and
          comply with legal obligations.
        </p>
        <p className="mt-4 leading-7">
          When you request account deletion from your Profile Settings, your
          account is scheduled for permanent deletion after a{" "}
          <strong>14-day grace period</strong> and a confirmation email is sent
          to your registered address. Logging back in before the 14 days expire
          automatically cancels the deletion request. Once the retention period
          elapses (or after 24 hours for administrator-initiated account
          deletions), your account profile, pharmacy records, watched products,
          notifications, chat conversations and messages, and uploaded files are
          permanently removed.
        </p>
      </>
    ),
  },
  {
    title: "7. Data Security",
    content: (
      <p className="leading-7">
        We use reasonable technical and organizational measures to protect
        information against unauthorized access, loss, alteration, or
        disclosure. Measures may include access controls, secure password
        storage, and encrypted communications where implemented. No online
        service can guarantee absolute security. Protect your login credentials
        and contact us if you suspect unauthorized access.
      </p>
    ),
  },
  {
    title: "8. Your Privacy Rights",
    content: (
      <>
        <p className="leading-7">
          We keep personal data only as long as necessary for the purposes
          described in this policy. Typical retention periods are:
        </p>
        <p className="mt-4 leading-7">
          Directly from your Profile Settings, you can request a{" "}
          <strong>PDF export of your personal data</strong> (emailed to your
          registered address) or schedule{" "}
          <strong>permanent deletion of your account</strong> (with a 14-day
          grace period and email confirmation).
        </p>
        <p className="mt-4 leading-7">
          In Morocco, personal data processing may be governed by Law 09-08 and
          relevant requirements of the Commission Nationale de contrôle de la
          protection des Données à caractère Personnel (CNDP).
        </p>
        <p className="mt-4 leading-7">
          To exercise your rights or ask questions, contact us using the details
          in the{" "}
          <a
            href="#section-13"
            className="font-medium text-(--primary) hover:text-(--tertiary) hover:underline"
          >
            Contact Us
          </a>{" "}
          section below.
        </p>
      </>
    ),
  },
  {
    title: "12. Cookies",
    content: (
      <p className="leading-7">
        PharmInfo may use cookies or similar technologies to maintain login
        sessions, protect accounts, remember preferences, and support essential
        website functionality. Essential cookies do not require consent, but
        disabling them may prevent some features from working correctly.
      </p>
    ),
  },
  {
    title: "13. Children's Privacy",
    content: (
      <p className="leading-7">
        PharmInfo is not directed at children. We do not knowingly collect
        personal data from children below the age at which they can consent to
        online services under applicable law (16 under the GDPR, unless your
        country sets a lower age between 13 and 16) without authorization from
        a parent or legal guardian. If you believe a child has provided
        personal data inappropriately, contact us and we will delete it.
      </p>
    ),
  },
  {
    title: "15. Changes to This Policy",
    content: (
      <p className="leading-7">
        We may update this Privacy Policy to reflect changes to our services,
        data practices, or legal requirements. We will update the &quot;Last
        updated&quot; date at the top of this page when changes are made and
        provide additional notice or request consent where required by law.
      </p>
    ),
  },
  {
    title: "13. Contact Us",
    content: (
      <>
        <p className="leading-7">
          If you have any questions about this Privacy Policy or wish to
          exercise your privacy rights, you can reach us at:
        </p>
        <ul className="mt-4 space-y-2 leading-7">
          <li>
            <strong>Email:</strong>{" "}
            <a
              href="mailto:pharminfo.contact@gmail.com"
              className="font-medium text-(--primary) hover:text-(--tertiary) hover:underline"
            >
              pharminfo.contact@gmail.com
            </a>
          </li>
          <li>
            <strong>Contact Page:</strong>{" "}
            <Link
              href="/contact"
              className="font-medium text-(--primary) hover:text-(--tertiary) hover:underline"
            >
              Visit our Contact Us page
            </Link>
          </li>
        </ul>
      </>
    ),
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="bg-gray-50 px-4 py-12 text-gray-700 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-4xl rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10 lg:p-14">
        <header className="mb-10 border-b border-gray-200 pb-8">
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-(--primary) hover:text-(--tertiary)"
          >
            <span aria-hidden="true">&larr;</span>
            Back to PharmInfo
          </Link>

          <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-(--primary)">
            Legal Information
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-gray-950 sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mt-4 text-sm text-gray-500">
            Last updated: November 24, 2026
          </p>

          <p className="mt-5 leading-7">
            Your privacy matters to us. This policy explains how PharmInfo uses
            your data when you search for medicaments, manage a pharmacy
            account, or receive availability notifications, and what rights you
            have under the GDPR and Moroccan Law 09-08.
          </p>
        </header>

        <div>
          {sections.map((section, index) => (
            <section
              key={section.title}
              id={`section-${index + 1}`}
              className="mb-10 scroll-mt-8"
            >
              <h2 className="mb-4 text-xl font-bold text-gray-950 sm:text-2xl">
                {section.title}
              </h2>

              <div>{section.content}</div>
            </section>
          ))}
        </div>

        <footer className="border-t border-gray-200 pt-6 text-sm text-gray-500">
          <p className="leading-7">
            Please review this policy periodically for updates.
          </p>

          <Link
            href="/"
            className="mt-4 inline-flex font-medium text-(--primary) hover:text-(--tertiary) hover:underline"
          >
            Return to PharmInfo
          </Link>
        </footer>
      </article>
    </main>
  );
}