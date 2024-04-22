import {
  Dialog,
  DialogContentBasic,
  DialogCross,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SupportMessageDialog } from "@/components/help-and-supports/support-message-dialog.js";
import { Badge } from "@/components/ui/badge";
import { Button } from "../ui/button";
import { WhatsappIcon } from "../icons";
import { Fragment, useCallback, useState } from "react";
import Image from "next/image";
import { useKeyPress } from "@/hooks/use-key-press";
import { getFormattedDate } from "@/utils";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import Link from "next/link";
import { IconButton } from "../ui/icon-button";

function SupportMessageCard({
  id,
  title,
  status,
  statusValue,
  desc,
  date,
  solvedDate,
  remarks,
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
            images={images}
          />
        </DialogTrigger>
        <DialogContentBasic
          title={`${title} - #${id}`}
          description={desc}
          className="max-w-[500px]"
        >
          {images.length > 0 && (
            <div className="flex pb-3 gap-x-2 pt-4">
              {images.map((image, index) => (
                <Image
                  key={image?.image}
                  onClick={() => {
                    setIndex(index);
                    openImageDialog();
                  }}
                  alt="support message images"
                  className="rounded-2 w-12 h-12 cursor-pointer object-contain"
                  src={image?.image}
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
                  <span className="!text-12 material-symbols-outlined filled-icon">
                    {status === "pending" ? "update" : "check_circle"}
                  </span>{" "}
                  {statusValue}
                </Badge>
              </div>
            </li>
            <li className="flex p-4 border-b border-b-soft">
              <div className="w-[120px]">Issued Date:</div>
              <div>
                {getFormattedDate(date)}{" "}
                {new Date(date).toLocaleString("en-US", {
                  hour: "numeric",
                  minute: "numeric",
                  hour12: true,
                })}
              </div>
            </li>
            <li className="flex p-4 border-b border-b-soft">
              <div className="w-[120px]">Solved Date:</div>
              <div>
                {status == "solved"
                  ? getFormattedDate(solvedDate)
                  : TABLE_FALLBACK_TEXT}
              </div>
            </li>
            <li className="flex p-4">
              <div className="w-[120px]">Remarks:</div>
              <div>{remarks ? remarks : TABLE_FALLBACK_TEXT}</div>
            </li>
          </ul>
          <DialogFooter>
            <Link href="https://wa.me/9761812176">
              <Button iconStart={WhatsappIcon} intent="outline">
                Chat with Us
              </Button>
            </Link>
          </DialogFooter>
        </DialogContentBasic>
      </Dialog>
      <Dialog open={isImageModalOpen} onOpenChange={closeImageDialog}>
        <DialogContentBasic className="image-preview-dialog border-none bg-secondary w-[96dvw] sm:w-fit shadow-0 px-0">
          <div className="flex gap-x-3 items-center justify-end w-full absolute -top-8">
            <DialogCross className="text-icon-primary-on-bg-fill" />
          </div>
          <Image
            alt="support message images"
            className="w-full sm:w-[500px] h-[500px] bg-secondary object-contain"
            src={images[index]?.image}
            width={500}
            height={500}
          />
        </DialogContentBasic>
      </Dialog>
    </Fragment>
  );
}
export { SupportMessageCard };
