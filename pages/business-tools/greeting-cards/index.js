import { Page } from "@/components/ui/page";
import { GreetingCardLists } from "@/features/greeting-cards/components/greetings-card-lists";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";

export default function GreetingCardsPage() {
  return (
    <Page>
      <NextSeo title="Browse Greeting Cards" />
      <GreetingCardLists />
    </Page>
  );
}

DashboardLayoutWrapper(GreetingCardsPage, "use_greeting_cards");
