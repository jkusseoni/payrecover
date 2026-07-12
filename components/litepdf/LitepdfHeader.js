"use client";

import { Link, usePathname } from "@/i18n/navigation";
import { useLocale } from "next-intl";
import { routing } from "@/i18n/routing";

const nav = [
  { href: "/tools", label: "Home" },
  { href: "/tools/merge", label: "Merge" },
  { href: "/tools/split", label: "Split" },
  { href: "/tools/compress", label: "Compress" },
  { href: "/tools/pricing", label: "Pricing" },
];

export default function LitepdfHeader() {
  const pathname = usePathname();
  const locale = useLocale();

  return (
    <header className="litepdf-header">
      <div className="litepdf-header-inner">
        <Link href="/tools" className="litepdf-brand">
          <span className="litepdf-brand-mark" aria-hidden="true">
            L
          </span>
          <span className="litepdf-brand-text">
            Lite<span>PDF</span>
          </span>
        </Link>

        <nav className="litepdf-nav" aria-label="LitePDF">
          {nav.map((item) => {
            const active =
              item.href === "/tools"
                ? pathname === "/tools"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`litepdf-nav-link ${active ? "is-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="litepdf-header-actions">
          <div className="litepdf-locale" role="group" aria-label="Language">
            {routing.locales.map((loc) => (
              <Link
                key={loc}
                href={pathname || "/tools"}
                locale={loc}
                className={`litepdf-locale-btn ${locale === loc ? "is-active" : ""}`}
              >
                {loc}
              </Link>
            ))}
          </div>
          <Link href="/tools/pricing" className="litepdf-btn litepdf-btn-sm">
            Go Pro · ₹149
          </Link>
        </div>
      </div>
    </header>
  );
}
