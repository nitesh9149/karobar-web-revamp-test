import { useRouter } from "next-nprogress-bar";
import { Fragment, useState } from "react";
import { RedirectLoader } from "./redirect-loader";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";
import { sleep } from "@/utils";
import Cookies from "js-cookie";
import { TOKEN_KEY } from "@/data/constants";

function LogoutAlertDialog({ children, onOpenChange }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  /*
  Setting user to null isn't required, we have compose component's 
  in such a way that, when ever user get's redirected to the login page
  the user state will be destroyed
*/

  async function handleLogout() {
    try {
      setIsLoading(true);
      await sleep(2000);
      setIsLoading(false);
      setIsSuccess(true);
      Cookies.remove(TOKEN_KEY);
      router.push("/");
    } catch (error) {
      console.log({ error });
      setIsSuccess(false);
      setIsLoading(false);
    }
  }

  return (
    <Fragment>
      {(isLoading || isSuccess) && (
        <RedirectLoader>Logging out. Please Wait...</RedirectLoader>
      )}

      <AlertDialog
        onOpenChange={(open) => {
          onOpenChange?.(open);
        }}
      >
        <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
        <AlertDialogContentBasic
          hidden={isLoading || isSuccess}
          title="Logout?"
          description="Are you sure you want to logout?"
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                Cancel
              </Button>
            </AlertDialogCancel>
            <Button onClick={handleLogout} size="2" intent="danger">
              Logout
            </Button>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </Fragment>
  );
}

export { LogoutAlertDialog };
