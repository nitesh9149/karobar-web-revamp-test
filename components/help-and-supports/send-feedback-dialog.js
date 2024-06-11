import Image from "next/image";
import { Dialog, DialogContent, DialogContentBase, DialogContentBasic, DialogTrigger } from "../ui/dialog";
import { BodyMd, HeadingLg } from "../ui/typography";
import { FeedbackForm } from "./feedback-form";
import { useState } from "react";

function SendFeedbackDialog({ children }) {
  const [openDialog, setOpenDialog] = useState(false);
  function submitSuccess() {
    setOpenDialog(false);
  }
  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBasic title={" "} className="max-w-[500px] max-h-[calc(100vh-40px)] overflow-y-auto scrollbar-thin">
        <div className="flex flex-col justify-center items-center text-center pb-4">
          <Image
            alt="Send us Feedback"
            width={226}
            height={226}
            src="/img/feedback.png"
          />
          <HeadingLg className="pb-1.5">Send us your feedback</HeadingLg>
          <BodyMd className="text-default-secondary">
            Your suggestions will help us improve our app even more, please
            provide us your feedback.
          </BodyMd>
        </div>
        <FeedbackForm submitSuccess={submitSuccess} />
      </DialogContentBasic>
    </Dialog>
  );
}

export { SendFeedbackDialog };
