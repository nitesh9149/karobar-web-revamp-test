import { Page } from "@/components/ui/page";
import { GreetingCardLists } from "@/features/greeting-cards/components/greetings-card-lists";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { NextSeo } from "next-seo";
import { useTranslation } from "next-i18next";

export default function GreetingCardsPage() {
  const { t } = useTranslation();
  return (
    <Page>
      <NextSeo title={t("browseGreetingCards")} />
      <GreetingCardLists />
    </Page>
  );
}

DashboardLayoutWrapper(GreetingCardsPage);
