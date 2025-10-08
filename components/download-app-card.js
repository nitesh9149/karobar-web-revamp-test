import { Button, ButtonLink } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import Image from "next/image";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { DownloadIcon, LogoutIcon } from "@/components/icons";
import { DarkAndClassicModeImage, LightModeImage } from "./image-mode";
import Link from "next/link";
import LogoImage from "./Logo-image";
import { region } from "@/config/region";
import { useTranslation } from "@/lib/next-i18next";

function DownloadAppCard() {
  const { t } = useTranslation();
  return (
    <article className="grid grid-cols-1 sm:grid-cols-2 md:p-8 md:border md:border-soft rounded-4 w-full max-w-[800px] mx-auto bg-background overflow-hidden">
      <div>
        <LightOrDarkModeLogo />
        <HeadingLg className="mt-10">
          {t("downloadMobileAppFill", { app: region.appName })}
        </HeadingLg>

        <div className="space-y-4 text-default-secondary mt-3 mb-6">
          <p>{t("manageYourBusinessFromMobileAppEasily")}</p>
        </div>
        <div className="flex flex-row gap-4">
          <ButtonLink
            href={`https://qwik.one/${region.appName.toLocaleLowerCase()}`}
            iconStart={DownloadIcon}
          >
            {t("downloadApp")}
          </ButtonLink>

          <LogoutAlertDialog>
            <Button iconStart={LogoutIcon} intent="plainError">
              {t("logOut")}
            </Button>
          </LogoutAlertDialog>
        </div>
      </div>
      <figure className="relative w-[300px] ml-auto -mb-10 hidden sm:block">
        <Image
          fill
          alt="download app image"
          src="/img/download-app.png"
          className="object-cover absolute"
        />
      </figure>
    </article>
  );
}
function LightOrDarkModeLogo() {
  return (
    <Link href="/">
      <LightModeImage>
        <LogoImage width={132} height={24} src="logo-light.png" />
      </LightModeImage>

      <DarkAndClassicModeImage>
        <LogoImage width={132} height={24} src="logo-dark.png" />
      </DarkAndClassicModeImage>
    </Link>
  );
}

export { DownloadAppCard, LightOrDarkModeLogo };
