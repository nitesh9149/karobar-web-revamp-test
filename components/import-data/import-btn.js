import React, { useState } from "react";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import { ImportIcon, InfoCircledIcon } from "../icons";
import { Button, ButtonLink } from "../ui/button";
import { sleep } from "@/lib/utils";

export const PARTIES = "parties";
export const ITEMS = "items";

const successfulCompletionMessage = {
  title: {
    [PARTIES]: "150 Parties Imported  🎉",
    [ITEMS]: "150 Item Imported  🎉",
  },
  description: {
    [PARTIES]:
      "Congratulations! Your parties have been successfully imported. You're now ready to manage your data efficiently.",
    [ITEMS]:
      "Congratulations! Your item have been successfully imported. You're now ready to manage your data efficiently.",
  },
};

function ImportButton({ noOfErrors, noOfImports, type }) {
  const [openUploadParty, setOpenUploadParty] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleLoading() {
    setLoading(true);
    await sleep(1500);
    setLoading(false);
    setOpenUploadParty(false);
    setShowSuccess(true);
  }

  return (
    <>
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="text-center flex flex-col items-center max-w-md">
          <figure className="mt-14 w-56 aspect-square"></figure>
          <DialogTitle className="mb-1.5 pr-0">
            {successfulCompletionMessage.title[type]}
          </DialogTitle>
          <DialogDescription>
            {successfulCompletionMessage.description[type]}
          </DialogDescription>
          <DialogFooter className="justify-center">
            {type === PARTIES && (
              <ButtonLink href="/parties" size="2">
                Go to Parties
              </ButtonLink>
            )}
            {type === ITEMS && (
              <ButtonLink href="/inventory" size="2">
                Go to Inventory
              </ButtonLink>
            )}
            <ButtonLink href="/" size="2" intent="outline">
              Back to Dashboard
            </ButtonLink>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openUploadParty} onOpenChange={setOpenUploadParty}>
        <DialogTrigger asChild>
          <Button size="2" iconStart={ImportIcon}>
            Import Parties
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="capitalize">
              Confirm Import {type}
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to import {noOfImports} {type}?
            </DialogDescription>
          </DialogHeader>
          <div className="relative overflow-hidden flex items-center gap-2 px-4 mt-4 py-5  h-14 rounded-1 bg-surface-error before:contents-[''] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-fill-error-active ">
            <span className="text-icon-error">
              <InfoCircledIcon />
            </span>
            <span className="text-error-active">
              You have still {noOfErrors} error {type} data.
            </span>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="outline">Correct Errors</Button>
            </DialogClose>
            <Button disabled={loading} onClick={handleLoading} intent="primary">
              Upload Anyway
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export { ImportButton };
