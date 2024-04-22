"use client";
import { Button } from "../ui/button";
import { Card, CardBody } from "../ui/card";
import { BodyMd, HeadingLg } from "../ui/typography";
import { RequestCallbackDialog } from "./request-callback-dialog";
import { SendFeedbackDialog } from "./send-feedback-dialog";

function FeedbackCard() {
  return (
    <Card className="bg-secondary">
      <CardBody className="w-full">
        <HeadingLg className="pb-3">Callback or Feedback?</HeadingLg>
        <BodyMd weight={"400"} className="text-default-secondary pb-5">
          Would you like us to give you a callback, or do you have some feedback
          for us? Let us know below!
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
