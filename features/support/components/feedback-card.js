import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { RequestCallbackDialog } from "./request-callback-dialog";
import { SendFeedbackDialog } from "./send-feedback-dialog";
import { useTranslation } from "@/lib/next-i18next";

function FeedbackCard() {
  const { t } = useTranslation();
  return (
    <Card className="bg-secondary">
      <CardBody className="w-full">
        <HeadingLg className="pb-3">{t("wantToGiveFeedback")}?</HeadingLg>
        <BodyMd className="text-default-secondary pb-5 font-normal">
          {t("loveToHeaderAnySuggestions")}
        </BodyMd>
        <div className="flex flex-wrap gap-3 w-full">
          <SendFeedbackDialog>
            <Button size="2" className="w-full sm:w-auto">
              <span>{t("giveFeedback")}</span>
            </Button>
          </SendFeedbackDialog>

          <RequestCallbackDialog>
            <Button size="2" intent="outline" className="w-full sm:w-auto">
              <span>{t("requestCallback")}</span>
            </Button>
          </RequestCallbackDialog>
        </div>
      </CardBody>
    </Card>
  );
}

export { FeedbackCard };
