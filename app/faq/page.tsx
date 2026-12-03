import type { Metadata } from "next";
import FaqPageContent from "@/components/faq-page-content";

export const metadata: Metadata = {
  title: "FAQ — Amanat",
  description:
    "Answers about listings, chats, photos and item statuses on Amanat.",
};

export default function FaqPage() {
  return <FaqPageContent />;
}
