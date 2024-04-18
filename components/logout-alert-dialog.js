import { useRouter } from "next-nprogress-bar";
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
import Cookies from "js-cookie";
import { TOKEN_KEY } from "@/data/constants";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { handleLogout } from "@/services/user";

function LogoutAlertDialog({ children, onOpenChange }) {
  const router = useRouter();

  const {
    mutate: logout,
    isSuccess,
    isPending,
  } = useMutation({
    mutationFn: handleLogout,
    onSuccess: () => {
      Cookies.remove(TOKEN_KEY);
      router.push("/login");
    },
    onError: (error) => {
      console.log({ error });
    },
  });

  return (
    <Fragment>
      {(isPending || isSuccess) && (
        <RedirectLoader>Logging out. Please Wait...</RedirectLoader>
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
