import React from "react";
import { useForm } from "react-hook-form";
import TextareaAutosize from "react-textarea-autosize";
import { Button } from "@/components/ui/button";
import { GoBackButton } from "./ui/go-back-button";
import { IconButton } from "./ui/icon-button";
import { CalendarIcon, CheckIcon, TrashIconRed } from "./icons";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { BodySm } from "./ui/typography";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "./ui/alert-dialog";

export function NotebookEditor({ editMode = false, id, title, description }) {
  const { toast } = useToast();
  const { register, handleSubmit } = useForm({
    defaultValues: { title: title ?? "", description: description ?? "" },
  });

  const dateFormatter = useDateFormatter();

  function onSubmit(values) {
    const { title, description } = values;

    if (!title) {
      toast({
        title: "title is required",
        intent: "destructiveOutline",
      });
    }

    toast({
      title: "Submitted Successfully",
    });
  }

  return (
    <div className="max-w-[800px] mx-auto">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex md:pb-6 pb-4 items-center gap-x-3 justify-between">
          <GoBackButton />
          <div className="flex items-center gap-x-3">
            <Tooltip>
              <AlertDialog>
                <TooltipTrigger asChild>
                  <AlertDialogTrigger asChild>
                    <IconButton intent="neutralOutline">
                      <TrashIconRed />
                    </IconButton>
                  </AlertDialogTrigger>
                </TooltipTrigger>
                <AlertDialogContentBasic
                  title="Delete Note?"
                  className="max-w-md"
                  description="Are you sure you want to delete this note from notebook?"
                >
                  <AlertDialogFooter>
                    <AlertDialogCancel asChild>
                      <Button size="2" intent="outline">
                        No, Keep
                      </Button>
                    </AlertDialogCancel>
                    <Button size="2" intent="danger">
                      Yes, Delete
                    </Button>
                  </AlertDialogFooter>
                </AlertDialogContentBasic>
              </AlertDialog>
              <TooltipContent title="Delete Note" />
            </Tooltip>

            <Button type="submit" size="2" iconStart={CheckIcon}>
              Save Note
            </Button>
          </div>
        </div>

        <div>
          <TextareaAutosize
            autoFocus
            id="title"
            placeholder="Enter title of note..."
            className="text-default w-full resize-none appearance-none overflow-hidden bg-transparent focus:outline-none text-24 font-bold placeholder:text-default-tertiary "
            {...register("title")}
          />

          <BodySm className="text-default-tertiary mt-2.5 mb-8 flex items-center gap-x-1.5">
            <CalendarIcon />
            {dateFormatter(new Date())}
          </BodySm>

          <TextareaAutosize
            id="description"
            placeholder="Type here to write your note..."
            className="text-default w-full resize-none appearance-none overflow-hidden bg-transparent focus:outline-none text-16 font-normal placeholder:text-default-tertiary "
            {...register("description")}
          />
        </div>
      </form>
    </div>
  );
}
