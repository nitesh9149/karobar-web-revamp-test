import React from "react";
import { ButtonLink } from "./ui/button";
import { BodyMd, Heading2Xl } from "./ui/typography";
import Image from "next/image";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="min-h-full flex items-center justify-center">
      <NextSeo title="404PageNotFound" />
      <div className="max-w-[500px] mx-auto text-center">
        <figure className="relative w-[300px] aspect-square mx-auto">
          <Image
            fill
            alt="Not Found"
            src="/img/not-found.png"
            className="object-contain h-full w-full"
          />
        </figure>
        <Heading2Xl>{t("oopsPageNotFound")}</Heading2Xl>
        <BodyMd className="max-w-[400px] mx-auto mt-3 mb-8">
          {t("404PageNotFoundDesc")}
        </BodyMd>
        <ButtonLink href="/" size="2" intent="neutralAccent">
          {t("backToHome")}
        </ButtonLink>
      </div>
    </div>
  );
}

export { NotFound };
