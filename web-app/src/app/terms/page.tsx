import React, { ReactNode } from "react";

interface SectionProps {
  title: string;
  children: ReactNode;
  id: string;
}

const Section = ({ title, children, id }: SectionProps) => (
  <section className="mt-8" id={id}>
    <h2 className="text-xl font-semibold mb-4 text-gray-900">{title}</h2>
    <div className="space-y-3">{children}</div>
  </section>
);

export default function FiestoTerms() {
  return (
    <div className="max-w-3xl mx-auto p-6 py-16 bg-white">
      <div className="space-y-6">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Terms of Service
          </h1>
          <p className="text-gray-700 text-lg">
            By downloading, installing, or using Fiesto, you agree to these
            Terms of Service. If you don&apos;t agree, please don&apos;t use our
            app.
          </p>
        </div>
        <Section title="1. About Fiesto" id="about">
          <p className="text-gray-700">
            Fiesto is a party game mobile application owned and operated by Z21
            Ventures, LLC. The app provides various party games and activities
            designed for entertainment among friends and groups.
          </p>
          <p className="text-gray-700">
            Content Warning: Fiesto contains some mature content including but
            not limited to adult content and humor that may be sexual,
            suggestive, or vulgar in nature. It is intended strictly for mature,
            consenting users. The app is not suitable for minors or use in
            public or family settings. All participants are responsible for
            ensuring mutual consent and appropriate boundaries during gameplay.
            Z21 Ventures, LLC does not monitor user behavior or enforce gameplay
            actions.
          </p>
        </Section>
        <Section title="2. Age Requirements" id="age">
          <p className="text-gray-700">
            You must be at least 17 years old to use Fiesto. By using this app,
            you confirm that you meet this age requirement and have the legal
            capacity to enter into this agreement.
          </p>
        </Section>
        <Section title="3. Acceptable Use" id="use">
          <p className="text-gray-700">
            You agree to use Fiesto only for its intended purpose as a party
            game app. You may not:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Use the app for any illegal or unauthorized purpose</li>
            <li>Attempt to reverse engineer, hack, or modify the app</li>
            <li>Distribute, share, or resell the app or its content</li>
            <li>
              Use the app in any way that could damage or impair our services
            </li>
            <li>Use automated systems to access the app</li>
          </ul>
        </Section>
        <Section title="4. Content and Liability" id="content">
          <p className="text-gray-700 font-medium">
            Important Disclaimer: Fiesto is a party game that may generate or
            display mature content. Z21 Ventures, LLC is not responsible for:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>
              Any offense, embarrassment, or discomfort caused by game content
            </li>
            <li>Actions taken by users based on game prompts or suggestions</li>
            <li>Any disputes, arguments, or conflicts arising from gameplay</li>
            <li>
              Physical or emotional harm resulting from participation in games
            </li>
            <li>Inappropriate behavior between players during gameplay</li>
          </ul>
          <p className="text-gray-700">
            Fiesto may include prompts that are suggestive or explicit in
            nature. Users play at their own discretion. All content is for
            entertainment purposes only. Z21 Ventures, LLC does not require
            users to perform any action. Participation in any dare, challenge,
            or interaction is voluntary, and users are solely responsible for
            obtaining proper consent and respecting personal boundaries.
          </p>
        </Section>
        <Section title="5. Privacy and Data Collection" id="data">
          <p className="text-gray-700">
            Fiesto does not collect, store, or transmit personal user data. The
            app operates locally on your device and does not require account
            creation or personal information.
          </p>
          <p className="text-gray-700">
            We may collect anonymous technical information such as device type,
            operating system version, and app usage statistics solely for app
            improvement purposes. This data cannot be used to identify
            individual users.
          </p>
          <p className="text-gray-700">
            For complete privacy information, please review our Privacy Policy
            (if applicable) or contact us with questions about data handling.
          </p>
        </Section>

        <Section title="5A. In-App Purchases" id="purchases">
          <p className="text-gray-700">
            Fiesto may offer optional in-app purchases such as premium content
            or game modes. All payments are processed through the Apple App
            Store or Google Play Store and subject to their terms and billing
            policies. Z21 Ventures, LLC does not store or manage any payment
            information.
          </p>

          <h3 className="text-lg font-medium text-gray-900 mb-2 mt-4">
            No Refunds Policy:
          </h3>
          <p className="text-gray-700">
            <strong>All purchases are final.</strong> Z21 Ventures, LLC does not
            provide refunds, credits, or exchanges for any in-app purchases,
            premium content, or subscriptions, regardless of usage or
            satisfaction. Any refund requests must be directed to the Apple App
            Store or Google Play Store according to their respective refund
            policies.
          </p>

          <p className="text-gray-700 mt-3">
            Once a purchase transaction is completed through the app store, Z21
            Ventures, LLC has no ability to reverse, modify, or refund the
            transaction. We do not have access to payment processing systems or
            the ability to issue credits or refunds.
          </p>

          <p className="text-gray-700 mt-3">
            Refund eligibility, if any, is determined solely by Apple&apos;s App
            Store or Google Play Store refund policies. Z21 Ventures, LLC is not
            responsible for app store refund decisions and cannot influence or
            override their determinations.
          </p>
        </Section>

        <Section title="6. Intellectual Property" id="ip">
          <p className="text-gray-700">
            All content, features, and functionality of Fiesto are owned by Z21
            Ventures, LLC and are protected by copyright, trademark, and other
            intellectual property laws. You may not copy, modify, or distribute
            any part of the app.
          </p>
        </Section>
        <Section title="7. App Store Terms" id="stores">
          <p className="text-gray-700">
            Your download and use of Fiesto through the Apple App Store or
            Google Play Store is also subject to the respective store&apos;s
            terms of service. In case of conflict between this agreement and
            store terms, the store terms will prevail.
          </p>
        </Section>
        <Section title="8. Disclaimers and Warranties" id="disclaimers">
          <p className="text-gray-700">
            <strong>
              FIESTO IS PROVIDED &quot;AS IS&quot; WITHOUT WARRANTIES OF ANY
              KIND.{" "}
            </strong>
            Z21 Ventures, LLC disclaims all warranties, including but not
            limited to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>
              Warranties of merchantability or fitness for a particular purpose
            </li>
            <li>That the app will be error-free or uninterrupted</li>
            <li>That defects will be corrected</li>
            <li>That the app is free of viruses or harmful components</li>
          </ul>
        </Section>
        <Section title="9. Limitation of Liability" id="liability">
          <p className="text-gray-700">
            <strong>TO THE MAXIMUM EXTENT PERMITTED BY LAW,</strong> Z21
            Ventures, LLC shall not be liable for any damages arising from your
            use of Fiesto, including:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Direct, indirect, incidental, or consequential damages</li>
            <li>Personal injury or property damage</li>
            <li>Loss of data or profits</li>
            <li>Embarrassment, emotional distress, or reputational harm</li>
            <li>
              Any damages resulting from social situations or relationships
            </li>
          </ul>
          <p className="text-gray-700">
            If liability cannot be excluded, our total liability is limited to
            $1.00.
          </p>
        </Section>
        <Section title="10. Indemnification" id="indemnification">
          <p className="text-gray-700">
            You agree to defend, indemnify, and hold harmless Z21 Ventures, LLC
            from any claims, damages, or expenses arising from your use of
            Fiesto or violation of these terms.
          </p>
        </Section>
        <Section title="11. Termination" id="termination">
          <p className="text-gray-700">
            We may terminate your access to Fiesto at any time without notice if
            you violate these terms. You may stop using the app at any time by
            deleting it from your device.
          </p>
        </Section>
        <Section title="12. Updates and Changes" id="updates">
          <p className="text-gray-700">
            We may update the app and these terms from time to time. Material
            changes will be communicated through app store updates or in-app
            notifications. Continued use after changes constitutes acceptance of
            the updated terms. We are not obligated to provide updates or
            ongoing support, but may do so at our discretion.
          </p>
          <p className="text-gray-700">
            You may be required to update to the latest version to continue
            using certain features. We also recommend users to review the Terms
            of Service regularly. The most current version will always be
            available within the app or on our website (if applicable).
          </p>
        </Section>
        <Section
          title="13. Export Control and Legal Compliance"
          id="compliance"
        >
          <p className="text-gray-700">
            Fiesto is subject to U.S. export control laws. You agree not to
            export or re-export the app to any country, person, or entity
            subject to U.S. export restrictions. You represent that you are not
            located in a country subject to a U.S. government embargo or
            designated as a &quot;terrorist supporting&quot; country.
          </p>
        </Section>
        <Section title="14. Governing Law" id="law">
          <p className="text-gray-700">
            These terms are governed by the laws of the State of Delaware,
            United States, without regard to conflict of law principles. Any
            disputes will be resolved in Delaware courts. This app is intended
            for use in jurisdictions where such content is legally permitted.
            You are responsible for complying with local laws when using Fiesto.
          </p>
        </Section>
        <Section title="15. Entire Agreement" id="entire">
          <p className="text-gray-700">
            These Terms of Service constitute the entire agreement between you
            and Z21 Ventures, LLC regarding your use of Fiesto and supersede any
            prior agreements. If any provision is found invalid, the remaining
            provisions will continue in effect.
          </p>
        </Section>
        <Section title="16. Contact Information" id="contact">
          <p className="text-gray-700">
            If you have questions about these Terms of Service, please contact:
          </p>
          <p className="text-gray-700 font-medium">team@0to1hacks.com</p>
        </Section>

        <footer className="mt-12 pt-6 border-t text-center text-sm text-gray-600">
          <p>Effective Date: August 3, 2025</p>
          <p className="mt-2">© 2025 Z21 Ventures, LLC. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
