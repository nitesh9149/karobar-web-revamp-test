"use client";
import { EditIcon, TrashIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/router";
import { useDeleteSales } from "@/query-mutations/sales";
import { useToast } from "@/hooks/use-toast";
function SalesTableActions({ children, idx }) {
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const { isPending, mutate } = useDeleteSales({
    onSuccess() {
      toast({
        intent: "successOutline",
        title: `Sales deleted successfully!`,
      });
      setOpenDeleteModal(false);
    },
  });

  function deleteSales() {
    mutate(idx);
  }
  return (
    <>
      <DropdownMenu>
        <Tooltip>
          <DropdownMenuTrigger asChild>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
          </DropdownMenuTrigger>
          <TooltipContent title="More Actions" />
        </Tooltip>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => router.push("/sales-invoices/" + idx)}
          >
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit Sales
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              setOpenDeleteModal(true);
            }}
            intent="error"
          >
            <DropdownMenuIcon>
              <TrashIcon />
            </DropdownMenuIcon>
            Delete Sales
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog
        open={openDeleteModal}
        onOpenChange={() => {
          setOpenDeleteModal(false);
        }}
      >
        <AlertDialogContentBasic
          title="Delete Sales Invoice?"
          description="Are you sure you want to delete this transaction? The transaction
          cannot be recovered once it has been deleted."
          className="max-w-[432px]"
        >
          <AlertDialogFooter>
            <ButtonWithLoader
              disabledAndLoading={isPending}
              onClick={deleteSales}
              size="2"
              intent="outline"
            >
              Yes, Delete
            </ButtonWithLoader>
            <AlertDialogCancel asChild>
              <Button size="2" intent="danger">
                Cancel
              </Button>
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </>
  );
}

export { SalesTableActions };
