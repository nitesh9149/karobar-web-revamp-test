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
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { CycleIcon, TrashIcon } from "../icons";
import { IconButton } from "../ui/icon-button";

const TableRestoreAction = ({ title = "Restore Item?", description }) => {
  return (
    <div>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button
            size="2"
            intent="plain"
            className="!px-3"
            iconStart={CycleIcon}
          >
            Restore
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContentBasic
          className="max-w-[420px]"
          title={title}
          description={description}
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                Cancel
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button size="2">Yes, Restore</Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </div>
  );
};

const TableDeleteAction = ({ title = "Delete Forever?", description }) => {
  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Permanently?" />
        <AlertDialogContentBasic
          className="max-w-[420px]"
          title={title}
          description={description}
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                No, Keep
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button size="2" intent="danger">
                Yes, Delete
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </Tooltip>
    </AlertDialog>
  );
};

const TableActionWrapper = ({ children }) => {
  return <div className="flex gap-1 items-center">{children}</div>;
};

export { TableActionWrapper, TableRestoreAction, TableDeleteAction };
