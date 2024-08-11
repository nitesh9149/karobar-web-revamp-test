"use client";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { RequestCallbackDialog } from "./request-callback-dialog";
import { SendFeedbackDialog } from "./send-feedback-dialog";

function FeedbackCard() {
  return (
    <Card className="bg-secondary">
      <CardBody className="w-full">
        <HeadingLg className="pb-3">Want to give feedback?</HeadingLg>
        <BodyMd className="text-default-secondary pb-5 font-normal">
          We would love to hear from you for any suggestions and you can also
          request a callback from us.
        </BodyMd>
        <div className="flex flex-wrap gap-3 w-full">
          <SendFeedbackDialog>
            <Button size="2" className="w-full sm:w-auto">
              <span>Give Feedback</span>
            </Button>
          </SendFeedbackDialog>

          <RequestCallbackDialog>
            <Button size="2" intent="outline" className="w-full sm:w-auto">
              <span>Request Callback</span>
            </Button>
          </RequestCallbackDialog>
        </div>
      </CardBody>
    </Card>
  );
}

export { FeedbackCard };
