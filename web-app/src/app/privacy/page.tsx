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

export default function FiestoPrivacy() {
  return (
    <div className="max-w-3xl mx-auto p-6 py-16 bg-white">
      <div className="space-y-6">
        <div className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Privacy Policy
          </h1>
          <p className="text-gray-700 text-lg">
            This Privacy Policy explains how Z21 Ventures, LLC collects, uses,
            and protects your information when you use the Fiesto mobile
            application.
          </p>
        </div>

        <Section title="1. Information We Collect" id="collection">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Information We DO NOT Collect:
          </h3>
          <p className="text-gray-700">
            Fiesto is designed with privacy in mind. We do not collect, store,
            or transmit:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>
              Personal identification information (name, email, phone number)
            </li>
            <li>User-generated content or gameplay data</li>
            <li>Location data or GPS coordinates</li>
            <li>Contact lists or social media information</li>
            <li>Photos, videos, or other media files</li>
            <li>Biometric data or health information</li>
          </ul>

          <h3 className="text-lg font-medium text-gray-900 mb-2 mt-6">
            Information We May Collect:
          </h3>
          <p className="text-gray-700">
            We may collect limited, anonymous technical information solely to
            improve app performance and functionality:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Anonymous usage statistics and performance metrics</li>
            <li>Product interaction data (features used, session duration)</li>
            <li>
              Anonymous purchase and subscription data (processed through
              RevenueCat)
            </li>
            <li>
              Anonymous analytics and diagnostic data (processed through
              PostHog)
            </li>
            <li>Randomized user identifiers for analytics purposes</li>
            <li>
              Purchase transaction data (handled by Apple/Google app stores)
            </li>
          </ul>
          <p className="text-gray-700 font-medium">
            All data collected uses randomized identifiers and cannot be used to
            identify individual users. This information is used only for app
            improvement, analytics, and subscription management purposes.
          </p>
        </Section>

        <Section title="2. Purchase and Payment Information" id="payments">
          <p className="text-gray-700">
            Fiesto is a paid application available through the Apple App Store
            and Google Play Store. All payment processing is handled entirely by
            Apple and Google respectively.
          </p>

          <h3 className="text-lg font-medium text-gray-900 mb-2 mt-4">
            Subscription Management:
          </h3>
          <p className="text-gray-700">
            We use RevenueCat to manage subscription status and purchase
            verification. RevenueCat processes anonymous subscription data
            including:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Subscription status and renewal information</li>
            <li>Purchase receipt verification</li>
            <li>Anonymous transaction identifiers</li>
          </ul>
          <p className="text-gray-700">
            All subscription data processed by RevenueCat uses randomized
            identifiers and cannot be linked to your personal identity.
          </p>

          <p className="text-gray-700 mt-4">
            <strong>We do not collect, store, or have access to:</strong>
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Credit card or payment method information</li>
            <li>Billing addresses or financial data</li>
            <li>Personal information from purchase transactions</li>
          </ul>
          <p className="text-gray-700">
            For payment-related inquiries, refunds, or disputes, please contact
            Apple or Google directly through their respective app stores.
          </p>
        </Section>

        <Section title="3. How We Use Information" id="usage">
          <p className="text-gray-700">
            The limited technical information we may collect is used solely to:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Improve app performance and stability</li>
            <li>Fix bugs and technical issues</li>
            <li>Optimize the user experience</li>
            <li>Ensure app compatibility across devices</li>
            <li>Manage subscription status and app access</li>
            <li>Analyze app usage patterns through anonymous analytics</li>
            <li>Monitor app performance and user experience metrics</li>
            <li>
              Understand which features are most popular or need improvement
            </li>
          </ul>
          <p className="text-gray-700">
            We do not use this information for advertising, marketing, or any
            other commercial purposes beyond app functionality and improvement.
          </p>
        </Section>

        <Section title="4. Information Sharing and Disclosure" id="sharing">
          <p className="text-gray-700">
            We do not sell, trade, or otherwise transfer any user information to
            third parties. Since we collect minimal anonymous data, there is
            essentially nothing to share.
          </p>
          <p className="text-gray-700">
            Anonymous data may be processed by our third-party service providers
            (RevenueCat for subscription management and PostHog for analytics)
            as part of their services, but no personally identifiable
            information is shared since none is collected. All data uses
            randomized identifiers that cannot be traced back to individuals.
          </p>
          <p className="text-gray-700">
            We may disclose information only if required by law or to protect
            our legal rights, but given the anonymous nature of any data we
            collect, this is highly unlikely.
          </p>
        </Section>

        <Section title="5. Data Storage and Security" id="security">
          <p className="text-gray-700">
            Fiesto operates primarily as a local application on your device.
            Game content and functionality are stored locally and do not require
            internet connectivity for core features.
          </p>
          <p className="text-gray-700">
            Any technical data we collect is stored securely with
            industry-standard protection measures. However, since this data is
            anonymous and minimal, there are no significant privacy risks.
          </p>
        </Section>

        <Section title="6. Third-Party Services" id="third-party">
          <p className="text-gray-700">
            Fiesto may interact with the following third-party services:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>
              <strong>Apple App Store / Google Play Store:</strong> For app
              distribution and payment processing
            </li>
            <li>
              <strong>RevenueCat:</strong> For anonymous subscription management
              and purchase verification using randomized user identifiers
            </li>
            <li>
              <strong>PostHog:</strong> For anonymous analytics and diagnostic
              data collection with randomized identifiers that cannot be traced
              to individuals
            </li>
            <li>
              <strong>App Store Analytics:</strong> Anonymous usage statistics
              may be shared with Apple/Google as part of standard app store
              operations
            </li>
          </ul>
          <p className="text-gray-700">
            All third-party services are configured to maintain user anonymity
            through randomized identifiers. These services have their own
            privacy policies which govern their data handling practices, but our
            integration ensures no personally identifiable information is
            transmitted.
          </p>
        </Section>

        <Section title="7. Children's Privacy" id="children">
          <p className="text-gray-700">
            Fiesto is rated 17+ and is not intended for children under 17. We do
            not knowingly collect any information from users under 17 years of
            age. If we become aware that a user under 17 has provided us with
            information, we will delete such information immediately.
          </p>
          <p className="text-gray-700 font-medium">
            Parents and guardians should monitor their children&apos;s app usage
            and ensure compliance with age restrictions.
          </p>
        </Section>

        <Section title="8. International Users" id="international">
          <p className="text-gray-700">
            If you are using Fiesto outside the United States, please be aware
            that any information we collect may be transferred to and processed
            in the United States. By using the app, you consent to such transfer
            and processing.
          </p>
          <p className="text-gray-700">
            Users in the European Union and other jurisdictions with specific
            privacy laws should be aware that our minimal data collection
            practices are designed to comply with privacy regulations.
          </p>
        </Section>

        <Section title="9. Your Rights and Choices" id="rights">
          <p className="text-gray-700">
            Since we collect minimal anonymous data, traditional data rights
            (access, deletion, portability) are not applicable. However, you
            can:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Delete the app at any time to stop any data collection</li>
            <li>Contact us with privacy questions or concerns</li>
            <li>
              Request information about what data, if any, we have collected
            </li>
          </ul>
        </Section>

        <Section title="10. California Privacy Rights" id="california">
          <p className="text-gray-700">
            Under the California Consumer Privacy Act (CCPA), California
            residents have certain rights. However, due to our minimal data
            collection practices, these rights are largely not applicable:
          </p>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>We do not sell personal information</li>
            <li>We collect minimal anonymous technical data only</li>
            <li>We do not create detailed consumer profiles</li>
          </ul>
        </Section>

        <Section title="11. Changes to This Privacy Policy" id="changes">
          <p className="text-gray-700">
            We may update this Privacy Policy from time to time. Material
            changes will be communicated through app store updates or in-app
            notifications. Your continued use of Fiesto after any changes
            constitutes acceptance of the updated Privacy Policy.
          </p>
          <p className="text-gray-700">
            The effective date of the current policy is listed at the bottom of
            this document.
          </p>
        </Section>

        <Section title="12. Contact Information" id="contact">
          <p className="text-gray-700">
            If you have any questions about this Privacy Policy or our privacy
            practices, please contact us at:
          </p>
          <p className="text-gray-700 font-medium">team@0to1hacks.com</p>
        </Section>

        <Section title="13. Disclaimer" id="disclaimer">
          <p className="text-gray-700 font-medium">
            Important: Fiesto is a party game app that may contain mature
            content. While we protect your privacy through minimal data
            collection, we are not responsible for how you choose to share
            information during gameplay or social interactions outside the app.
          </p>
          <p className="text-gray-700">
            Users are responsible for their own privacy choices when playing
            games with others.
          </p>
        </Section>

        <footer className="mt-12 pt-6 border-t text-center text-sm text-gray-600">
          <p>Effective Date: August 3, 2025</p>
          <p className="mt-2">© 2025 Z21 Ventures, LLC. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
}
