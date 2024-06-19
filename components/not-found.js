import React, { Fragment } from "react";
import { ButtonLink } from "./ui/button";
import { BodyMd, Heading2Xl } from "./ui/typography";
import Image from "next/image";
import { NextSeo } from "next-seo";

function NotFound() {
  return (
    <div className="min-h-full flex items-center justify-center">
      <NextSeo title="404 Page Not Found" />
      <div className="max-w-[500px] mx-auto text-center">
        <figure className="relative w-[300px] aspect-square mx-auto">
          <Image
            fill
            alt="Not Found"
            src="/img/not-found.png"
            className="object-contain h-full w-full"
          />
        </figure>
        <Heading2Xl> Oops! Page not found!</Heading2Xl>
        <BodyMd className="max-w-[400px] mx-auto mt-3 mb-8">
          The page you&apos;re looking for doesn&apos;t exist anymore or has
          been moved or archived
        </BodyMd>
        <ButtonLink href="/" size="2" intent="neutralAccent">
          Back To Home
        </ButtonLink>
      </div>
    </div>
  );
}

export { NotFound };
