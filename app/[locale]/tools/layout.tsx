import type { ReactNode } from "react";
import { Fraunces, Outfit } from "next/font/google";
import LitepdfHeader from "@/components/litepdf/LitepdfHeader";
import { Link } from "@/i18n/navigation";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-litepdf-display",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-litepdf-sans",
  display: "swap",
});

export const metadata = {
  title: {
    default: "LitePDF — Affordable PDF tools",
    template: "%s · LitePDF",
  },
  description:
    "Merge, split, and compress PDFs in your browser. Pro from ₹149/month.",
};

export default function ToolsLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`litepdf ${fraunces.variable} ${outfit.variable}`}>
      <LitepdfHeader />
      <div className="litepdf-main">{children}</div>
      <footer className="litepdf-footer">
        <p>
          <strong>LitePDF</strong> — utility without the Adobe bill.
        </p>
        <div className="litepdf-footer-links">
          <Link href="/tools/pricing">Pricing</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/">PayRecover</Link>
        </div>
      </footer>
    </div>
  );
}
