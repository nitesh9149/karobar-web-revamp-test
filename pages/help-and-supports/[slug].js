import { HeadingLg, BodyMd, HeadingMd } from "@/components/ui/typography";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { getYoutubeIdFromEmbedLink } from "@/utils";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { GoBackButton } from "@/components/ui/go-back-button";
import { useRouter } from "next/router";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty-state";
import Image from "next/image";
import { useFaqCategoryDetail } from "@/features/support/queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { NextSeo } from "@/lib/next-seo";

export default function HelpAndSupportsDetailPage() {
  const router = useRouter();
  const slug = router.query.slug;
  const { data, isLoading } = useFaqCategoryDetail(slug, { platform: "web" });

  return (
    <>
      <NextSeo title={data?.title} />
      <section className="px-6">
        <div className="max-w-[900px] mx-auto">
          {!isLoading && (
            <header className="flex py-7 gap-2 items-center">
              <GoBackButton />
              <HeadingLg>{data?.title}</HeadingLg>
            </header>
          )}
          <section>
            {!isLoading ? (
              <>
                {data?.faqs?.length ? (
                  <Accordion
                    type="single"
                    defaultValue={data?.faqs[0].idx}
                    collapsible
                  >
                    {data?.faqs.map(
                      ({ question, answer, idx, video_link, translation }) => (
                        <AccordionItem
                          key={idx}
                          value={idx}
                          onClick={() => {
                            mixpanel.trackViewFaq({
                              faqIdx: idx,
                              categoryIdx: slug,
                            });
                          }}
                        >
                          <AccordionTrigger>
                            <HeadingMd className="py-4 font-medium">
                              {translation?.question || question}
                            </HeadingMd>
                          </AccordionTrigger>
                          <AccordionContent>
                            <BodyMd className="text-default-secondary font-normal whitespace-pre-line">
                              {translation?.answer || answer}
                            </BodyMd>
                            {video_link && (
                              <WatchVideoDialog
                                title={translation?.question || question}
                                className="mt-4"
                                videoLabel="Watch Video"
                                onClick={() => {
                                  mixpanel.trackWatchFaqVideo({
                                    faqIdx: idx,
                                    videoLink: video_link,
                                  });
                                }}
                                linkEmbed={getYoutubeIdFromEmbedLink(
                                  video_link,
                                )}
                              />
                            )}
                          </AccordionContent>
                        </AccordionItem>
                      ),
                    )}
                  </Accordion>
                ) : (
                  <FaqsEmpty />
                )}
              </>
            ) : (
              <div className="ml-4 mt-7">
                <ul className="flex flex-col gap-3">
                  <li>
                    <Skeleton className="h-[40px] w-[20%] rounded-5" />
                  </li>
                  <li>
                    <Skeleton className="h-[40px] w-[80%] rounded-5" />
                  </li>
                  <li>
                    <Skeleton className="h-[40px] w-[80%] rounded-5" />
                  </li>
                  <li>
                    <Skeleton className="h-[40px] w-[80%] rounded-5" />
                  </li>
                  <li>
                    <Skeleton className="h-[40px] w-[80%] rounded-5" />
                  </li>
                </ul>
              </div>
            )}
          </section>
        </div>
      </section>
    </>
  );
}
function FaqsEmpty() {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No Faqs Found</EmptyTitle>
      </EmptyHeader>
    </Empty>
  );
}
DashboardLayoutWrapper(HelpAndSupportsDetailPage);
