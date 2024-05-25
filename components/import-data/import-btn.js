import React, { useState } from "react";
import {
  Dialog,
  DialogFooter,
  DialogTrigger,
  DialogClose,
  DialogDescription,
  DialogTitle,
  DialogContentBasic,
  DialogContentBase,
} from "../ui/dialog";
import { ImportIcon, InfoCircledIcon } from "../icons";
import { Button, ButtonLink, ButtonWithLoader } from "../ui/button";
import { capitalize } from "@/utils";
import { usePartyBulkCreate } from "@/query-mutations/parties";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useItemBulkCreate } from "@/query-mutations/items";

export const PARTIES = "parties";
export const ITEMS = "items";

const successfulCompletionMessage = {
  description: {
    [PARTIES]:
      "Congratulations! Your parties have been successfully imported. You're now ready to manage your data efficiently.",
    [ITEMS]:
      "Congratulations! Your item have been successfully imported. You're now ready to manage your data efficiently.",
  },
};

function ImportButton({ type, data, populate, noOfImports, noOfErrors }) {
  const [openUploadParty, setOpenUploadParty] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { toast } = useToast();

  const creatBulkPartyMutation = usePartyBulkCreate({
    saveData: true,
    onSuccess: (response) => {
      const message = response?.detail?.success || "Parties were imported";
      toast({ title: message });
      setOpenUploadParty(false);
      setShowSuccess(true);
    },
    onError: (err) => {
      console.log("err", err);
      toast({ variant: "destructiveOutline", title: "An Error Occured" });
    },
  });
  const createBulkItemMutation = useItemBulkCreate({
    saveData: true,
    onSuccess: (response) => {
      const message = response?.detail?.success || "Items were imported";
      toast({ title: message });
      setOpenUploadParty(false);
      setShowSuccess(true);
    },
    onError: (err) => {
      console.log("err", err);
      toast({ variant: "destructiveOutline", title: "An Error Occured" });
    },
  });

  return (
    <>
      <Dialog
        open={showSuccess}
        onOpenChange={() => {
          setShowSuccess(!showSuccess);
          if (showSuccess) {
            populate([], []);
          }
        }}
      >
        <DialogContentBase className="text-center flex flex-col items-center max-w-md">
          <figure className="mt-14 w-56 aspect-square overflow-hidden relative">
            <Image
              src="/img/import-success.png"
              alt="successfull import"
              fill
            />
          </figure>
          <DialogTitle className="mb-1.5 pr-0">
            {`${noOfImports} ${
              type === PARTIES ? "Parties" : "items"
            } Imported  🎉`}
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
        </DialogContentBase>
      </Dialog>

      <Dialog
        open={
          openUploadParty &&
          !creatBulkPartyMutation.isPending &&
          !createBulkItemMutation.isPending
        }
        onOpenChange={setOpenUploadParty}
      >
        <DialogTrigger asChild>
          <Button size="2" iconStart={ImportIcon}>
            Import {type === PARTIES ? "Parties" : "Items"}
          </Button>
        </DialogTrigger>
        <DialogContentBasic
          className="max-w-lg"
          title={`Confirm Import ${capitalize(type)}`}
          description={`
           Are you sure you want to import ${noOfImports ?? 0} ${capitalize(
            type
          )}?`}
        >
          {noOfErrors > 0 && (
            <div className="relative overflow-hidden flex items-center gap-2 px-4 mt-4 py-5  h-14 rounded-1 bg-surface-error before:contents-[''] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-fill-error-active ">
              <span className="text-icon-error">
                <InfoCircledIcon />
              </span>
              <span className="text-error-active">
                You have still {noOfErrors} error {type} data.
              </span>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild>
              <Button intent="outline">Correct Errors</Button>
            </DialogClose>
            <ButtonWithLoader
              disabledAndLoading={
                creatBulkPartyMutation.isPending ||
                createBulkItemMutation.isPending
              }
              disabled={noOfImports < 1}
              onClick={() => {
                type === PARTIES
                  ? creatBulkPartyMutation.mutate(data)
                  : createBulkItemMutation.mutate(data);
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
