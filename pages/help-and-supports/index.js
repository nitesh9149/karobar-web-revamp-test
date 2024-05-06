import React from "react";
import { ReportIssueCard } from "@/components/help-and-supports/report-issue-card";
import { FeedbackCard } from "@/components/help-and-supports/feedback-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { ContactFollowGroupSection } from "@/components/contact-follow-group-section";
import { FaqCategoriesListSection } from "@/components/help-and-supports/faq-categories-list-section";
import { NextSeo } from "next-seo";

export default function HelpAndSupportsPage() {
  return (
    <>
      <NextSeo title="Help and Supports" />
      <section className="py-8 px-6">
        <div className="max-w-[900px] mx-auto">
          <FaqCategoriesListSection />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <ReportIssueCard />
            <FeedbackCard />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ContactFollowGroupSection />
          </div>
        </div>
      </section>
    </>
  );
}

DashboardLayoutWrapper(HelpAndSupportsPage);
