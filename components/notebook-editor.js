import React from "react";
import { useForm } from "react-hook-form";
import TextareaAutosize from "react-textarea-autosize";
import { Button, ButtonWithLoader } from "@/components/ui/button";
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
import {
  useCreateOrUpdateNoteBook,
  useDeleteNotebook,
} from "@/query-mutations/notebook";
import { useRouter } from "next/router";

export function NotebookEditor({
  editMode = false,
  idx,
  title,
  body,
  date = new Date(),
}) {
  const { toast } = useToast();

  const { register, handleSubmit, watch } = useForm({
    defaultValues: { title: title ?? "", body: body ?? "" },
  });

  const dateFormatter = useDateFormatter();
  const router = useRouter();

  const createOrUpdateNotebookMutation = useCreateOrUpdateNoteBook({
    idx: editMode ? idx : null,
    onSuccess: () => {
      toast({
        title: `Note ${editMode ? "updated" : "created"} successfully`,
      });
      router.push("/business-tools/notebook");
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      toast({
        intent: "destructiveOutline",
        title: errorObj || "Something went wrong",
      });
    },
  });
  const deleteNotebookMutation = useDeleteNotebook({
    onSuccess: () => {
      toast({
        title: `Note deleted`,
      });
      router.push("/business-tools/notebook");
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      toast({
        intent: "destructiveOutline",
        title: errorObj || "Something went wrong",
      });
    },
  });

  const form = watch();

  function deleteNotebook() {
    deleteNotebookMutation.mutate(idx);
  }

  function onSubmit(values) {
    const { title, body } = values;

    const trimmedTitle = title.trim();
    const trimmedBody = body.trim();

    if (!trimmedTitle) {
      toast({
        title: "Title is required",
        intent: "destructiveOutline",
      });
      return;
    }
    if (!trimmedBody) {
      toast({
        title: "Description is required",
        intent: "destructiveOutline",
      });
      return;
    }

    createOrUpdateNotebookMutation.mutate(values);
  }

  return (
    <div className="max-w-[800px] mx-auto">
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="flex md:pb-6 pb-4 items-center gap-x-3 justify-between">
          <GoBackButton />
          <div className="flex items-center gap-x-3">
            {editMode && (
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
                      <ButtonWithLoader
                        onClick={() => {
                          deleteNotebook();
                        }}
                        disabledAndLoading={deleteNotebookMutation.isPending}
                        size="2"
                        intent="danger"
                      >
                        Yes, Delete
                      </ButtonWithLoader>
                    </AlertDialogFooter>
                  </AlertDialogContentBasic>
                </AlertDialog>
                <TooltipContent title="Delete Note" />
              </Tooltip>
            )}

            <ButtonWithLoader
              disabled={!form.title || !form.body}
              disabledAndLoading={createOrUpdateNotebookMutation.isPending}
              type="submit"
              size="2"
              iconStart={CheckIcon}
            >
              Save Note
            </ButtonWithLoader>
          </div>
        </div>

        <div>
          <TextareaAutosize
            autoFocus
            id="title"
            placeholder="Enter title of note..."
            className="text-default w-full resize-none appearance-none overflow-hidden bg-transparent focus:outline-none text-24 font-bold placeholder:text-default-tertiary "
            {...register("title")}
            maxLength="300"
          />

          <BodySm className="text-default-tertiary mt-2.5 mb-8 flex items-center gap-x-1.5">
            <CalendarIcon />
            {dateFormatter(date)}
          </BodySm>

          <TextareaAutosize
            id="body"
            placeholder="Type here to write your note..."
            className="text-default w-full resize-none appearance-none overflow-hidden bg-transparent focus:outline-none text-16 font-normal placeholder:text-default-tertiary "
            {...register("body")}
          />
        </div>
      </form>
    </div>
  );
}
