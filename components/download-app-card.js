import { Button, ButtonLink } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import Image from "next/image";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { DownloadIcon, LogoutIcon } from "@/components/icons";
import { DarkAndClassicModeImage, LightModeImage } from "./image-mode";
import { REGION } from "@/config/region";
import Link from "next/link";

function DownloadAppCard() {
  return (
    <article className="grid grid-cols-1 sm:grid-cols-2 md:p-8 md:border md:border-soft rounded-4 w-full max-w-[800px] mx-auto bg-background overflow-hidden">
      <div>
        <LightOrDarkModeLogo />
        <HeadingLg className="mt-10">Download Karobar Mobile App</HeadingLg>

        <div className="space-y-4 text-default-secondary mt-3 mb-6">
          <p>
            Manage your business from your mobile easily on the go anytime,
            anywhere!
          </p>
        </div>
        <div className="flex flex-row gap-4">
          <ButtonLink href="https://qwik.one/karobar" iconStart={DownloadIcon}>
            Download App
          </ButtonLink>

          <LogoutAlertDialog>
            <Button iconStart={LogoutIcon} intent="plainError">
              Logout
            </Button>
          </LogoutAlertDialog>
        </div>
      </div>
      <figure className="relative w-[300px] ml-auto -mb-10 hidden sm:block">
        <Image
          className="object-cover absolute"
          src="/img/download-app.png"
          fill
          alt="download app image"
        />
      </figure>
    </article>
  );
}
function LightOrDarkModeLogo() {
  return (
    <Link href="/">
      <LightModeImage>
        <Image
          alt="Logo for karobar"
          width={132}
          height={24}
          src={REGION.logo.light}
        />
      </LightModeImage>

      <DarkAndClassicModeImage>
        <Image
          alt="Logo for karobar"
          width={132}
          height={24}
          src={REGION.logo.dark}
        />
      </DarkAndClassicModeImage>
    </Link>
  );
}
export { DownloadAppCard, LightOrDarkModeLogo };
