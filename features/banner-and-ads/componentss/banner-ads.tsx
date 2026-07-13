import * as React from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/utils";

import { useBanners } from "../queries-mutations";
import { useBannerImpression } from "../use-banner-impression";
import { useCarouselBannerImpressions } from "../use-carousel-banner-impressions";
import { BannerAdDialog } from "./banner-ad-dialog";
import { WatchVideoBannerDialog } from "./watch-video-banner";

type Banner = {
  idx: string;
  image: string;
  title: string;
  action_type?: string;
  page_route?: string;
  link?: string;
};

// Renders a single banner's clickable surface based on its action type.
// Shared by both the single-banner and carousel layouts.
const BannerContent = ({
  banner,
  bannersForPage,
  onClick,
}: {
  banner: Banner;
  bannersForPage: Banner[];
  onClick: () => void;
}) => {
  const actionType = banner?.action_type;
  const isLinkable = actionType === "go_to_page" || actionType === "open_link";

  if (isLinkable) {
    return (
      <Link
        href={
          (actionType === "go_to_page" ? banner?.page_route : banner?.link) ||
          "#"
        }
        target={actionType === "open_link" ? "_blank" : "_self"}
        onClick={onClick}
      >
        <Image src={banner?.image} alt={banner?.title} fill />
      </Link>
    );
  }

  if (actionType === "show_dialog") {
    return (
      <BannerAdDialog bannersForPage={bannersForPage}>
        <Image
          src={banner?.image}
          alt={banner?.title}
          fill
          className="cursor-pointer"
          onClick={onClick}
        />
      </BannerAdDialog>
    );
  }

  return (
    <WatchVideoBannerDialog
      linkEmbed={banner?.link || ""}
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
  );
};

/**
 * Common banner ad slot. Given a banner section name it shows:
 *  - a single static banner (with viewport-dwell impression tracking) when the
 *    section has exactly one banner, or
 *  - an autoplaying carousel when the section has multiple banners.
 */
const BannerAds = ({
  bannerSectionName,
  className,
}: {
  bannerSectionName: string;
  className?: string;
}) => {
  const snakeCaseBannerSection = bannerSectionName
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase();

  const { data: banners, isLoading } = useBanners();

  const bannersForPage: Banner[] = React.useMemo(
    () => banners?.[snakeCaseBannerSection] || [],
    [banners, snakeCaseBannerSection],
  );

  const bannerIds = React.useMemo(
    () => bannersForPage.map((b) => b.idx),
    [bannersForPage],
  );

  const singleBanner = bannersForPage.length === 1 ? bannersForPage[0] : null;
  const { ref: singleRef, onClick: singleOnClick } = useBannerImpression(
    singleBanner?.idx,
  );

  const { containerRef, setApi, trackSlideClick } =
    useCarouselBannerImpressions(bannerIds);

  if (isLoading || bannersForPage.length === 0) return null;

  // Single banner → static figure with the 75%-in-view / 2s-dwell impression
  // rules. No carousel or autoplay.
  if (singleBanner) {
    return (
      <figure
        ref={singleRef}
        className={cn(
          "relative w-full h-[100px] rounded-4 overflow-hidden",
          className,
        )}
      >
        <BannerContent
          banner={singleBanner}
          bannersForPage={bannersForPage}
          onClick={singleOnClick}
        />
      </figure>
    );
  }

  // Multiple banners → autoplaying carousel with per-slide impression tracking.
  // The caller's `className` (height + spacing/margins) goes on the outer
  // wrapper so margin utilities behave exactly like the single-banner figure.
  // On the slides themselves we keep the height but strip margins with `m-0`,
  // otherwise a caller margin like `-mb-[100px]` would collapse each slide's
  // box and hide the carousel.
  return (
    <div ref={containerRef} className={cn(className)}>
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        plugins={[
          Autoplay({
            delay: 4000,
            stopOnInteraction: false,
            stopOnMouseEnter: true,
          }),
        ]}
        className="group w-full"
      >
        <CarouselContent>
          {bannersForPage.map((item) => (
            <CarouselItem key={item.idx}>
              <figure
                className={cn(
                  "p-1 relative w-full h-[100px] rounded-4 overflow-hidden",
                  className,
                  "m-0",
                )}
              >
                <BannerContent
                  banner={item}
                  bannersForPage={bannersForPage}
                  onClick={() => trackSlideClick(item.idx)}
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#211F26] to-[#211F2600] opacity-0 group-hover:opacity-40 transition-opacity" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#211F26] to-[#211F2600] opacity-0 group-hover:opacity-40 transition-opacity" />
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="left-4 opacity-0 group-hover:opacity-100 transition-opacity" />
        <CarouselNext className="right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
      </Carousel>
    </div>
  );
};

export default BannerAds;
