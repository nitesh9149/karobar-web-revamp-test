import React, { useState } from "react";
import { ImportIcon, InfoCircledIcon } from "../icons";
import { Button, ButtonLink, ButtonWithLoader } from "../ui/button";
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
import { toItemBulkPayload } from "./items/item-import-payload";
import { useTranslation } from "next-i18next";

export const PARTIES = "parties";
export const ITEMS = "items";

function ImportButton({ type, data, populate, noOfImports, noOfErrors }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [showSuccess, setShowSuccess] = useState(false);
  const [openUploadDialog, setOpenUploadDialog] = useState(false);

  const creatBulkPartyMutation = usePartyBulkCreate({
    saveData: true,
    onSuccess: (response) => {
      const message = response?.detail?.success || t("partiesWereImported");
      toast({ title: message });
      setOpenUploadDialog(false);
      setShowSuccess(true);
    },
    onError: () => {
      toast({ intent: "destructiveOutline", title: t("somethingWentWrong") });
    },
  });
  const createBulkItemMutation = useItemBulkCreate({
    saveData: true,
    onSuccess: (response) => {
      const message = response?.detail?.success || t("itemsWereImported");
      toast({ title: message });
      setOpenUploadDialog(false);
      setShowSuccess(true);
    },
    onError: () => {
      toast({ intent: "destructiveOutline", title: t("somethingWentWrong") });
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
              fill
              alt="Successfull Import"
              src="/img/import-success.png"
            />
          </figure>

          <AlertDialogTitle className="mb-1.5 pr-0">
            {`${t(
              type === PARTIES ? "noOfPartiesImported" : "noOfItemsImported",
              { noOfImports },
            )} 🎉`}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t(
              type === PARTIES ? "importPartiesSuccess" : "importItemsSuccess",
            )}
          </AlertDialogDescription>
          <AlertDialogFooter className="justify-center">
            {type === PARTIES && (
              <ButtonLink href="/parties" size="2">
                {t("goToParties")}
              </ButtonLink>
            )}
            {type === ITEMS && (
              <ButtonLink href="/inventory" size="2">
                {t("goToInventory")}
              </ButtonLink>
            )}
            <ButtonLink href="/" size="2" intent="outline">
              {t("backToDashboard")}
            </ButtonLink>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>

      <AlertDialog open={openUploadDialog} onOpenChange={setOpenUploadDialog}>
        <AlertDialogTrigger asChild>
          <Button size="2" iconStart={ImportIcon}>
            {t(type === PARTIES ? "importParties" : "importItems")}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContentBasic
          hideCancel
          className="max-w-lg"
          title={t(
            type === PARTIES ? "confirmImportParties" : "confirmImportItems",
          )}
          description={`${t(type === PARTIES ? "importPartiesConfirm" : "importItemsConfirm", { noOfImports: noOfImports ?? 0 })}`}
        >
          {noOfErrors > 0 && (
            <div className="relative overflow-hidden flex items-center gap-2 px-4 mt-4 py-5  h-14 rounded-1 bg-surface-error before:contents-[''] before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-fill-error-active ">
              <span className="text-icon-error">
                <InfoCircledIcon />
              </span>
              <span className="text-error-active">
                {t("youHaveErrorOfType", { noOfErrors, type: t(type) })}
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
                {t(noOfErrors < 1 ? "cancel" : "correctErrors")}
              </Button>
            </AlertDialogCancel>
            <ButtonWithLoader
              intent="primary"
              disabled={noOfImports < 1}
              disabledAndLoading={
                creatBulkPartyMutation.isPending ||
                createBulkItemMutation.isPending
              }
              onClick={() => {
                type === PARTIES
                  ? creatBulkPartyMutation.mutate(data)
                  : createBulkItemMutation.mutate(toItemBulkPayload(data));
              }}
            >
              {t(
                noOfErrors < 1
                  ? type === PARTIES
                    ? "uploadParties"
                    : "uploadItems"
                  : "uploadAnyway",
              )}
            </ButtonWithLoader>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </>
  );
}

export { ImportButton };
