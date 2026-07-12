/**
 * LitePDF pricing — connect real Razorpay payment links before launch.
 * Replace placeholder URLs with rzp.io links from your Razorpay dashboard.
 */
export const litepdfPlans = [
  {
    id: "free",
    name: "Free",
    priceInr: "₹0",
    pricePeriod: "forever",
    blurb: "Try the essentials every day.",
    features: [
      "5 operations / day",
      "Merge, split, compress",
      "10 MB per file",
      "Files processed in your browser",
    ],
    cta: "Start free",
    href: "/tools/merge",
    razorpayLink: null,
    featured: false,
  },
  {
    id: "pro",
    name: "Pro",
    priceInr: "₹149",
    pricePeriod: "/ month",
    yearlyNote: "or ₹999 / year",
    blurb: "Unlimited tools for students & freelancers.",
    features: [
      "Unlimited merge / split / compress",
      "OCR & PDF ↔ Word (coming soon)",
      "E-sign documents (coming soon)",
      "50 MB files · no ads",
      "Priority processing",
    ],
    cta: "Upgrade with Razorpay",
    href: null,
    // TODO: paste real Razorpay payment link
    razorpayLink: "https://rzp.io/rzp/REPLACE_LITEPDF_PRO",
    featured: true,
  },
  {
    id: "team",
    name: "Team",
    priceInr: "₹999",
    pricePeriod: "/ month",
    blurb: "Shared workspace for small offices.",
    features: [
      "Everything in Pro",
      "5 seats included",
      "Shared signature library",
      "Admin billing",
      "WhatsApp support",
    ],
    cta: "Get Team plan",
    href: null,
    // TODO: paste real Razorpay payment link
    razorpayLink: "https://rzp.io/rzp/REPLACE_LITEPDF_TEAM",
    featured: false,
  },
];
