import Image from "next/image";
import { useBanners } from "../queries-mutations";
import { useBannerImpression } from "../use-banner-impression";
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
  const banner = bannersForPage[0];

  const { ref, onClick } = useBannerImpression(banner?.idx);

  if (isLoading || bannersForPage.length === 0) return;
  const actionType = banner?.action_type;
  const isLinkable = actionType === "go_to_page" || actionType === "open_link";

  return (
    <>
      <figure
        ref={ref}
        className={cn(
          "relative w-full h-[100px] rounded-4 overflow-hidden",
          className,
        )}
      >
        {isLinkable ? (
          <Link
            href={
              (actionType === "go_to_page"
                ? banner?.page_route
                : banner?.link) || "#"
            }
            target={actionType === "open_link" ? "_blank" : "_self"}
            onClick={onClick}
          >
            <Image src={banner?.image} alt={banner?.title} fill />
          </Link>
        ) : actionType === "show_dialog" ? (
          <BannerAdDialog bannersForPage={bannersForPage}>
            <Image
              src={banner?.image}
              alt={banner?.title}
              fill
              className="cursor-pointer"
              onClick={onClick}
            />
          </BannerAdDialog>
        ) : (
          <WatchVideoBannerDialog
            linkEmbed={banner?.link}
            title={banner?.title}
          >
            <Image
              src={banner?.image}
              alt={banner?.title}
              fill
              className="cursor-pointer"
              onClick={onClick}
            />
          </WatchVideoBannerDialog>
        )}
      </figure>
    </>
  );
};

export default BannerAdSection;
