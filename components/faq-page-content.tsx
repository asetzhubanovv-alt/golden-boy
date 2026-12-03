"use client";

import BackLink from "@/components/back-link";
import FaqSection from "@/components/faq-section";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import { useLanguage } from "@/components/language-provider";

export default function FaqPageContent() {
  const { t } = useLanguage();

  return (
    <main className="foundly-shell container-fluid px-0">
      <SiteHeader />
      <section className="about-page container">
        <BackLink />
        <div className="about-hero">
          <span className="section-kicker">{t("faq.pageKicker")}</span>
          <h1>{t("faq.pageTitle")}</h1>
          <p>{t("faq.pageDescription")}</p>
        </div>
        <FaqSection />
      </section>
      <SiteFooter />
    </main>
  );
}
