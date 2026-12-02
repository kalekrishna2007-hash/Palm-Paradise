import type { Metadata } from "next";
import { getStoreSettings } from "@/lib/db";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getStoreSettings();
  return {
    title: "Privacy Policy & Terms",
    description: `Privacy policy and terms of service for ${settings.name}.`,
  };
}

export default async function LegalPage() {
  const settings = await getStoreSettings();
  return (
    <main className="pt-[76px]">
      <section className="container-x max-w-3xl py-16 sm:py-24">
        <p className="eyebrow mb-4">Legal</p>
        <h1 className="display">Privacy Policy &amp; Terms</h1>

        <div id="privacy" className="mt-12">
          <h2 className="font-serif text-2xl font-semibold text-palm-deep">Privacy Policy</h2>
          <div className="mt-4 space-y-4 text-[14.5px] leading-relaxed text-mist">
            <p>
              This privacy policy explains how {settings.name} collects and uses personal information
              when you use this website or contact us.
            </p>
            <p>
              <strong className="text-ink">Booking enquiries.</strong> When you submit a banquet
              enquiry we collect the details you provide (name, phone, email, event date, guest
              count and message) so our team can respond to your request. This information is
              stored securely and is never sold or shared with third parties for marketing.
            </p>
            <p>
              <strong className="text-ink">Data retention.</strong> Enquiry records are kept for as
              long as needed to administer your booking and comply with legal obligations.
            </p>
            <p>
              <strong className="text-ink">Contact.</strong> For questions about your data, contact{" "}
              <a href={`mailto:${settings.email}`} className="text-gold underline underline-offset-2">
                {settings.email}
              </a>
              .
            </p>
          </div>
        </div>

        <div id="terms" className="mt-14 border-t border-sand pt-10">
          <h2 className="font-serif text-2xl font-semibold text-palm-deep">Terms of Service</h2>
          <div className="mt-4 space-y-4 text-[14.5px] leading-relaxed text-mist">
            <p>
              These terms govern your use of this website and the enquiry services it offers.
            </p>
            <p>
              <strong className="text-ink">Enquiries are not bookings.</strong> Submitting the
              booking form creates a request only. Your date is confirmed when our team confirms
              it in writing; until then it may be unavailable if another guest&apos;s request is
              confirmed first.
            </p>
            <p>
              <strong className="text-ink">Accuracy.</strong> Facility and capacity details shown
              on this website are provided by the hotel and may change. Please confirm final
              arrangements with our team.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}