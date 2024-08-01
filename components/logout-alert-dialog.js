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
import { useLogout } from "@/features/authentication/queries-mutations";

function LogoutAlertDialog({ children, onOpenChange }) {
  const { mutate: logout, isSuccess, isPending } = useLogout();

  return (
    <Fragment>
      {(isPending || isSuccess) && (
        <RedirectLoader>Logging out.</RedirectLoader>
      )}

      <AlertDialog
        onOpenChange={(open) => {
          onOpenChange?.(open);
        }}
      >
        <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        <AlertDialogContentBasic
          hidden={isPending || isSuccess}
          title="Logout?"
          description="Are you sure you want to logout?"
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                Cancel
              </Button>
            </AlertDialogCancel>
            <Button onClick={() => logout()} size="2" intent="danger">
              Logout
            </Button>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </Fragment>
  );
}

export { LogoutAlertDialog };
