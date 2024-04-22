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
import Head from "next/head";
import { useRouter } from "next/router";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function HelpAndSupportsDetailPage() {
  const router = useRouter();
  const slug = router.query.slug;
  const { data } = useQuery({
    queryKey: ["faq-categories-detail", slug],
    queryFn: async function () {
      const response = await axios.get(
        "/support/faq-categories/" +
          slug +
          "/?country=np&platform=web&language=english"
      );
      return response.data;
    },
  });
  return (
    <>
      <Head>
        <title>{data?.title || "No Faqs Found"}</title>
      </Head>
      <section className="px-6">
        <div className="max-w-[900px] mx-auto">
          <header className="flex py-7 gap-2 items-center">
            <GoBackButton />
            <HeadingLg>{data?.title || "Go Back"}</HeadingLg>
          </header>
          <section>
            {data?.faqs?.length ? (
              <Accordion
                type="single"
                defaultValue={`item-${data?.faqs[0].idx}`}
                collapsible
              >
                {data?.faqs.map(({ question, answer, idx, link }) => (
                  <AccordionItem key={idx} value={`item-${idx}`}>
                    <AccordionTrigger>
                      <HeadingMd className="py-4">{question}</HeadingMd>
                    </AccordionTrigger>
                    <AccordionContent>
                      <BodyMd className="text-default-secondary" weight={"400"}>
                        {answer}
                      </BodyMd>
                      {link && (
                        <WatchVideoDialog
                          className="mt-4"
                          videoLabel="Watch Video"
                          linkEmbed={getYoutubeIdFromEmbedLink(link)}
                          title={question}
                        />
                      )}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <div className="ml-4">No Faqs Found</div>
            )}
          </section>
        </div>
      </section>
    </>
  );
}

DashboardLayoutWrapper(HelpAndSupportsDetailPage);
