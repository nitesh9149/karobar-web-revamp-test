import { BodyMd, HeadingXl } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Button } from "@/components/ui/button";
import { NextSeo } from "next-seo";
import { SendFeedbackDialog } from "@/features/support/components/send-feedback-dialog";
import { ChangeLogList } from "@/features/support/components/change-log-list";
import { useTranslation } from "next-i18next";

export default function ChangeLog() {
  const { t } = useTranslation();
  return (
    <>
      <NextSeo title={t("whatsNew")} />
      <section className="px-6 pt-8">
        <div className="max-w-[690px] mx-auto">
          <header>
            <HeadingXl className="pb-3">{t("checkoutWhatsNew")}</HeadingXl>
            <BodyMd className="text-default-secondary">
              {`${t("wantToSuggestNewFeature")}?`}{" "}
              <SendFeedbackDialog>
                <Button className="p-0 font-normal" intent="link">
                  {t("submitRequest")}
                </Button>
              </SendFeedbackDialog>
            </BodyMd>
          </header>
          <div className="pt-10">
            <ChangeLogList />
          </div>
        </div>
      </section>
    </>
  );
}

DashboardLayoutWrapper(ChangeLog);
