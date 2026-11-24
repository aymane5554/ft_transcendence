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
          Welcome to PharmInfo (&quot;we&quot;, &quot;our&quot;, or
          &quot;us&quot;). PharmInfo is a platform that allows users to search
          for medicaments, find pharmacies, and receive notifications about
          medication availability. Pharmacies can create accounts to manage
          their information and share availability details.
        </p>
        <p className="mt-4 leading-7">
          This Privacy Policy explains how we collect, use, store, and protect
          your personal information when you use our website and services.
        </p>
      </>
    ),
  },
  {
    title: "2. Information We Collect",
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
        <p className="leading-7">
          We may process medication names, search terms, filters, timestamps,
          and related technical information to provide search results and
          improve the service. Searches may reveal health-related interests,
          so please avoid entering personal medical details into search fields.
        </p>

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
        <p className="leading-7">
          We may process IP addresses, browser and device information, access
          timestamps, and security logs where necessary to operate and protect
          PharmInfo.
        </p>

        <h3 className="mt-5 mb-2 font-semibold text-gray-900">
          Location Information
        </h3>
        <p className="leading-7">
          We may use pharmacy locations, including city and region, to help you
          find relevant pharmacies. If a feature requires your device location,
          we will explain the relevant permissions before using it.
        </p>
      </>
    ),
  },
  {
    title: "3. How We Use Your Information",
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
          <p className="mb-2 leading-7">
            Detect fraud, abuse, and unauthorized access.
          </p>
          <p className="leading-7">
            Comply with applicable legal obligations.
          </p>
        </div>
      </>
    ),
  },
  {
    title: "4. How We Share Your Information",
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
          Service Providers
        </h3>
        <p className="leading-7">
          We may use hosting, database, authentication, file storage, and
          notification providers to operate PharmInfo. These providers may
          process information on our behalf to deliver their services.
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
    title: "5. Medication Availability Notifications",
    content: (
      <p className="leading-7">
        Availability information is based on information supplied by
        participating pharmacies or other available sources. Availability may
        change, and a notification does not guarantee that a medication will
        still be in stock when you contact or visit a pharmacy. PharmInfo is an
        information service and does not replace advice from a qualified
        healthcare professional. You can manage or cancel notifications through
        the options provided by the platform, where available.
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
          Subject to applicable law, you may have the right to access your
          personal information, correct inaccurate information, request
          deletion where legally permitted, withdraw consent where applicable,
          object to certain processing, and submit a complaint to the competent
          data-protection authority.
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
    title: "9. Cookies",
    content: (
      <p className="leading-7">
        PharmInfo may use cookies or similar technologies to maintain login
        sessions, protect accounts, remember preferences, and support essential
        website functionality. If analytics or other non-essential tracking
        technologies are introduced, we will provide any disclosures and
        consent controls required by applicable law. Disabling essential cookies
        may prevent some features from working correctly.
      </p>
    ),
  },
  {
    title: "10. Children's Privacy",
    content: (
      <p className="leading-7">
        PharmInfo is not intended to knowingly collect personal information
        from children without appropriate authorization where required by law.
        If you believe a child has provided personal information
        inappropriately, contact us so we can assess and address the situation.
      </p>
    ),
  },
  {
    title: "11. Third-Party Links",
    content: (
      <p className="leading-7">
        PharmInfo may link to pharmacy websites and other third-party services.
        Those services have their own privacy policies, and we are not
        responsible for their privacy practices. Review their policies before
        providing personal information.
      </p>
    ),
  },
  {
    title: "12. Changes to This Policy",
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
            Your privacy matters to us. This policy explains how PharmInfo
            handles information when you search for medicaments, manage a
            pharmacy account, or receive availability notifications.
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
