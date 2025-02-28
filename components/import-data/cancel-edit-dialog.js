import React from "react";
import { IconButton } from "../ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { useTranslation } from "next-i18next";
import { Button } from "../ui/button";

export const CancelEditDialog = ({ onBack }) => {
  const { t } = useTranslation();
  return (
    <div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <IconButton
            label="Go Back"
            size="2"
            intent="neutralSoft"
            className="bg-transparent"
          >
            <svg
              className="text-icon-icon"
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M16.75 10a.75.75 0 01-.75.75H6.31l2.72 2.72a.75.75 0 01-1.06 1.06l-4-4a.75.75 0 010-1.06l4-4a.75.75 0 011.06 1.06L6.31 9.25H16a.75.75 0 01.75.75z"
                clipRule="evenodd"
              ></path>
            </svg>
          </IconButton>
        </AlertDialogTrigger>
        <AlertDialogContentBasic
          className="max-w-[432px]"
          title={`${t("discardChanges")}?`}
          description={`${t("sureWantToGoback")}?`}
          note={`${t("noteSaveChangesWillBeLost")}.`}
        >
          <AlertDialogFooter>
            <Button size="2" onClick={onBack} intent="outline">
              {t("discardChanges")}
            </Button>
            <AlertDialogCancel asChild>
              <Button size="2">{t("continueEditing")}</Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </div>
  );
};
