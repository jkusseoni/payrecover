"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import {
  FREE_DAILY_LIMIT,
  getRemainingFreeOps,
} from "@/lib/pdf/usage-limit";

/**
 * Shared chrome for individual PDF tool pages.
 */
export default function ToolShell({
  title,
  subtitle,
  children,
  footerNote,
}) {
  const [remaining, setRemaining] = useState(FREE_DAILY_LIMIT);

  useEffect(() => {
    const refresh = () => setRemaining(getRemainingFreeOps());
    refresh();
    window.addEventListener("litepdf:usage", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener("litepdf:usage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);

  return (
    <div className="litepdf-tool">
      <div className="litepdf-tool-head">
        <div>
          <p className="litepdf-kicker">Browser-side · private by default</p>
          <h1 className="litepdf-tool-title">{title}</h1>
          <p className="litepdf-tool-subtitle">{subtitle}</p>
        </div>
        <div className="litepdf-quota" aria-live="polite">
          <span className="litepdf-quota-count">{remaining}</span>
          <span className="litepdf-quota-label">
            free ops left today
            <Link href="/tools/pricing">Upgrade</Link>
          </span>
        </div>
      </div>

      <div className="litepdf-tool-body">{children}</div>

      {footerNote ? (
        <p className="litepdf-tool-foot">{footerNote}</p>
      ) : (
        <p className="litepdf-tool-foot">
          Files stay on your device for merge/split/compress. Nothing is uploaded
          to our servers in this MVP.
        </p>
      )}
    </div>
  );
}
