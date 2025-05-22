import { NeedAssistanceSection } from "@/components/need-assistance-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { ContactFollowGroupSection } from "@/components/contact-follow-group-section";
import { BrowseTutorialsList } from "@/features/support/components/browse-tutorials-list";
import { NextSeo } from "@/lib/next-seo";

export default function Tutorials() {
  return (
    <>
      <NextSeo title="browseTutorialVideos" />
      <section className="px-6 pb-12">
        <div className="max-w-[900px] mx-auto">
          <BrowseTutorialsList />
          <NeedAssistanceSection />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ContactFollowGroupSection />
          </div>
        </div>
      </section>
    </>
  );
}
DashboardLayoutWrapper(Tutorials);
