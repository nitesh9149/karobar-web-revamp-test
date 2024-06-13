import { HeadingLg, BodyMd, HeadingMd } from "@/components/ui/typography";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { getYoutubeIdFromEmbedLink } from "@/utils";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { axios } from "@/lib/axios";
import { GoBackButton } from "@/components/ui/go-back-button";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Error from "next/error";
import { Skeleton } from "@/components/ui/skeleton";
import { Empty, EmptyHeader, EmptyTitle } from "@/components/ui/empty-state";
import Image from "next/image";
import { NextSeo } from "next-seo";

export default function HelpAndSupportsDetailPage() {
  const router = useRouter();
  const slug = router.query.slug;
  const platform = router.query.platform;
  const { data, isError, isLoading } = useQuery({
    queryKey: ["faq-categories-detail", slug],
    queryFn: async function () {
      const response = await axios.get(
        "/support/faq-categories/" +
          slug +
          "/?country=np&language=english&platform=" +
          platform
      );
      return response.data;
    },
  });
  if (isError) {
    return <Error statusCode={404} />;
  }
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
                    {data?.faqs.map(({ question, answer, idx, video_link }) => (
                      <AccordionItem key={idx} value={idx}>
                        <AccordionTrigger>
                          <HeadingMd className="py-4">{question}</HeadingMd>
                        </AccordionTrigger>
                        <AccordionContent>
                          <BodyMd
                            className="text-default-secondary"
                            weight={"400"}
                          >
                            {answer}
                          </BodyMd>
                          {video_link && (
                            <WatchVideoDialog
                              className="mt-4"
                              videoLabel="Watch Video"
                              linkEmbed={getYoutubeIdFromEmbedLink(video_link)}
                              title={question}
                            />
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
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
