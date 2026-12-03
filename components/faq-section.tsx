"use client";

import { useLanguage } from "@/components/language-provider";

const questions = [
  ["about.faq1Question", "about.faq1Answer"],
  ["about.faq2Question", "about.faq2Answer"],
  ["about.faq3Question", "about.faq3Answer"],
  ["about.faq4Question", "about.faq4Answer"],
] as const;

export default function FaqSection() {
  const { t } = useLanguage();

  return (
    <section className="about-section about-faq" aria-labelledby="faq-heading">
      <span className="section-kicker">{t("about.helpKicker")}</span>
      <h2 id="faq-heading">{t("about.helpTitle")}</h2>
      <div className="about-faq-list">
        {questions.map(([questionKey, answerKey]) => (
          <details key={questionKey}>
            <summary>
              {t(questionKey)}
              <span aria-hidden="true">＋</span>
            </summary>
            <p>{t(answerKey)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
