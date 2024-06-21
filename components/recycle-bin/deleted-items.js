import React, { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "../ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { formatDate } from "@/utils";
import { HeaderSection } from "./header-section";
import Avatar from "../avatar";
import { BodySm } from "../ui/typography";
import { TableActionWrapper } from "./table-actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import { Button, ButtonWithLoader } from "../ui/button";
import { IconButton } from "../ui/icon-button";
import { CycleIcon, TrashIcon } from "../icons";
import {
  useDeleteItemPermanently,
  useDeletedItems,
  useRestoreItem,
} from "@/query-mutations/inventory";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { RecycleBinEmptySection } from "./empty-section";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useToast } from "@/hooks/use-toast";

export const DeletedItems = () => {
  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useDeletedItems();

  const itemsCount = data?.pages?.[0]?.count ?? 0;
  const itemsData = data?.pages.flatMap((page) => page.results);

  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: itemsData?.length,
      totalDbRowCount: itemsCount,
    });

  return (
    <>
      <HeaderSection title="Items" count={itemsCount ?? 0}>
        {itemsCount > 0 && (
          <DeleteAllItemDialog idxs={itemsData?.map((item) => item.idx)} />
        )}
      </HeaderSection>
      <div>
        {!isLoading && itemsCount === 0 ? (
          <RecycleBinEmptySection />
        ) : (
          <Table
            ref={tableContainerRef}
            containerClassName="max-h-[450px] overflow-y-auto"
            onTableContainerScroll={fetchMoreOnBottomReached}
          >
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Deleted Date</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                itemsData?.map((item) => <ItemRow item={item} key={item.idx} />)
              )}
              {isFetchingNextPage && <TableSkeleton col={3} />}
            </TableBody>
          </Table>
        )}
      </div>
    </>
  );
};

const DeleteAllItemDialog = ({ idxs }) => {
  const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false);
  const { toast } = useToast();

  const deleteMutation = useDeleteItemPermanently(
    { item_ids: idxs },
    {
      onSuccess: (response) => {
        const message = response?.detail;
        toast({ title: message, intent: "successOutline" });
        setShowDeleteAllDialog(false);
      },
      onError: (error) => {
        const message = error?.response?.detail;
        toast({
          title: "Unable to Delete",
          description: message || "Items can't be deleted",
          intent: "destructiveOutline",
        });
      },
    }
  );
  return (
    <AlertDialog
      open={showDeleteAllDialog}
      onOpenChange={setShowDeleteAllDialog}
    >
      <AlertDialogTrigger asChild>
        <Button
          //intent error needed
          intent="secondaryAccentBordered"
          iconStart={TrashIcon}
          className="bg-transparent hover:bg-transparent active:bg-transparent"
          size="2"
          disabled={idxs?.length === 0}
        >
          Delete All Permanently
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-[420px]"
        title="Delete All Permanently?"
        description="Are you sure you want to delete all items permanently? This will delete all the related data."
        note="Note: Once this is done data cannot be recovered"
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
            size="2"
            intent="outline"
            className="text-error"
          >
            Yes, Delete
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button size="2" intent="danger">
              No, Keep
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

const ItemRow = ({ item }) => {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  return (
    <TableRow>
      <TableCell>
        <div className="flex gap-3 items-center">
          <Avatar
            size="1"
            src={item?.image_1 || item?.image_2 || item?.image_3}
            alt={`Picture of ${item?.name}`}
            fallback={item?.name.slice(0, 1)}
          />
          <BodySm className="max-w-32 truncate text-default">
            {item?.name || TABLE_FALLBACK_TEXT}
          </BodySm>
        </div>
      </TableCell>
      <TableCell>
        <Tooltip>
          <TooltipTrigger>{formatDate(item?.deleted_on)}</TooltipTrigger>
          <TooltipContent
            title={formatDate(item?.deleted_on, "dd MMM yyyy h:mm a")}
          />
        </Tooltip>
      </TableCell>
      <TableCell>
        <TableActionWrapper>
          <AlertDialog
            open={showRestoreDialog}
            onOpenChange={setShowRestoreDialog}
          >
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
            <RestoreDialogContent
              idx={item?.idx}
              onSuccess={() => setShowRestoreDialog(false)}
            />
          </AlertDialog>
          <AlertDialog
            open={showDeleteDialog}
            onOpenChange={setShowDeleteDialog}
          >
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
            </Tooltip>
            <DeleteDialogContent
              idx={item?.idx}
              onSuccess={() => setShowDeleteDialog(false)}
            />
          </AlertDialog>
        </TableActionWrapper>
      </TableCell>
    </TableRow>
  );
};

const RestoreDialogContent = ({ idx, onSuccess }) => {
  const { toast } = useToast();
  const restoreMutation = useRestoreItem(idx, {
    onSuccess: (response) => {
      const message = response?.detail;
      toast({ title: message, intent: "successOutline" });
      onSuccess();
    },
    onError: (error) => {
      const message = error?.response?.detail;
      toast({
        title: "Unable to Restore",
        description: message || "Item can't be restored",
        intent: "destructiveOutline",
      });
    },
  });
  return (
    <AlertDialogContentBasic
      className="max-w-[420px]"
      title="Restore Item?"
      description="Are you sure you want to restore this item?"
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            Cancel
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          disabledAndLoading={restoreMutation.isPending}
          onClick={() => restoreMutation.mutate()}
          size="2"
        >
          Yes, Restore
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

const DeleteDialogContent = ({ idx, onSuccess }) => {
  const { toast } = useToast();
  const deleteMutation = useDeleteItemPermanently(
    { item_ids: [idx] },
    {
      onSuccess: (response) => {
        const message = response?.detail;
        toast({ title: message, intent: "successOutline" });
        onSuccess();
      },
      onError: (error) => {
        const message = error?.response?.detail;
        toast({
          title: "Unable to Delete",
          description: message || "Item can't be deleted",
          intent: "destructiveOutline",
        });
      },
    }
  );
  return (
    <AlertDialogContentBasic
      className="max-w-[420px]"
      title="Delete Forever?"
      description="Are you sure you want to delete this item from your Recycle bin? This will delete all the related transaction."
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button size="2" intent="outline">
            No, Keep
          </Button>
        </AlertDialogCancel>
        <AlertDialogAction asChild>
          <ButtonWithLoader
            disabledAndLoading={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate()}
            size="2"
            intent="danger"
          >
            Yes, Delete
          </ButtonWithLoader>
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};
