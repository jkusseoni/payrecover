"use client";

import { Link } from "@/i18n/navigation";
import { litepdfPlans } from "@/lib/litepdf-plans";

function handleRazorpay(link) {
  if (!link || link.includes("REPLACE_")) {
    window.alert(
      "Razorpay placeholder: set your real payment link in lib/litepdf-plans.js"
    );
    return;
  }
  window.location.href = link;
}

export default function PricingCards() {
  return (
    <div className="litepdf-pricing-grid">
      {litepdfPlans.map((plan) => (
        <article
          key={plan.id}
          className={`litepdf-price-card ${plan.featured ? "is-featured" : ""}`}
        >
          {plan.featured ? (
            <p className="litepdf-price-badge">Most popular</p>
          ) : null}
          <h2>{plan.name}</h2>
          <p className="litepdf-price-blurb">{plan.blurb}</p>
          <p className="litepdf-price-amount">
            <span>{plan.priceInr}</span>
            <small>{plan.pricePeriod}</small>
          </p>
          {plan.yearlyNote ? (
            <p className="litepdf-price-yearly">{plan.yearlyNote}</p>
          ) : null}
          <ul>
            {plan.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          {plan.href ? (
            <Link href={plan.href} className="litepdf-btn litepdf-btn-block">
              {plan.cta}
            </Link>
          ) : (
            <button
              type="button"
              className={`litepdf-btn litepdf-btn-block ${
                plan.featured ? "" : "litepdf-btn-ghost"
              }`}
              onClick={() => handleRazorpay(plan.razorpayLink)}
            >
              {plan.cta}
            </button>
          )}
        </article>
      ))}
    </div>
  );
}
