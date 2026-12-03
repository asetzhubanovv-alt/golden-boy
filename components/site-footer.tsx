"use client";

import Link from "next/link";
import { useLanguage } from "@/components/language-provider";

export default function SiteFooter() {
  const { t } = useLanguage();

  return (
    <footer className="site-footer container">
      <Link className="footer-brand" href="/">
        foundly<span>.</span>
      </Link>
      <nav aria-label={t("footer.links")} className="flex items-center gap-4">
        <Link className="text-[#697765] no-underline hover:underline" href="/about">
          {t("nav.about")}
        </Link>
        <Link className="text-[#697765] no-underline hover:underline" href="/faq">
          {t("nav.faq")}
        </Link>
      </nav>
    </footer>
  );
}
