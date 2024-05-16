import { Page } from "@/components/ui/page";
import { GreetingForm } from "@/components/business-tools/greeting-cards/greeting-form";
import { DownloadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { PageActions, PageHeader } from "@/components/ui/page";
import { authAxios } from "@/lib/axios";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useRouter } from "next/router";
import Error from "next/error";
import { NextSeo } from "next-seo";
import { SelectGreetingCard } from "@/components/business-tools/greeting-cards/select-greeting-card";
import { HeadingMd } from "@/components/ui/typography";
import { useRef, useState } from "react";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function GreetingCardDetailpage() {
  let defaultValues = {
    businessName: "",
    businessAddress: "",
    contactNumber: "",
    businessImage: "",
    message: "",
  };
  const [formValues, setFormValues] = useState(defaultValues);
  const selectGreetingCardRef = useRef();
  const router = useRouter();
  const slug = router.query.slug;
  const cardIdx = router.query.card;
  const { data: cardDetail } = useSuspenseQuery({
    queryKey: ["greeting-cards-detail", slug, cardIdx],
    queryFn: async function () {
      try {
        const response = await authAxios.get(
          "/engagements/greeting-card-categories/" + slug + "/?country=np"
        );
        let index = response.data?.cards.reverse().findIndex((el) => {
          return el.idx == cardIdx;
        });
        if (index >= 0) {
          response.data.cardIndex = index;
          return response.data;
        } else {
          return null;
        }
      } catch (error) {
        return null;
      }
    },
  });
  if (!cardDetail) {
    return <Error statusCode={404} />;
  }
  function handleValueChange(e) {
    if (e.target.type == "file") {
      setFormValues((v) => ({ ...v, [e.target.id]: e.target.files[0] }));
    } else {
      setFormValues((v) => ({ ...v, [e.target.id]: e.target.value }));
    }
  }
  function removeFile() {
    setFormValues((v) => ({ ...v, ["businessImage"]: null }));
  }

  function downloadCard() {
    if (selectGreetingCardRef.current) {
      selectGreetingCardRef.current.downloadCard();
    }
  }
  return (
    <Page>
      <NextSeo title={cardDetail?.title} />
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader back title={cardDetail?.title} />
        <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
          <Button
            onClick={(e) => {
              downloadCard();
            }}
            className="rounded-5 w-full sm:w-fit"
            iconStart={DownloadIcon}
          >
            Download Card
          </Button>
        </PageActions>
      </header>
      <div className="2xl:w-fit 2xl:mx-auto pt-6 flex justify-between flex-wrap gap-8">
        <div className="w-full md:w-auto">
          <HeadingMd className="pb-6">Your Details</HeadingMd>
          <GreetingForm
            formValues={formValues}
            setFormValues={setFormValues}
            cardData={cardDetail?.cards[cardDetail?.cardIndex]}
            handleValueChange={handleValueChange}
            removeFile={removeFile}
          />
        </div>
        <SelectGreetingCard
          formValues={formValues}
          ref={selectGreetingCardRef}
          cardData={cardDetail?.cards[cardDetail?.cardIndex]}
        />
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(GreetingCardDetailpage);
