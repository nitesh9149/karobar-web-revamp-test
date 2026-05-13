import {
  Dialog,
  DialogClose,
  DialogContentBasic,
  DialogTitle,
} from "@/components/ui/dialog";
import VisuallyHidden from "@/components/ui/visually-hidden";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useBanners } from "../queries-mutations";
import { useBannerImpression } from "../use-banner-impression";
import { BannerAdDialog } from "./banner-ad-dialog";
import { WatchVideoBannerDialog } from "./watch-video-banner";

let dismissed = false;

export const PopupAdDialog = ({}) => {
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [isInnerDialogOpen, setIsInnerDialogOpen] = useState(false);

  const { data: banners } = useBanners();
  const webPopupAdBanner = banners?.["popups"]?.[0] || null;
  const popupBanners = banners?.["popups"] || [];

  const { ref, onClick } = useBannerImpression(webPopupAdBanner?.idx);

  useEffect(() => {
    if (webPopupAdBanner && !dismissed) {
      setIsImageModalOpen(true);
    }
  }, [webPopupAdBanner]);

  const closeImageDialog = () => {
    dismissed = true;
    setIsImageModalOpen(false);
  };

  if (!webPopupAdBanner) return null;
  const actionType = webPopupAdBanner?.action_type;
  const isLinkable = actionType === "go_to_page" || actionType === "open_link";

  const handleImageClick = () => {
    onClick();
    if (actionType === "show_dialog" || actionType === "play_video") {
      setIsInnerDialogOpen(true);
      closeImageDialog();
    }
  };

  const image = (
    <Image
      ref={ref}
      alt={webPopupAdBanner?.title || "popup ad"}
      className="max-h-[85dvh] max-w-[85dvh] w-auto h-auto object-contain rounded-5 cursor-pointer"
      src={webPopupAdBanner?.image}
      width={1080}
      height={600}
      onClick={handleImageClick}
    />
  );

  const renderImage = () => {
    if (isLinkable) {
      return (
        <Link
          href={
            (actionType === "go_to_page"
              ? webPopupAdBanner?.page_route
              : webPopupAdBanner?.link) || "#"
          }
          target={actionType === "open_link" ? "_blank" : "_self"}
          onClick={() => {
            onClick();
            closeImageDialog();
          }}
        >
          {image}
        </Link>
      );
    }
    return image;
  };

  return (
    <>
      <Dialog open={isImageModalOpen} onOpenChange={closeImageDialog}>
        <DialogContentBasic
          hideCross={true}
          className="border-none bg-transparent w-fit max-w-none shadow-none p-0 overflow-visible"
        >
          <VisuallyHidden>
            <DialogTitle>Popup Ad</DialogTitle>
          </VisuallyHidden>
          <div className="relative mt-10">
            <DialogClose className="absolute -top-10 right-0 flex items-center justify-center bg-secondary p-1.5 rounded-4">
              <svg
                aria-hidden
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="none"
                viewBox="0 0 16 16"
                className="text-icon-icon"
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
            </DialogClose>

            {renderImage()}
          </div>
        </DialogContentBasic>
      </Dialog>

      {actionType === "show_dialog" && (
        <BannerAdDialog
          bannersForPage={popupBanners}
          open={isInnerDialogOpen}
          onOpenChange={setIsInnerDialogOpen}
        />
      )}
      {actionType === "play_video" && (
        <WatchVideoBannerDialog
          linkEmbed={webPopupAdBanner?.link}
          title={webPopupAdBanner?.title}
          open={isInnerDialogOpen}
          onOpenChange={setIsInnerDialogOpen}
        />
      )}
    </>
  );
};
