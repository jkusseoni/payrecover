import PricingCards from "@/components/litepdf/PricingCards";

export const metadata = {
  title: "Pricing · LitePDF",
  description:
    "Affordable PDF tools — Free, Pro ₹149/mo, Team ₹999/mo. Razorpay ready.",
};

export default function PricingPage() {
  return (
    <section className="litepdf-section litepdf-pricing">
      <div className="litepdf-section-head">
        <p className="litepdf-kicker">Simple pricing</p>
        <h1 className="litepdf-display">Adobe-level utility. Pocket-friendly price.</h1>
        <p className="litepdf-lead">
          Start free. Upgrade when you need unlimited ops, OCR, and e-sign.
          Payments via Razorpay (UPI / cards).
        </p>
      </div>
      <PricingCards />
      <p className="litepdf-pricing-note">
        Razorpay links are placeholders — replace them in{" "}
        <code>lib/litepdf-plans.js</code> before going live.
      </p>
    </section>
  );
}
