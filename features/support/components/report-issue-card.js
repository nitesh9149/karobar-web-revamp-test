import { Button, ButtonLink } from "@/components/ui/button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { Card, CardBody } from "@/components/ui/card";
import { ChevronRight } from "@/components/icons";
import { ContactSupportDialog } from "@/components/contact-support-dialog";
import { useTranslation } from "@/lib/next-i18next";

function ReportIssueCard() {
  const { t } = useTranslation();
  return (
    <Card className="bg-secondary">
      <CardBody className="w-full">
        <HeadingLg className="pb-3">{`${t("wantToContactUs")}?`}</HeadingLg>
        <BodyMd className="text-default-secondary pb-5 font-normal">
          {t("createSupportTicketForIssues")}
        </BodyMd>
        <div className="flex flex-wrap gap-3 w-full">
          <ContactSupportDialog>
            <Button size="2" className="w-full sm:w-auto">
              <span>{t("contactSupport")}</span>
            </Button>
          </ContactSupportDialog>
          <ButtonLink
            className="w-full sm:w-auto"
            size="2"
            intent="outline"
            iconEndClassName="transition ease-in-out duration-500 group-hover:translate-x-1 group-hover:duration-500"
            href="/help-and-supports/support-messages"
            iconEnd={ChevronRight}
          >
            <span>{t("viewAllSupportMessages")}</span>
          </ButtonLink>
        </div>
      </CardBody>
    </Card>
  );
}

export { ReportIssueCard };
