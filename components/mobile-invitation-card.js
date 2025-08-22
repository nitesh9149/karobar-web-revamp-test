import { Button, ButtonLink } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { DownloadIcon, LogoutIcon } from "@/components/icons";
import { LightOrDarkModeLogo } from "./download-app-card";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { region } from "@/config/region";
import { useTranslation } from "@/lib/next-i18next";

function MobileInvitationCard() {
  const { t } = useTranslation();
  const { translatedRole, name } = useBusinessStore(
    useShallow((state) => ({
      name: state.business.name,
      translatedRole: state.translatedRole,
    })),
  );

  return (
    <article className="md:p-12 md:border md:border-soft rounded-4 w-full max-w-[550px] bg-background mx-auto">
      <LightOrDarkModeLogo />
      <HeadingLg className="mt-10">{t("businessInvitationAccepted")}</HeadingLg>
      <div className="space-y-4 text-default-secondary mt-5 mb-8">
        <p>
          {t("joinedBusinessAsRoleFill", {
            name,
            app: region.appName,
            role: translatedRole,
          })}
          .
        </p>
      </div>
      <div className="flex flex-row justify-between gap-4">
        <ButtonLink href="https://qwik.one/karobar" iconStart={DownloadIcon}>
          {t("downloadApp")}
        </ButtonLink>

        <LogoutAlertDialog>
          <Button iconStart={LogoutIcon} intent="plainError">
            {t("logOut")}
          </Button>
        </LogoutAlertDialog>
      </div>
    </article>
  );
}
export { MobileInvitationCard };
