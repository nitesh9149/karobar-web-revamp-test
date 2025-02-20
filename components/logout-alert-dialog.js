import { Fragment } from "react";
import { RedirectLoader } from "./redirect-loader";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";
import { useTranslation } from "next-i18next";
import { useLogout } from "@/features/authentication/queries-mutations";

function LogoutAlertDialog({ children, onOpenChange }) {
  const { t } = useTranslation();
  const { mutate: logout, isSuccess, isPending } = useLogout();

  return (
    <Fragment>
      {(isPending || isSuccess) && (
        <RedirectLoader>{t("loggingOut")}.</RedirectLoader>
      )}

      <AlertDialog
        onOpenChange={(open) => {
          onOpenChange?.(open);
        }}
      >
        <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        <AlertDialogContentBasic
          hidden={isPending || isSuccess}
          title={`${t("logOut")}?`}
          description={`${t("logoutConfirm")}?`}
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                {t("cancel")}
              </Button>
            </AlertDialogCancel>
            <Button onClick={() => logout()} size="2" intent="danger">
              {t("logOut")}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </Fragment>
  );
}

export { LogoutAlertDialog };
