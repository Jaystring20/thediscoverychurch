import { motion } from "framer-motion";
import { MainLayout } from "@/components/layout/MainLayout";

const PrivacyPolicy = () => {
  return (
    <MainLayout>
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative py-20 md:py-28 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10" />
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-3xl mx-auto"
            >
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                Privacy Policy
              </h1>
              <p className="text-lg text-muted-foreground">
                Last updated: December 2025
              </p>
            </motion.div>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-16 md:py-20">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="max-w-4xl mx-auto prose prose-lg dark:prose-invert"
            >
              <div className="space-y-8">
                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Introduction</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    The Discovery ("we," "our," or "us"), an expression of Global Harvest Churches Worldwide, 
                    is committed to protecting your privacy. This Privacy Policy explains how we collect, use, 
                    disclose, and safeguard your information when you visit our website and use our services.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Information We Collect</h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We may collect information about you in various ways, including:
                  </p>
                  <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                    <li><strong>Personal Data:</strong> Name, email address, phone number, and other contact information you voluntarily provide when registering, signing up for events, or joining communities.</li>
                    <li><strong>Profile Information:</strong> Information you add to your profile, including photos and biographical details.</li>
                    <li><strong>Usage Data:</strong> Information about how you interact with our platform, including pages visited and features used.</li>
                    <li><strong>Device Information:</strong> Browser type, operating system, and device identifiers.</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">How We Use Your Information</h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    We use the information we collect to:
                  </p>
                  <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                    <li>Facilitate community connections and fellowship opportunities</li>
                    <li>Send event reminders and community updates</li>
                    <li>Personalize your experience on our platform</li>
                    <li>Communicate with you about our programs, events, and services</li>
                    <li>Improve our website and services</li>
                    <li>Respond to your inquiries and prayer requests</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Information Sharing</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We do not sell, trade, or rent your personal information to third parties. We may share 
                    your information with trusted service providers who assist us in operating our platform, 
                    conducting our activities, or serving our community members, so long as those parties 
                    agree to keep this information confidential.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Community Features</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    When you participate in our Missional Communities or use social features on our platform, 
                    certain information (such as your name and profile photo) may be visible to other community 
                    members. Please be mindful of the information you share in community spaces.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Data Security</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We implement appropriate technical and organizational security measures to protect your 
                    personal information against unauthorized access, alteration, disclosure, or destruction. 
                    However, no method of transmission over the Internet is 100% secure.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Your Rights</h2>
                  <p className="text-muted-foreground leading-relaxed mb-4">
                    You have the right to:
                  </p>
                  <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                    <li>Access and receive a copy of your personal data</li>
                    <li>Rectify any inaccurate personal data</li>
                    <li>Request deletion of your personal data</li>
                    <li>Opt-out of marketing communications</li>
                    <li>Withdraw consent at any time</li>
                  </ul>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Cookies</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Our website may use cookies to enhance your experience. You can choose to disable cookies 
                    through your browser settings, though this may affect some functionality of our platform.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Children's Privacy</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    Our platform is not intended for children under 13 years of age. We do not knowingly 
                    collect personal information from children under 13. If you are a parent or guardian 
                    and believe we have collected information from your child, please contact us.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Changes to This Policy</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    We may update this Privacy Policy from time to time. We will notify you of any changes 
                    by posting the new Privacy Policy on this page and updating the "Last updated" date.
                  </p>
                </section>

                <section>
                  <h2 className="text-2xl font-semibold text-foreground mb-4">Contact Us</h2>
                  <p className="text-muted-foreground leading-relaxed">
                    If you have questions about this Privacy Policy or our data practices, please contact us at:
                  </p>
                  <div className="mt-4 p-6 rounded-xl bg-card border border-border">
                    <p className="text-foreground font-medium">The Discovery</p>
                    <p className="text-muted-foreground">378 Ikorodu Rd, Maryland</p>
                    <p className="text-muted-foreground">Lagos 105102, Nigeria</p>
                    <p className="text-muted-foreground mt-2">Email: privacy@thediscovery.ng</p>
                  </div>
                </section>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </MainLayout>
  );
};

export default PrivacyPolicy;
