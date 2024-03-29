import React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { TrashIcon } from "../icons";

export const DeleteAllDialog = () => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          //intent error needed
          intent="secondaryAccentBordered"
          iconStart={TrashIcon}
          className="bg-transparent hover:bg-transparent active:bg-transparent"
          size="2"
        >
          Delete All Permanently
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-[420px]"
        title="Delete All Permanently?"
        description="Are you sure you want to delete all parties data permanently? This will delete all the related transaction."
        note="Note: Once this is done data cannot be recovered"
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline" className="text-error">
              Yes, Delete
            </Button>
          </AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button size="2" intent="danger">
              No, Keep
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};
