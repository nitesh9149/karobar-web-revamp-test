import React from "react";
import { ReportIssueCard } from "@/features/support/components/report-issue-card";
import { FeedbackCard } from "@/features/support/components/feedback-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { ContactFollowGroupSection } from "@/components/contact-follow-group-section";
import { FaqCategoriesListSection } from "@/features/support/components/faq-categories-list-section";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

export default function HelpAndSupportsPage() {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title="helpAndSupport" />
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
