import { useFaqsCategories } from "@/features/support/queries-mutations";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BodyMd, BodySm, HeadingMd } from "@/components/ui/typography";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { getYoutubeIdFromEmbedLink } from "@/utils";

function FaqsList() {
  const { data } = useFaqsCategories({ search: "Refer and Earn" });
  const faqList = data?.pages[0]?.results[0]?.faqs;
  return (
    <>
      {faqList?.length > 0 && (
        <div className="border border-soft rounded-5 p-6">
          <HeadingMd className="mb-4">FAQs</HeadingMd>
          <Accordion type="single" defaultValue={faqList?.idx} collapsible>
            {faqList?.map(({ question, answer, idx, video_link }) => (
              <AccordionItem className="border-soft" key={idx} value={idx}>
                <AccordionTrigger>
                  <BodyMd className="font-medium">{question}</BodyMd>
                </AccordionTrigger>
                <AccordionContent>
                  <BodySm className="text-default-secondary font-normal whitespace-pre-line">
                    {answer}
                  </BodySm>
                  {video_link && (
                    <WatchVideoDialog
                      className="mt-2"
                      videoLabel="Watch Video"
                      linkEmbed={getYoutubeIdFromEmbedLink(video_link)}
                      title={question}
                    />
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      )}
    </>
  );
}
export { FaqsList };
