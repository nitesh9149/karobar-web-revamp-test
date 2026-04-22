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
import { useBanners } from "../queries-mutations";
import Link from "next/link";
import { BannerAdDialog } from "./banner-ad-dialog";
import { WatchVideoBannerDialog } from "./watch-video-banner";

const BannerImageCarousel = () => {
  const { data: banners, isLoading } = useBanners();

  const bannersForPage = banners?.["web_dashboard_bottom"] || [];

  if (isLoading || bannersForPage.length === 0) return;
  const actionType = bannersForPage[0]?.action_type;
  const isLinkable = actionType === "go_to_page" || actionType === "open_link";
  const hasMultipleBanners = bannersForPage.length > 1;
  return (
    <Carousel
      opts={{ loop: true }}
      plugins={[
        Autoplay({
          delay: 3000,
          stopOnInteraction: false,
          stopOnMouseEnter: true,
        }),
      ]}
      className="group w-full"
    >
      <CarouselContent>
        {bannersForPage.map(
          (item: {
            idx: string;
            image: string;
            title: string;
            page_route?: string;
            link?: string;
          }) => (
            <CarouselItem key={item.idx}>
              <figure className="p-1 relative w-full h-[152px] rounded-4 overflow-hidden">
                {isLinkable ? (
                  <Link
                    href={
                      actionType === "go_to_page"
                        ? item?.page_route || "#"
                        : item?.link || "#"
                    }
                    target={actionType === "open_link" ? "_blank" : "_self"}
                  >
                    <Image src={item?.image} alt={item?.title} fill />
                  </Link>
                ) : actionType === "show_dialog" ? (
                  <BannerAdDialog bannersForPage={bannersForPage}>
                    <Image
                      src={item?.image}
                      alt={item?.title}
                      fill
                      className="cursor-pointer"
                    />
                  </BannerAdDialog>
                ) : (
                  <WatchVideoBannerDialog
                    linkEmbed={item?.link}
                    title={item?.title}
                  >
                    <Image
                      src={item?.image}
                      alt={item?.title}
                      fill
                      className="cursor-pointer"
                    />
                  </WatchVideoBannerDialog>
                )}
                {hasMultipleBanners && (
                  <>
                    <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-[#211F26] to-[#211F2600] opacity-0 group-hover:opacity-40 transition-opacity" />
                    <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-[#211F26] to-[#211F2600] opacity-0 group-hover:opacity-40 transition-opacity" />
                  </>
                )}
              </figure>
            </CarouselItem>
          ),
        )}
      </CarouselContent>
      {hasMultipleBanners && (
        <>
          <CarouselPrevious className="left-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          <CarouselNext className="right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
        </>
      )}
    </Carousel>
  );
};

export default BannerImageCarousel;
