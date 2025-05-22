import { Page } from "@/components/ui/page";
import { GreetingCardLists } from "@/features/greeting-cards/components/greetings-card-lists";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "@/lib/next-seo";

export default function GreetingCardsPage() {
  return (
    <Page>
      <NextSeo title="browseGreetingCards" />
      <GreetingCardLists />
    </Page>
  );
}

DashboardLayoutWrapper(GreetingCardsPage);
