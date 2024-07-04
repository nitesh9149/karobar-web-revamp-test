import {
  Dialog,
  DialogClose,
  DialogContentBasic,
  DialogContentBorderedScrollableArea,
  DialogCross,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  SupportMessageCard,
  getStatusTitle,
} from "@/components/help-and-supports/support-message-card.js.js";
import { Badge } from "@/components/ui/badge";
import { Button } from "../ui/button";
import { WhatsappIcon } from "../icons";
import { Fragment, useCallback, useState } from "react";
import Image from "next/image";
import { useKeyPress } from "@/hooks/use-key-press";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import Link from "next/link";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import VisuallyHidden from "../ui/visually-hidden";

function SupportMessageDialog({
  id,
  number,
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
  const dateFormatter = useDateFormatter();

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
          <SupportMessageCard
            id={id}
            number={number}
            title={title}
            status={status}
            statusValue={statusValue}
            desc={desc}
            date={date}
            images={images}
          />
        </DialogTrigger>
        <DialogContentBasic
          title={`${title} - #${number}`}
          description={desc}
          className="max-w-[500px] items-start"
        >
          <DialogContentBorderedScrollableArea className="pt-0 mt-0">
            {images.length > 0 && (
              <div className="flex pb-0 gap-x-2 pt-2">
                {images.map((image, index) => (
                  <Image
                    key={image}
                    onClick={() => {
                      setIndex(index);
                      openImageDialog();
                    }}
                    alt="support message images"
                    className="rounded-2 w-13 h-13 cursor-pointer object-contain"
                    src={image}
                    width={52}
                    height={52}
                  />
                ))}
              </div>
            )}
            <ul className="mt-6 border border-soft rounded-4">
              <li className="flex p-4 border-b border-b-soft">
                <div className="w-[120px] font-medium">Status: </div>
                <div>
                  <Badge
                    intent={status === "pending" ? "orangeSoft" : "primarySoft"}
                  >
                    <span className="!text-12 material-symbols-outlined filled-icon">
                      {status === "pending" ? "update" : "check_circle"}
                    </span>{" "}
                    {getStatusTitle(status)}
                  </Badge>
                </div>
              </li>
              <li className="flex p-4 border-b border-b-soft">
                <div className="w-[120px] font-medium">Issued Date:</div>
                <div>{dateFormatter(new Date(date), { time: true })}</div>
              </li>
              <li className="flex p-4 border-b border-b-soft">
                <div className="w-[120px] font-medium">Closed Date:</div>
                <div>
                  {status == "solved"
                    ? dateFormatter(new Date(solvedDate), { time: true })
                    : TABLE_FALLBACK_TEXT}
                </div>
              </li>
              <li className="flex p-4">
                <div className="w-[120px] font-medium">Remarks:</div>
                <div>{remarks ? remarks : TABLE_FALLBACK_TEXT}</div>
              </li>
            </ul>
          </DialogContentBorderedScrollableArea>

          <DialogFooter>
            {/* <Link href="https://wa.me/9761812176" target="_blank">
              <Button iconStart={WhatsappIcon} intent="outline">
                Chat with Us
              </Button>
            </Link> */}
          </DialogFooter>
        </DialogContentBasic>
      </Dialog>
      <Dialog open={isImageModalOpen} onOpenChange={closeImageDialog}>
        <DialogContentBasic
          hideCross={true}
          className="image-preview-dialog border-none bg-secondary w-[96dvw] sm:w-fit shadow-0 px-0"
        >
          <DialogClose>
            <div className="flex gap-x-3 items-center justify-end absolute -top-10 right-0 bg-overlay-overlay w-fit p-1.5 rounded-4">
              <svg
                aria-hidden
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
                className="text-icon-primary-on-bg-fill"
              >
                <g>
                  <mask
                    id="mask0_8590_9071"
                    style={{ maskType: "alpha" }}
                    width="16"
                    height="16"
                    x="0"
                    y="0"
                    maskUnits="userSpaceOnUse"
                  >
                    <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
                  </mask>
                  <g mask="url(#mask0_8590_9071)">
                    <path
                      fill="currentColor"
                      d="M8 8.933L4.733 12.2a.632.632 0 01-.466.183.632.632 0 01-.467-.183.632.632 0 01-.183-.467c0-.189.06-.344.183-.466L7.067 8 3.8 4.733a.632.632 0 01-.183-.466c0-.19.06-.345.183-.467a.632.632 0 01.467-.183c.189 0 .344.06.466.183L8 7.067 11.267 3.8a.632.632 0 01.466-.183c.19 0 .345.06.467.183a.632.632 0 01.183.467.632.632 0 01-.183.466L8.933 8l3.267 3.267a.632.632 0 01.183.466.632.632 0 01-.183.467.632.632 0 01-.467.183.632.632 0 01-.466-.183L8 8.933z"
                    ></path>
                  </g>
                </g>
              </svg>

              <VisuallyHidden>Close</VisuallyHidden>
            </div>
          </DialogClose>

          <Image
            alt="support message images"
            className="w-full sm:w-[500px] h-[500px] bg-secondary object-contain"
            src={images[index]}
            width={500}
            height={500}
          />
        </DialogContentBasic>
      </Dialog>
    </Fragment>
  );
}
export { SupportMessageDialog };
