import type { Metadata } from "next";
import BackLink from "@/components/back-link";
import FaqSection from "@/components/faq-section";
import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";

export const metadata: Metadata = {
  title: "Частые вопросы — Foundly",
  description:
    "Ответы на вопросы о публикации объявлений, фотографиях, чатах и статусах на Foundly.",
};

export default function FaqPage() {
  return (
    <main className="foundly-shell container-fluid px-0">
      <SiteHeader />
      <section className="about-page container">
        <BackLink />
        <div className="about-hero">
          <span className="section-kicker">FOUNDLY · ПОМОЩЬ</span>
          <h1>Ответы на частые вопросы</h1>
          <p>
            Подсказки о публикации объявлений, общении с авторами и работе
            сервиса.
          </p>
        </div>
        <FaqSection />
      </section>
      <SiteFooter />
    </main>
  );
}
