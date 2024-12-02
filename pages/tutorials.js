import { NeedAssistanceSection } from "@/components/need-assistance-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Head from "next/head";
import { ContactFollowGroupSection } from "@/components/contact-follow-group-section";
import { BrowseTutorialsList } from "@/features/support/components/browse-tutorials-list";

export default function Tutorials() {
  return (
    <>
      <Head>
        <title>Browse Tutorial Videos</title>
      </Head>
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
