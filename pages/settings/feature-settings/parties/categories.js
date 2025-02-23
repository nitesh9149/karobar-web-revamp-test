import { Page } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { PartiesCategories } from "@/features/parties/components/parties-categories";
import { NextSeo } from "next-seo";
import { useTranslation } from "next-i18next";

const PartiesCategoriesPage = () => {
  const { t } = useTranslation();
  return (
    <Page className="px-8 max-w-[620px]">
      <NextSeo title={t("managePartyCategories")} />
      <PartiesCategories />
    </Page>
  );
};

SettingsLayoutWrapper(PartiesCategoriesPage);
export default PartiesCategoriesPage;
