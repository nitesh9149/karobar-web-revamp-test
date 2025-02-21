import { useState } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { FeedbackForm } from "./feedback-form";
import { useTranslation } from "next-i18next";

function SendFeedbackDialog({ children }) {
  const { t } = useTranslation();
  const [openDialog, setOpenDialog] = useState(false);
  const [hide, setHide] = useState(false);

  function submitSuccess() {
    setOpenDialog(false);
  }
  function onImagePreview(value) {
    setHide(value);
  }

  return (
    <Dialog open={openDialog} onOpenChange={setOpenDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBasic
        title={" "}
        hidden={hide}
        onEscapeKeyDown={(event) => {
          if (hide) {
            event.preventDefault();
          }
        }}
        className="max-w-[500px] max-h-[calc(100vh-40px)] overflow-y-auto scrollbar-thin"
      >
        <div className="flex flex-col justify-center items-center text-center pb-4">
          <Image
            alt="Send us Feedback"
            width={226}
            height={226}
            src="/img/feedback.png"
          />
          <HeadingLg className="pb-1.5">{t("sendUsYourFeedback")}</HeadingLg>
          <BodyMd className="text-default-secondary">
            {t("suggestionsImproveOurApp")}
          </BodyMd>
        </div>
        <FeedbackForm
          submitSuccess={submitSuccess}
          onImagePreview={onImagePreview}
        />
      </DialogContentBasic>
    </Dialog>
  );
}

export { SendFeedbackDialog };
