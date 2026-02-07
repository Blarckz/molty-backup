import Navbar from "@/app/components/Navbar";
import Footer from "@/app/components/Footer";

export const metadata = {
  title: "Privacy Policy | RedditPulse",
  description: "RedditPulse Privacy Policy - How we handle your data.",
};

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-[#060411] text-white">
      <Navbar />

      <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <h1 className="text-4xl sm:text-5xl font-bold mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          Privacy Policy
        </h1>
        <p className="text-gray-400 mb-10">Last updated: June 2025</p>

        <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 sm:p-10 space-y-10">
          {/* Introduction */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">1. Introduction</h2>
            <p className="text-gray-300 leading-relaxed">
              RedditPulse (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) provides a Reddit analytics platform
              that helps users analyze public Reddit and RedGIFs data. This Privacy Policy explains what
              information we collect, how we use it, and your rights regarding your data.
            </p>
          </section>

          {/* Data We Collect */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">2. Information We Collect</h2>
            <div className="space-y-4 text-gray-300 leading-relaxed">
              <div>
                <h3 className="text-lg font-medium text-purple-300 mb-2">Account Information</h3>
                <p>
                  When you create an account, we collect your email address for authentication and
                  communication purposes. This is the only personally identifiable information we require.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium text-purple-300 mb-2">Reddit &amp; RedGIFs Public Data</h3>
                <p>
                  We access publicly available data through Reddit&apos;s public API and RedGIFs&apos; public data.
                  This includes public profile information, post history, engagement metrics, and other
                  data that is already publicly accessible. We do <strong className="text-white">not</strong> access
                  any private or restricted content.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium text-purple-300 mb-2">What We Do NOT Collect</h3>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>We do <strong className="text-white">not</strong> store Reddit passwords</li>
                  <li>We do <strong className="text-white">not</strong> require Reddit login credentials</li>
                  <li>We do <strong className="text-white">not</strong> access private messages or restricted subreddits</li>
                  <li>We do <strong className="text-white">not</strong> collect payment card or bank information</li>
                </ul>
              </div>
            </div>
          </section>

          {/* How We Use Data */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">3. How We Use Your Information</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-300 leading-relaxed ml-2">
              <li>To provide and improve our Reddit analytics services</li>
              <li>To authenticate your account and manage your subscription</li>
              <li>To send service-related communications (e.g., subscription updates)</li>
              <li>To generate analytics reports from publicly available Reddit and RedGIFs data</li>
              <li>To detect and prevent misuse of our platform</li>
            </ul>
          </section>

          {/* Payments */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">4. Payments &amp; Third-Party Processors</h2>
            <p className="text-gray-300 leading-relaxed">
              All cryptocurrency payments are processed by <strong className="text-white">NOWPayments</strong>,
              a third-party payment processor. We do not directly handle, process, or store any
              cryptocurrency wallet information or transaction details beyond what is necessary to
              confirm your subscription status. Please refer to{" "}
              <a
                href="https://nowpayments.io/policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-purple-400 hover:text-purple-300 underline"
              >
                NOWPayments&apos; Privacy Policy
              </a>{" "}
              for details on how they handle payment data.
            </p>
          </section>

          {/* Cookies */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">5. Cookies &amp; Session Management</h2>
            <p className="text-gray-300 leading-relaxed">
              We use essential cookies strictly for session management and authentication. These
              cookies are necessary for the platform to function and cannot be disabled. We do{" "}
              <strong className="text-white">not</strong> use tracking cookies, advertising cookies,
              or any third-party analytics cookies.
            </p>
          </section>

          {/* Data Retention */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">6. Data Retention &amp; Deletion</h2>
            <div className="space-y-3 text-gray-300 leading-relaxed">
              <p>
                We retain your account information for as long as your account is active. Analytics
                data generated from public sources may be cached temporarily to improve performance.
              </p>
              <p>
                You may request deletion of your account and all associated data at any time by
                contacting us. Upon receiving a deletion request, we will remove your data within
                30 days. Cached public analytics data may persist for up to 7 days after deletion
                before being purged.
              </p>
            </div>
          </section>

          {/* Data Security */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">7. Data Security</h2>
            <p className="text-gray-300 leading-relaxed">
              We implement industry-standard security measures to protect your information, including
              encryption in transit (TLS/SSL) and secure server infrastructure. However, no method of
              electronic transmission or storage is 100% secure, and we cannot guarantee absolute security.
            </p>
          </section>

          {/* Your Rights */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">8. Your Rights</h2>
            <ul className="list-disc list-inside space-y-2 text-gray-300 leading-relaxed ml-2">
              <li><strong className="text-white">Access:</strong> Request a copy of the data we hold about you</li>
              <li><strong className="text-white">Correction:</strong> Request correction of inaccurate data</li>
              <li><strong className="text-white">Deletion:</strong> Request deletion of your account and data</li>
              <li><strong className="text-white">Portability:</strong> Request your data in a machine-readable format</li>
            </ul>
          </section>

          {/* Changes */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">9. Changes to This Policy</h2>
            <p className="text-gray-300 leading-relaxed">
              We may update this Privacy Policy from time to time. We will notify registered users of
              any material changes via email. Continued use of the service after changes constitutes
              acceptance of the updated policy.
            </p>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-2xl font-semibold text-white mb-4">10. Contact Us</h2>
            <p className="text-gray-300 leading-relaxed">
              If you have any questions about this Privacy Policy or wish to exercise your data rights,
              please contact us at:{" "}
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
