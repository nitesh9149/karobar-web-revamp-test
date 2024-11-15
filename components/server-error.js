import React from "react";
import { ButtonLink } from "./ui/button";
import { BodyMd, Heading2Xl } from "./ui/typography";
import Image from "next/image";

function ServerError() {
  return (
    <div className="flex min-h-full items-center justify-center">
      <div 
      className="max-w-[500px] mx-auto text-center"
      >
        <figure className="relative w-[300px] aspect-square mx-auto">
          <Image
            fill
            alt="Server Error"
            src="/img/server-error.png"
            className="object-contain h-full w-full"
          />
        </figure>
        <Heading2Xl>Oops! Something Went Wrong.</Heading2Xl>
        <BodyMd className="max-w-[400px] mx-auto mt-3 mb-8">
          It looks like we’re having some trouble connecting to the server.
        </BodyMd>
        <ButtonLink href="/" size="2" intent="neutralAccent">
          Back To Home
        </ButtonLink>
      </div>
    </div>
  );
}

export { ServerError };
