import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SupportMessageDialog } from "@/components/help-and-supports/support-message-dialog.js";
import { Badge } from "@/components/ui/badge";
import { Button } from "../ui/button";
import { WhatsappIcon } from "../icons";
import { Fragment, useCallback, useState } from "react";
import Image from "next/image";
import { useKeyPress } from "@/hooks/use-key-press";

function SupportMessageCard({
  id,
  title,
  status,
  statusValue,
  desc,
  date,
  time,
  images,
}) {
  const [isSupportMessageModalOpen, setSupportMessageModalOpen] =
    useState(false);
  const [isImageModalOpen, setImageModalOpen] = useState(false);
  let [index, setIndex] = useState(0);

  const openImageDialog = () => {
    setSupportMessageModalOpen(false);
    setImageModalOpen(true);
  };

  const closeImageDialog = () => {
    setImageModalOpen(false);
    setSupportMessageModalOpen(true);
  };
  const handleKeyPress = useCallback(
    (event) => {
      if (isImageModalOpen) {
        if (event.key == "ArrowLeft") {
          setIndex((prevIndex) => prevIndex - 1);
        }
        if (event.key == "ArrowRight") {
          setIndex((prevIndex) => prevIndex + 1);
        }
      }
    },
    [isImageModalOpen]
  );
  if (images.length && index === images.length) {
    setIndex(0);
  } else if (images.length && index < 0) {
    setIndex(images.length - 1);
  }
  useKeyPress("keydown", handleKeyPress);
  return (
    <Fragment>
      <Dialog
        open={isSupportMessageModalOpen}
        onOpenChange={setSupportMessageModalOpen}
      >
        <DialogTrigger asChild>
          <SupportMessageDialog
            id={id}
            title={title}
            status={status}
            statusValue={statusValue}
            desc={desc}
            date={date}
            time={time}
            images={images}
          />
        </DialogTrigger>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>
              {title} - #{id}
            </DialogTitle>
            <DialogDescription className="text-default text-18">
              {desc}
            </DialogDescription>
          </DialogHeader>
          {images.length > 0 && (
            <div className="flex pb-3 gap-x-2 pt-4">
              {images.map((image, index) => (
                <Image
                  key={image}
                  onClick={() => {
                    setIndex(index);
                    openImageDialog();
                  }}
                  alt="support message images"
                  className="rounded-2 w-12 h-12 cursor-pointer object-contain"
                  src={image}
                  width={48}
                  height={48}
                />
              ))}
            </div>
          )}
          <ul className="mt-6 border border-soft rounded-4">
            <li className="flex p-4 border-b border-b-soft">
              <div className="w-[120px]">Status: </div>
              <div>
                <Badge
                  intent={status === "pending" ? "orangeSoft" : "primarySoft"}
                >
                  <span className="text-12 material-symbols-outlined filled-icon">
                    {status === "pending" ? "update" : "check_circle"}
                  </span>{" "}
                  {statusValue}
                </Badge>
              </div>
            </li>
            <li className="flex p-4 border-b border-b-soft">
              <div className="w-[120px]">Issued Date:</div>
              <div>
                {date} {time}
              </div>
            </li>
            <li className="flex p-4 border-b border-b-soft">
              <div className="w-[120px]">Solved Date:</div>
              <div>--</div>
            </li>
            <li className="flex p-4">
              <div className="w-[120px]">Remarks:</div>
              <div>--</div>
            </li>
          </ul>
          <DialogFooter>
            <Button intent="outline">
              <WhatsappIcon /> Chat with Us
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isImageModalOpen} onOpenChange={closeImageDialog}>
        <DialogContent className="image-preview-dialog border-none bg-secondary w-[96dvw] sm:w-fit shadow-0 px-0">
          <Image
            alt="support message images"
            className="w-full sm:w-[500px] h-[500px] bg-secondary object-contain"
            src={images[index]}
            width={500}
            height={500}
          />
        </DialogContent>
      </Dialog>
    </Fragment>
  );
}
export { SupportMessageCard };
