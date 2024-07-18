import { PartiesCategories } from "@/features/parties/components/parties-categories";
import { Page } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";

const PartiesCategoriesPage = () => {
  return (
    <Page className="px-8 max-w-[620px]">
      <PartiesCategories />
    </Page>
  );
};

SettingsLayoutWrapper(PartiesCategoriesPage);
export default PartiesCategoriesPage;
