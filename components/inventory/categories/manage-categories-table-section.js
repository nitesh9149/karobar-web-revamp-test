import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { useState } from "react";
import { SearchInput } from "@/components/ui/input";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { useDebounce } from "@/hooks/use-debounce";
import { TextHoverCard } from "@/components/hover-cards";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useDeleteInventoryCategory } from "@/query-mutations/inventory-categories";
import { AddCategoryDialog } from "./add-category-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { LockIcon, TrashIcon } from "@/components/icons";
import { useToast } from "@/hooks/use-toast";
import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { debounceMixpanelTracking } from "@/utils";

const debouncedTrackSearchCategory = debounceMixpanelTracking(({ value }) => {
  // value must be defined in order to emit a search event
  if (value) {
    mixpanel.trackSearchCategory({ itemCategory: true });
  }
});

export function CategoriesTableSection() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search);
  const { data, isLoading } = useAllInventoryCategories({
    search: debouncedSearch,
  });

  const categoriesList = data || [];

  const isPermissionDeleteItemCategory = useStaffPermissionCheck(
    "edit_delete_item_category"
  );

  return (
    <>
      <div className="pt-4">
        <div className="w-full">
          <SearchInput
            size="slim"
            value={search}
            onValueChange={(value) => {
              setSearch(value);
              debouncedTrackSearchCategory({ value });
            }}
            placeholder="Search category..."
          />
        </div>
      </div>
      <div className="w-full mt-4">
        {isLoading || categoriesList?.length > 0 ? (
          <Table containerClassName="max-h-[450px]">
            <TableHeader>
              <TableRow>
                <TableHead>Category Name</TableHead>
                <TableHead>Total Items</TableHead>
                <TableHead action>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                categoriesList.map(({ idx, name, total_items }) => {
                  return (
                    <TableRow key={idx}>
                      <TableCell>
                        {name ? (
                          <TextHoverCard className="break-all" text={name} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell>{total_items}</TableCell>
                      <TableCell action>
                        {name === "General" ? (
                          <IconButton label="General Category" intent="ghost">
                            <LockIcon />
                          </IconButton>
                        ) : (
                          <div className="flex">
                            {isPermissionDeleteItemCategory && (
                              <AddCategoryDialog
                                isEditMode={true}
                                category={{ idx, name, total_items }}
                              />
                            )}
                            {isPermissionDeleteItemCategory && (
                              <DeleteCategoryDialog
                                idx={idx}
                                totalItems={total_items}
                              />
                            )}
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        ) : (
          <CategoriesEmptySection />
        )}
      </div>
    </>
  );
}

function DeleteCategoryDialog({ idx, totalItems }) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const { toast } = useToast();
  const { mutate, isPending } = useDeleteInventoryCategory({
    onSuccess: () => {
      toast({
        title: "Inventory category deleted successfully",
      });
      setShowDeleteDialog(false);
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error.response.data.detail,
      });
    },
  });

  function deleteCategory() {
    mutate(idx);
  }
  return (
    <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              intent="ghost"
              className="text-icon-error hover:text-icon-error hover:bg-surface-error-hover"
              label="Category Delete Button"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title="Delete Category" />
      </Tooltip>

      <AlertDialogContentBasic
        title={
          totalItems ? "Cannot Delete This Category" : "Delete Item Category?"
        }
        description={
          totalItems
            ? "This category cannot be deleted as it still contains items. Please remove all items from this category before attempting to delete it."
            : "Are you sure you want to delete this item category? This action cannot be undone."
        }
        className="max-w-[432px]"
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {totalItems ? "Okay, Got It" : "No, Keep"}
            </Button>
          </AlertDialogCancel>
          {!totalItems && (
            <ButtonWithLoader
              onClick={deleteCategory}
              disabledAndLoading={isPending}
              size="2"
              intent="secondary"
            >
              Yes, Delete
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

function CategoriesEmptySection() {
  return (
    <div className="h-full grid place-content-center">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/empty-list.webp"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader className="max-w-[400px] px-3">
          <EmptyTitle>No Category Found</EmptyTitle>
          <EmptyDescription>
            Please search different category name or create new category.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
