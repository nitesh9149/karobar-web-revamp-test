import { NeedAssistanceSection } from "@/components/need-assistance-section";
import { ContactInformationSection } from "@/components/contact-information-section";
import { FollowUsSection } from "@/components/follow-us-section";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { BrowseTutorialsList } from "@/components/tutorials/browse-tutorials-list";
import Head from "next/head";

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
            <ContactInformationSection />
            <FollowUsSection />
          </div>
        </div>
      </section>
    </>
  );
}
DashboardLayoutWrapper(Tutorials);
