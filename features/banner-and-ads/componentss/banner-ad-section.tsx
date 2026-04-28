import Image from "next/image";
import { useBanners } from "../queries-mutations";
import { cn } from "@/utils";
import Link from "next/link";

import { WatchVideoBannerDialog } from "./watch-video-banner";
import { BannerAdDialog } from "./banner-ad-dialog";

const BannerAdSection = ({ bannerSectionName, className }) => {
  const snakeCaseBannerSection = bannerSectionName
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase();

  const { data: banners, isLoading } = useBanners();

  const bannersForPage = banners?.[snakeCaseBannerSection] || [];

  if (isLoading || bannersForPage.length === 0) return;
  const actionType = bannersForPage[0]?.action_type;
  const isLinkable = actionType === "go_to_page" || actionType === "open_link";

  return (
    <>
      <figure
        className={cn(
          "relative w-full h-[100px] rounded-4 overflow-hidden",
          className,
        )}
      >
        {isLinkable ? (
          <Link
            href={
              (actionType === "go_to_page"
                ? bannersForPage[0]?.page_route
                : bannersForPage[0]?.link) || "#"
            }
            target={actionType === "open_link" ? "_blank" : "_self"}
          >
            <Image
              src={bannersForPage[0]?.image}
              alt={bannersForPage[0]?.title}
              fill
            />
          </Link>
        ) : actionType === "show_dialog" ? (
          <BannerAdDialog bannersForPage={bannersForPage}>
            <Image
              src={bannersForPage[0]?.image}
              alt={bannersForPage[0]?.title}
              fill
              className="cursor-pointer"
            />
          </BannerAdDialog>
        ) : (
          <WatchVideoBannerDialog
            linkEmbed={bannersForPage[0]?.link}
            title={bannersForPage[0]?.title}
          >
            <Image
              src={bannersForPage[0]?.image}
              alt={bannersForPage[0]?.title}
              fill
              className="cursor-pointer"
            />
          </WatchVideoBannerDialog>
        )}
      </figure>
    </>
  );
};

export default BannerAdSection;
