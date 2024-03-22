import { Button } from "../ui/button";
import { BodyMd, HeadingLg } from "../ui/typography";
import { RequestCallbackDialog } from "./request-callback-dialog";
import { SendFeedbackDialog } from "./send-feedback-dialog";

function FeedbackSection() {
  return (
    <div className="flex items-center justify-center sm:justify-between md:justify-between lg:justify-between flex-wrap gap-4 p-6 mb-4 border border-soft rounded-5 bg-secondary">
      <div>
        <HeadingLg className="pb-3">Callback or Feedback?</HeadingLg>
        <BodyMd weight={"400"} className="text-default-secondary pb-5">
          Would you like us to give you a callback, or do you have some feedback
          for us? Let us know below!
        </BodyMd>
        <div className="flex flex-wrap gap-3">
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
      </div>
    </div>
  );
}

export { FeedbackSection };
