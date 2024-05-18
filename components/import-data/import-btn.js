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
  DialogContentBasic,
} from "../ui/dialog";
import { ImportIcon, InfoCircledIcon } from "../icons";
import { Button, ButtonLink, ButtonWithLoader } from "../ui/button";
import { capitalize, sleep } from "@/utils";
import { usePartyBulkCreate } from "@/query-mutations/parties";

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

function ImportButton({ noOfErrors, noOfImports, type, data }) {
  const [openUploadParty, setOpenUploadParty] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [uploadConfirm, setUploadConfirm] = useState(false);

  const creatBulkPartyMutation = usePartyBulkCreate({
    saveData: uploadConfirm,
  });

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
          <Button
            size="2"
            iconStart={ImportIcon}
            onClick={() => creatBulkPartyMutation.mutate(data)}
          >
            Import Parties
          </Button>
        </DialogTrigger>
        <DialogContentBasic
          className="max-w-lg"
          title={`Confirm Import ${capitalize(type)}`}
          description={`Are you sure you want to import ${noOfImports} ${capitalize(
            type
          )}?`}
        >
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
            <ButtonWithLoader
              disabledAndLoading={creatBulkPartyMutation.isLoading}
              onClick={() => {
                setUploadConfirm(true);
                creatBulkPartyMutation.mutate(data);
              }}
              intent="primary"
            >
              Upload Anyway
            </ButtonWithLoader>
          </DialogFooter>
        </DialogContentBasic>
      </Dialog>
    </>
  );
}

export { ImportButton };
