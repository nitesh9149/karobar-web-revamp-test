import { Page } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { PartiesCategories } from "@/features/parties/components/parties-categories";
import { NextSeo } from "@/lib/next-seo";

const PartiesCategoriesPage = () => {
  return (
    <Page className="px-8 max-w-[620px]">
      <NextSeo title="managePartyCategories" />
      <PartiesCategories />
    </Page>
  );
};

SettingsLayoutWrapper(PartiesCategoriesPage);
export default PartiesCategoriesPage;
