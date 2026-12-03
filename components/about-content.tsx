"use client";

import SiteFooter from "@/components/site-footer";
import SiteHeader from "@/components/site-header";
import BackLink from "@/components/back-link";
import FaqSection from "@/components/faq-section";

export default function AboutContent() {
  return (
    <main className="foundly-shell container-fluid px-0">
      <SiteHeader active="about" />
      <section className="about-page container">
        <BackLink />
        <div className="about-hero">
          <span className="section-kicker">FOUNDLY · СООБЩЕСТВО КАМПУСА</span>
          <h1>Пусть каждая вещь найдёт дорогу домой.</h1>
          <p>
            Foundly — университетская доска объявлений, которая помогает
            студентам сообщать о потерянных и найденных вещах.
          </p>
        </div>

        <section className="about-section">
          <span className="section-kicker">ТРИ ПРОСТЫХ ШАГА</span>
          <h2>Как это работает</h2>
          <div className="about-step-grid">
            <article><span>01</span><h3>Найдите или опубликуйте</h3><p>Поищите вещь в ленте или войдите в аккаунт и создайте объявление.</p></article>
            <article><span>02</span><h3>Уточните детали</h3><p>Сверьте описание и место. Свяжитесь с автором через указанный контакт.</p></article>
            <article><span>03</span><h3>Верните владельцу</h3><p>Передайте вещь безопасно, а затем отметьте объявление как возвращённое.</p></article>
          </div>
        </section>

        <section className="about-section about-rules">
          <span className="section-kicker">БЕЗОПАСНОСТЬ СООБЩЕСТВА</span>
          <h2>Правила публикации</h2>
          <ul>
            <li>Публикуйте только правдивую информацию о потерянной или найденной вещи.</li>
            <li>Укажите понятное место и дату, но не раскрывайте полный адрес и личные данные.</li>
            <li>Не добавляйте документы целиком, банковские карты, пароли и чужие контакты.</li>
            <li>Встречайтесь в безопасном общественном месте на территории университета.</li>
            <li>Если объявление нарушает правила, отправьте жалобу на его странице.</li>
          </ul>
        </section>

        <FaqSection />

        <section className="about-contact">
          <div>
            <span className="section-kicker">ЕСТЬ ВОПРОС?</span>
            <h2>Мы поможем разобраться.</h2>
            <p>По вопросам работы сервиса обратитесь в студенческий офис или деканат вашего университета.</p>
          </div>
        </section>
      </section>
      <SiteFooter />
    </main>
  );
}
