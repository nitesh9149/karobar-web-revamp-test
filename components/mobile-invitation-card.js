import { Button, ButtonLink } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import Image from "next/image";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { DownloadIcon, LogoutIcon } from "@/components/icons";
import { LightModeImage } from "./image-mode";
import { REGION } from "@/config/region";

function MobileInvitationCard() {
  return (
    <article className="md:p-12 md:border md:border-soft rounded-4 w-full max-w-[550px] bg-background mx-auto">
      <LightModeImage>
        <Image
          alt="Logo for karobar"
          width={132}
          height={24}
          src={REGION.logo.light}
        />
      </LightModeImage>
      <HeadingLg className="mt-10">Business Invitation Accepted</HeadingLg>

      <div className="space-y-4 text-default-secondary mt-5 mb-8">
        <p>
          You have successfully joined [BUSINESS NAME] as [ROLE]. Now download
          Karobar app to manage the business from your phone easily.
        </p>
      </div>
      <div className="flex flex-row justify-between gap-4">
        <ButtonLink href="https://qwik.one/karobar" iconStart={DownloadIcon}>Download App</ButtonLink>

        <LogoutAlertDialog>
          <Button iconStart={LogoutIcon} intent="plainError">
            Logout
          </Button>
        </LogoutAlertDialog>
      </div>
    </article>
  );
}
export { MobileInvitationCard };
