import { GreetingCardLists } from "@/components/business-tools/greeting-cards/greetings-card-lists";
import { Page } from "@/components/ui/page";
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

DashboardLayoutWrapper(GreetingCardsPage);
