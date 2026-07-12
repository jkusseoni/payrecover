"use client";

import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";

const tools = [
  {
    href: "/tools/merge",
    titleKey: "mergeTitle",
    descKey: "mergeDesc",
    accent: "merge",
  },
  {
    href: "/tools/split",
    titleKey: "splitTitle",
    descKey: "splitDesc",
    accent: "split",
  },
  {
    href: "/tools/compress",
    titleKey: "compressTitle",
    descKey: "compressDesc",
    accent: "compress",
  },
];

export default function LitepdfLandingPage() {
  const t = useTranslations("LitePDF");

  return (
    <div className="litepdf-landing">
      <section className="litepdf-hero">
        <div className="litepdf-hero-copy">
          <p className="litepdf-brand-hero">LitePDF</p>
          <h1 className="litepdf-display">{t("headline")}</h1>
          <p className="litepdf-lead">{t("subhead")}</p>
          <div className="litepdf-hero-cta">
            <Link href="/tools/merge" className="litepdf-btn litepdf-btn-lg">
              {t("ctaPrimary")}
            </Link>
            <Link
              href="/tools/pricing"
              className="litepdf-btn litepdf-btn-lg litepdf-btn-ghost"
            >
              {t("ctaSecondary")}
            </Link>
          </div>
        </div>

        <div className="litepdf-hero-visual" aria-hidden="true">
          <div className="litepdf-doc litepdf-doc-back" />
          <div className="litepdf-doc litepdf-doc-mid" />
          <div className="litepdf-doc litepdf-doc-front">
            <span />
            <span />
            <span />
            <span className="litepdf-doc-stamp">PDF</span>
          </div>
        </div>
      </section>

      <section className="litepdf-section" id="tools">
        <div className="litepdf-section-head">
          <h2 className="litepdf-section-title">{t("toolsHeading")}</h2>
          <p className="litepdf-lead">{t("toolsSub")}</p>
        </div>
        <ul className="litepdf-tool-grid">
          {tools.map((tool) => (
            <li key={tool.href}>
              <Link
                href={tool.href}
                className={`litepdf-tool-card litepdf-tool-card--${tool.accent}`}
              >
                <h3>{t(tool.titleKey)}</h3>
                <p>{t(tool.descKey)}</p>
                <span>{t("openTool")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="litepdf-section litepdf-promise">
        <div className="litepdf-section-head">
          <h2 className="litepdf-section-title">{t("whyHeading")}</h2>
          <p className="litepdf-lead">{t("whySub")}</p>
        </div>
        <ul className="litepdf-promise-list">
          <li>
            <strong>{t("why1Title")}</strong>
            <span>{t("why1Body")}</span>
          </li>
          <li>
            <strong>{t("why2Title")}</strong>
            <span>{t("why2Body")}</span>
          </li>
          <li>
            <strong>{t("why3Title")}</strong>
            <span>{t("why3Body")}</span>
          </li>
        </ul>
      </section>
    </div>
  );
}
