import React, { useState } from "react";
import { ImportIcon, InfoCircledIcon } from "../icons";
import { Button, ButtonLink, ButtonWithLoader } from "../ui/button";
import { capitalize } from "@/utils";
import { useToast } from "@/hooks/use-toast";
import Image from "next/image";
import { useItemBulkCreate } from "@/query-mutations/items";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { usePartyBulkCreate } from "@/features/parties/queries-mutations";

export const PARTIES = "parties";
export const ITEMS = "items";

function ImportButton({ type, data, populate, noOfImports, noOfErrors }) {
  const [openUploadDialog, setOpenUploadDialog] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { toast } = useToast();

  const creatBulkPartyMutation = usePartyBulkCreate({
    saveData: true,
    onSuccess: (response) => {
      const message = response?.detail?.success || "Parties were imported";
      toast({ title: message });
      setOpenUploadDialog(false);
      setShowSuccess(true);
    },
    onError: () => {
      toast({ intent: "destructiveOutline", title: "An Error Occured" });
    },
  });
  const createBulkItemMutation = useItemBulkCreate({
    saveData: true,
    onSuccess: (response) => {
      const message = response?.detail?.success || "Items were imported";
      toast({ title: message });
      setOpenUploadDialog(false);
      setShowSuccess(true);
    },
    onError: () => {
      toast({ intent: "destructiveOutline", title: "An Error Occured" });
    },
  });

  return (
    <>
      <AlertDialog
        open={showSuccess}
        onOpenChange={() => {
          setShowSuccess(!showSuccess);
          if (showSuccess) {
            populate([], []);
          }
        }}
      >
        <AlertDialogContentBasic className="text-center flex flex-col items-center max-w-md">
          <figure className="mt-14 w-56 aspect-square overflow-hidden relative">
            <Image
              src="/img/import-success.png"
              alt="successfull import"
              fill
            />
          </figure>
          <AlertDialogTitle className="mb-1.5 pr-0">
            {`${noOfImports} ${
              type === PARTIES ? "Parties" : "items"
            } Imported  🎉`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            Congratulations! Your
            {type === PARTIES ? " parties" : " items"} have been successfully
            imported. You&apos;re now ready to manage your data efficiently.
          </AlertDialogDescription>
          <AlertDialogFooter className="justify-center">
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
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>

      <AlertDialog open={openUploadDialog} onOpenChange={setOpenUploadDialog}>
        <AlertDialogTrigger asChild>
          <Button size="2" iconStart={ImportIcon}>
            Import {type === PARTIES ? "Parties" : "Items"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContentBasic
          hideCancel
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
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button
                intent="outline"
                disabled={
                  creatBulkPartyMutation.isPending ||
                  createBulkItemMutation.isPending
                }
              >
                {noOfErrors < 1 ? "Cancel" : "Correct Errors"}
              </Button>
            </AlertDialogCancel>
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
              {noOfErrors < 1
                ? `Upload ${type === PARTIES ? "Parties" : "Items"}`
                : "Upload Anyway"}
            </ButtonWithLoader>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </>
  );
}

export { ImportButton };
