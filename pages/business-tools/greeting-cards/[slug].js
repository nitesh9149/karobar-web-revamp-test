import { useRef, useState } from "react";
import { Page } from "@/components/ui/page";
import { GreetingForm } from "@/features/greeting-cards/components/greeting-form";
import { DownloadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { PageActions, PageHeader } from "@/components/ui/page";
import { useRouter } from "next/router";
import Error from "next/error";
import { SelectGreetingCard } from "@/features/greeting-cards/components/select-greeting-card";
import { HeadingMd } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useGreetingCardsDetail } from "@/features/greeting-cards/queries-mutations";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

export default function GreetingCardDetailpage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [isDownloading, setIsDownloading] = useState(false);
  const slug = router.query.slug;
  const selectGreetingCardRef = useRef();
  const [formValues, setFormValues] = useState({
    businessName: "",
    businessAddress: "",
    contactNumber: "",
    businessImage: "",
    message: "",
  });

  const { data: cardDetail, isLoading, isError } = useGreetingCardsDetail(slug);

  if (isError) {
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
      <NextSeo title={cardDetail?.category_title} />
      <section className="2xl:max-w-[990px] 2xl:mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-3">
          {cardDetail?.category_title && (
            <PageHeader back title={cardDetail?.category_title} />
          )}
          <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
            <Button
              iconStart={DownloadIcon}
              disabled={isDownloading}
              onClick={() => downloadCard()}
              className="rounded-5 w-full sm:w-fit"
            >
              {t("downloadCard")}
            </Button>
          </PageActions>
        </header>
        <div className="pt-6 flex justify-between flex-wrap gap-8">
          <div className="w-full md:w-auto">
            <HeadingMd className="pb-6">{t("yourDetails")}</HeadingMd>
            <GreetingForm
              formValues={formValues}
              setFormValues={setFormValues}
              cardData={cardDetail}
              handleValueChange={handleValueChange}
              removeFile={removeFile}
            />
          </div>
          <SelectGreetingCard
            isLoading={isLoading}
            formValues={formValues}
            ref={selectGreetingCardRef}
            cardData={cardDetail}
            setIsDownloading={setIsDownloading}
          />
        </div>
      </section>
    </Page>
  );
}

DashboardLayoutWrapper(GreetingCardDetailpage);
