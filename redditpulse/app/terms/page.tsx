import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

export const metadata = {
  title: "Terms of Service | RedditPulse",
  description: "RedditPulse Terms of Service - Rules and conditions for using our platform.",
};

export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-[#060411] text-white">
      <Navbar />

      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Terms of Service
        </h1>
        <p className="text-gray-400 mb-10">Last updated: June 2025</p>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 sm:p-10 space-y-10">
          {/* Agreement */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">1. Agreement to Terms</h2>
            <p className="text-gray-300 leading-relaxed">
              By accessing or using RedditPulse (&quot;the Service&quot;), you agree to be bound by these
              Terms of Service. If you do not agree to these terms, you may not use the Service.
              We reserve the right to update these terms at any time, and continued use of the
              Service constitutes acceptance of any changes.
            </p>
          </section>

          {/* Service Description */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">2. Service Description</h2>
            <p className="text-gray-300 leading-relaxed">
              RedditPulse is a Reddit analytics platform that provides insights and analytics based
              on publicly available Reddit and RedGIFs data. Our service helps users analyze public
              profiles, content performance, engagement metrics, and posting patterns using data
              accessible through public APIs and interfaces.
            </p>
          </section>

          {/* Not Affiliated */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">3. Relationship with Reddit</h2>
            <p className="text-gray-300 leading-relaxed">
              RedditPulse is <strong className="text-white">not affiliated with, endorsed by, or
              sponsored by Reddit, Inc.</strong> or any of its subsidiaries. &quot;Reddit&quot; is a
              registered trademark of Reddit, Inc. We are an independent third-party service that
              analyzes publicly available data. Our use of the name &quot;Reddit&quot; is solely for
              descriptive purposes to identify the platform whose public data we analyze.
            </p>
          </section>

          {/* Acceptable Use */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">4. Acceptable Use</h2>
            <div className="space-y-3 text-gray-300 leading-relaxed">
              <p>You agree <strong className="text-white">not</strong> to:</p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Scrape, crawl, or automatically extract data from our platform</li>
                <li>Resell, redistribute, or sublicense any data or analytics obtained from RedditPulse</li>
                <li>Use the Service to harass, stalk, or target any individual</li>
                <li>Attempt to reverse-engineer, decompile, or disassemble the Service</li>
                <li>Use automated tools (bots, scripts) to interact with the Service without authorization</li>
                <li>Share your account credentials with third parties</li>
                <li>Use the Service for any illegal purpose</li>
                <li>Circumvent any rate limiting, access controls, or security measures</li>
              </ul>
              <p>
                Violation of these terms may result in immediate account termination without refund.
              </p>
            </div>
          </section>

          {/* Account */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">5. Account Responsibility</h2>
            <p className="text-gray-300 leading-relaxed">
              You are responsible for maintaining the security of your account and for all activities
              that occur under your account. You must notify us immediately of any unauthorized use.
              We reserve the right to suspend or terminate accounts that violate these terms or that
              we reasonably believe are being misused.
            </p>
          </section>

          {/* Payments */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">6. Payment Terms</h2>
            <div className="space-y-3 text-gray-300 leading-relaxed">
              <p>
                RedditPulse accepts <strong className="text-white">cryptocurrency payments only</strong>,
                processed through our third-party payment provider, NOWPayments.
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>
                  <strong className="text-white">Non-refundable:</strong> All payments are final and
                  non-refundable due to the nature of cryptocurrency transactions
                </li>
                <li>
                  <strong className="text-white">Cancel anytime:</strong> You may cancel your subscription
                  at any time. Your access will continue until the end of the current billing period
                </li>
                <li>
                  <strong className="text-white">Price changes:</strong> We reserve the right to modify
                  pricing. Existing subscribers will be notified before any price change takes effect
                  on their next billing cycle
                </li>
                <li>
                  <strong className="text-white">Failed payments:</strong> If a payment fails or is not
                  completed, access to paid features will be suspended until payment is resolved
                </li>
              </ul>
            </div>
          </section>

          {/* Reddit Account Disclaimer */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">7. Reddit Account Disclaimer</h2>
            <div className="space-y-3 text-gray-300 leading-relaxed">
              <p>
                RedditPulse is <strong className="text-white">not responsible for any actions taken
                against your Reddit account</strong> by Reddit, Inc. or its moderators. This includes
                but is not limited to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Account suspensions or bans</li>
                <li>Content removal</li>
                <li>Subreddit restrictions</li>
                <li>Shadowbans or reduced visibility</li>
                <li>Any other enforcement actions by Reddit</li>
              </ul>
              <p>
                You use our analytics insights at your own discretion. We provide data and analysis —
                how you act on that information is your responsibility.
              </p>
            </div>
          </section>

          {/* Intellectual Property */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">8. Intellectual Property</h2>
            <p className="text-gray-300 leading-relaxed">
              All content, features, and functionality of the Service — including but not limited to
              design, code, analytics algorithms, and branding — are owned by RedditPulse and
              protected by applicable intellectual property laws. You may not copy, modify, or
              distribute any part of the Service without explicit written permission.
            </p>
          </section>

          {/* Disclaimer */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">9. Disclaimer of Warranties</h2>
            <div className="space-y-3 text-gray-300 leading-relaxed">
              <p>
                The Service is provided <strong className="text-white">&quot;as is&quot;</strong> and{" "}
                <strong className="text-white">&quot;as available&quot;</strong> without warranties of
                any kind, either express or implied, including but not limited to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-2">
                <li>Merchantability or fitness for a particular purpose</li>
                <li>Accuracy, completeness, or reliability of analytics data</li>
                <li>Uninterrupted or error-free operation</li>
                <li>Compatibility with third-party services or APIs</li>
              </ul>
              <p>
                Public API data may be delayed, incomplete, or subject to change by the source
                platform at any time. We do not guarantee the accuracy of any analytics or insights
                provided.
              </p>
            </div>
          </section>

          {/* Limitation of Liability */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">10. Limitation of Liability</h2>
            <p className="text-gray-300 leading-relaxed">
              To the maximum extent permitted by law, RedditPulse and its operators shall not be
              liable for any indirect, incidental, special, consequential, or punitive damages,
              including loss of profits, data, or business opportunities, arising from your use of
              or inability to use the Service, even if we have been advised of the possibility of
              such damages.
            </p>
          </section>

          {/* Termination */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">11. Termination</h2>
            <p className="text-gray-300 leading-relaxed">
              We reserve the right to terminate or suspend your account at any time, with or without
              cause, with or without notice. Upon termination, your right to use the Service ceases
              immediately. Sections regarding intellectual property, disclaimers, limitation of
              liability, and dispute resolution survive termination.
            </p>
          </section>

          {/* Governing Law */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">12. Dispute Resolution</h2>
            <p className="text-gray-300 leading-relaxed">
              Any disputes arising from the use of the Service shall be resolved through good-faith
              negotiation between the parties. If a resolution cannot be reached, both parties agree
              to pursue mediation before any formal legal proceedings. You agree to attempt to resolve
              any disputes directly with us by contacting{" "}
              <a
                href="mailto:support@redditpulse.com"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                support@redditpulse.com
              </a>{" "}
              before initiating any claims.
            </p>
          </section>

          {/* Severability */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">13. Severability</h2>
            <p className="text-gray-300 leading-relaxed">
              If any provision of these Terms is found to be unenforceable or invalid, that provision
              shall be limited or eliminated to the minimum extent necessary so that these Terms shall
              otherwise remain in full force and effect.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">14. Contact</h2>
            <p className="text-gray-300 leading-relaxed">
              For questions about these Terms of Service, please contact us at:{" "}
              <a
                href="mailto:support@redditpulse.com"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                support@redditpulse.com
              </a>
            </p>
          </section>
        </div>
      </div>

      <Footer />
    </main>
  );
}
