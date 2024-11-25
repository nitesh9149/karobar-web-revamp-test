import { Button, ButtonLink } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import { LogoutAlertDialog } from "@/components/logout-alert-dialog";
import { DownloadIcon, LogoutIcon } from "@/components/icons";
import { LightOrDarkModeLogo } from "./download-app-card";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

function MobileInvitationCard() {
  const { role, name } = useBusinessStore(
    useShallow((state) => ({
      role: state.role,
      name: state.business.name,
    }))
  );

  return (
    <article className="md:p-12 md:border md:border-soft rounded-4 w-full max-w-[550px] bg-background mx-auto">
      <LightOrDarkModeLogo />
      <HeadingLg className="mt-10">Business Invitation Accepted</HeadingLg>

      <div className="space-y-4 text-default-secondary mt-5 mb-8">
        <p>
          You have successfully joined {name} as {role}. Now download Karobar
          app to manage the business from your phone easily.
        </p>
      </div>
      <div className="flex flex-row justify-between gap-4">
        <ButtonLink href="https://qwik.one/karobar" iconStart={DownloadIcon}>
          Download App
        </ButtonLink>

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
