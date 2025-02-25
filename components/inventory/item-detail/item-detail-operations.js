"use client";

import {
  AddStockIcon,
  ChevronDown,
  EditIcon,
  EditItemIcon,
  ReduceStockIcon,
  ShareIcon,
  TrashIcon,
  VerticalDotIcon,
} from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  BatchStockForm,
  SerialAddStock,
  SerialReduceStock,
  SerialStockDialogContent,
  StockDialogContent,
  StockForm,
} from "./stock-form-dialog";
import { useDialogWithDropdown } from "@/hooks/use-dialog-with-dropdown";
import { useState } from "react";
import { useDeleteInventoryItem } from "@/query-mutations/inventory";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";
import {
  AddSerialNumberDialogContent,
  AddSerialNumberForm,
} from "../add-serial-number-form";
import Link from "next/link";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";

export function ItemOperationDropdown({ item, type = "detailAction" }) {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  const [isAddStockDialogOpen, setAddStockDialogOpen] = useState(false);
  const [isReduceStockDialogOpen, setReduceStockDialogOpen] = useState(false);

  function handleDropdownMenuItemSelect(event) {
    event.preventDefault();
  }
  const { toast } = useToast();
  const [openDeleteItem, setOpenDeleteItem] = useState(false);

  const deleteItemMutation = useDeleteInventoryItem({
    onSuccess: (response) => {
      const message = response?.detail;
      toast({
        title: message || "Item moved to recycle bin successfully.",
      });
      setOpenDeleteItem(false);
    },
    onError: ({ response }) => {
      const message =
        response?.data?.non_field_errors?.[0] ??
        response?.data?.field_errors?.[0] ??
        response?.data?.detail;

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  const isPermissionEditItem = useStaffPermissionCheck("edit_item");

  const isPermissionDeleteItem = useStaffPermissionCheck("delete_item");

  const isPermissionCreateStock = useStaffPermissionCheck("create_adjustments");

  if (
    !isPermissionEditItem &&
    !isPermissionDeleteItem &&
    !isPermissionCreateStock
  )
    return null;

  // if (!isPermissionEditItem && !isPermissionDeleteItem) {
  //   type = null;
  // }

  // if service type then no stock
  if (type === "detailAction" && item?.item_type === "service") return null;

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          {type === "tableAction" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <IconButton
                    label="More Action"
                    intent="neutralSoft"
                    className="bg-transparent"
                  >
                    <VerticalDotIcon />
                  </IconButton>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent title="More Actions" />
            </Tooltip>
          ) : isPermissionCreateStock ? (
            <Button
              iconEnd={ChevronDown}
              // className="flex-shrink-0"
              size="2"
            >
              Adjust Stock
            </Button>
          ) : null}
        </DropdownMenuTrigger>
        <DropdownMenuContent hidden={dialogOpen}>
          {type === "tableAction" &&
            item?.item_type === "product" &&
            isPermissionCreateStock && (
              <DropdownMenuLabel>Adjust Stock</DropdownMenuLabel>
            )}
          {item?.item_type === "product" && isPermissionCreateStock && (
            <>
              <Dialog
                open={isAddStockDialogOpen}
                onOpenChange={() => {
                  setAddStockDialogOpen(!isAddStockDialogOpen);
                  handleDialogItemOpenChange(!isAddStockDialogOpen);
                }}
              >
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                    <DropdownMenuIcon>
                      <AddStockIcon />
                    </DropdownMenuIcon>
                    Add Stock
                  </DropdownMenuItem>
                </DialogTrigger>
                <StockDialogContent title="Add Stock">
                  <StockForm
                    type="add"
                    item={item}
                    onClose={() => {
                      handleDialogItemOpenChange(false);
                      setAddStockDialogOpen(false);
                    }}
                  />
                </StockDialogContent>
              </Dialog>
              <Dialog
                open={isReduceStockDialogOpen}
                onOpenChange={() => {
                  setReduceStockDialogOpen(!isReduceStockDialogOpen);
                  handleDialogItemOpenChange(!isReduceStockDialogOpen);
                }}
              >
                <DialogTrigger asChild>
                  <DropdownMenuItem
                    intent="secondary"
                    onSelect={handleDropdownMenuItemSelect}
                  >
                    <DropdownMenuIcon>
                      <ReduceStockIcon />
                    </DropdownMenuIcon>
                    Reduce Stock
                  </DropdownMenuItem>
                </DialogTrigger>

                <StockDialogContent title="Reduce Stock">
                  <StockForm
                    type="reduce"
                    item={item}
                    onClose={() => {
                      handleDialogItemOpenChange(false);
                      setReduceStockDialogOpen(false);
                    }}
                  />
                </StockDialogContent>
              </Dialog>
              {type === "tableAction" &&
                (isPermissionEditItem || isPermissionDeleteItem) && (
                  <DropdownMenuSeparator />
                )}
            </>
          )}
          {/* {item?.tracking_type === "batch" && (
            <>
              <Dialog
                open={isAddBatchDialogOpen}
                onOpenChange={() => {
                  setAddBatchDialogOpen(!isAddBatchDialogOpen);
                  handleDialogItemOpenChange(!isAddBatchDialogOpen);
                }}
              >
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                    <DropdownMenuIcon>
                      <AddStockIcon />
                    </DropdownMenuIcon>
                    Add Stock
                  </DropdownMenuItem>
                </DialogTrigger>
                <StockDialogContent title="Add Stock">
                  <BatchStockForm
                    type="add"
                    itemId={item?.idx}
                    currentStock={item?.openingStock || 1}
                    onClose={() => {
                      setAddBatchDialogOpen(!isAddBatchDialogOpen);
                      handleDialogItemOpenChange(!isAddBatchDialogOpen);
                    }}
                  />
                </StockDialogContent>
              </Dialog>
              <Dialog
                open={isReduceBatchDialogOpen}
                itemId={item?.idx}
                currentStock={item?.openingStock || 1}
                onOpenChange={() => {
                  setReduceBatchDialogOpen(!isReduceBatchDialogOpen);
                  handleDialogItemOpenChange(!isReduceBatchDialogOpen);
                }}
              >
                <DialogTrigger asChild>
                  <DropdownMenuItem
                    intent="secondary"
                    onSelect={handleDropdownMenuItemSelect}
                  >
                    <DropdownMenuIcon>
                      <ReduceStockIcon />
                    </DropdownMenuIcon>
                    Reduce Stock
                  </DropdownMenuItem>
                </DialogTrigger>
                <StockDialogContent title="Reduce Stock">
                  <BatchStockForm
                    type="reduce"
                    itemId={item?.idx}
                    onClose={() => {
                      setReduceBatchDialogOpen(!isReduceBatchDialogOpen);
                      handleDialogItemOpenChange(!isReduceBatchDialogOpen);
                    }}
                  />
                </StockDialogContent>
              </Dialog>
            </>
          )}
          {item?.tracking_type === "serial" && (
            <>
              <Dialog
                open={isAddSerialDialogOpen}
                onOpenChange={() => {
                  setAddSerialDialogOpen(!isAddSerialDialogOpen);
                  handleDialogItemOpenChange(!isAddSerialDialogOpen);
                }}
              >
                <DialogTrigger asChild>
                  <DropdownMenuItem onSelect={handleDropdownMenuItemSelect}>
                    <DropdownMenuIcon>
                      <AddStockIcon />
                    </DropdownMenuIcon>
                    Add Stock
                  </DropdownMenuItem>
                </DialogTrigger>
                <AddSerialNumberDialogContent title="Add Stock">
                  <AddSerialNumberForm
                    mode="adjust"
                    onClose={() => {
                      setAddSerialDialogOpen(!isAddSerialDialogOpen);
                      handleDialogItemOpenChange(!isAddSerialDialogOpen);
                    }}
                  />
                </AddSerialNumberDialogContent>
              </Dialog>
              <Dialog
                open={isReduceSerialDialogOpen}
                onOpenChange={() => {
                  setReduceSerialDialogOpen(!isReduceSerialDialogOpen);
                  handleDialogItemOpenChange(!isReduceSerialDialogOpen);
                }}
              >
                <DialogTrigger asChild>
                  <DropdownMenuItem
                    intent="secondary"
                    onSelect={handleDropdownMenuItemSelect}
                  >
                    <DropdownMenuIcon>
                      <ReduceStockIcon />
                    </DropdownMenuIcon>
                    Reduce Stock
                  </DropdownMenuItem>
                </DialogTrigger>
                <SerialStockDialogContent title="Reduce Stock">
                  <SerialReduceStock
                    item={item}
                    onClose={() => {
                      setReduceSerialDialogOpen(!isReduceSerialDialogOpen);
                      handleDialogItemOpenChange(!isReduceSerialDialogOpen);
                    }}
                  />
                </SerialStockDialogContent>
              </Dialog>
            </>
          )} */}
          {type === "tableAction" &&
            (isPermissionEditItem || isPermissionDeleteItem) && (
              <>
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Actions</DropdownMenuLabel>
                  {isPermissionEditItem && (
                    <Link
                      href={`/inventory/${item?.idx}/edit`}
                      onClick={() =>
                        mixpanel.trackViewItemAction({ edit: true })
                      }
                    >
                      <DropdownMenuItem>
                        <DropdownMenuIcon>
                          <EditIcon />
                        </DropdownMenuIcon>
                        Edit Item
                      </DropdownMenuItem>
                    </Link>
                  )}
                  {isPermissionDeleteItem && (
                    <AlertDialog
                      open={openDeleteItem}
                      onOpenChange={() => {
                        setOpenDeleteItem(!openDeleteItem);
                        handleDialogItemOpenChange(!openDeleteItem);
                      }}
                    >
                      <AlertDialogTrigger asChild>
                        <DropdownMenuItem
                          intent="error"
                          onSelect={(e) => {
                            e.preventDefault();
                            mixpanel.trackViewItemAction({
                              deleteAction: true,
                            });
                          }}
                        >
                          <DropdownMenuIcon>
                            <TrashIcon />
                          </DropdownMenuIcon>
                          Delete Item
                        </DropdownMenuItem>
                      </AlertDialogTrigger>

                      <AlertDialogContentBasic
                        title="Delete Item?"
                        description="Are you sure you want to delete this item? It will not be available in the inventory section after it is deleted."
                        className="max-w-[432px]"
                      >
                        <AlertDialogFooter>
                          <AlertDialogCancel asChild>
                            <Button size="2" intent="outline">
                              No, Keep
                            </Button>
                          </AlertDialogCancel>
                          <ButtonWithLoader
                            disabledAndLoading={deleteItemMutation.isPending}
                            onClick={() => deleteItemMutation.mutate(item.idx)}
                            size="2"
                            intent="secondary"
                          >
                            Yes, Delete
                          </ButtonWithLoader>
                        </AlertDialogFooter>
                      </AlertDialogContentBasic>
                    </AlertDialog>
                  )}
                </DropdownMenuGroup>
              </>
            )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

export function ItemActionDropdown({ item }) {
  const { toast } = useToast();
  const {
    dropdownOpen,
    setDropdownOpen,
    dialogOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();

  function handleDropdownMenuItemSelect(event) {
    event.preventDefault();
  }
  const [isDeleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const router = useRouter();

  const deleteItemMutation = useDeleteInventoryItem({
    onSuccess: (response) => {
      const message = response?.detail;
      toast({
        title: message || "Item moved to recycle bin successfully.",
      });
      setDeleteDialogOpen(false);
      router.push("/inventory/item-detail");
    },
    onError: ({ response }) => {
      const message =
        response?.data?.non_field_errors?.[0] ??
        response?.data?.field_errors?.[0] ??
        response?.data?.detail;

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  const isPermissionEditItem = useStaffPermissionCheck("edit_item");

  const isPermissionDeleteItem = useStaffPermissionCheck("delete_item");

  if (!isPermissionEditItem && !isPermissionDeleteItem) return;

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          {/* <IconButton intent="neutralOutline">
            <VerticalDotIcon />
          </IconButton> */}
          <Button
            className="flex-shrink-0"
            size="2"
            intent="outline"
            iconStart={EditItemIcon}
          >
            Manage Item
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent hidden={dialogOpen}>
          {isPermissionEditItem && (
            <Link
              href={`/inventory/${item?.idx}/edit`}
              onClick={() => {
                mixpanel.trackViewItemAction({ edit: true });
              }}
            >
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <EditIcon />
                </DropdownMenuIcon>
                Edit Item
              </DropdownMenuItem>
            </Link>
          )}
          {/* <DropdownMenuSeparator /> */}
          {isPermissionDeleteItem && (
            <AlertDialog
              open={isDeleteDialogOpen}
              onOpenChange={() => {
                setDeleteDialogOpen(!isDeleteDialogOpen);
                handleDialogItemOpenChange(!isDeleteDialogOpen);
              }}
            >
              <AlertDialogTrigger asChild>
                <DropdownMenuItem
                  intent="error"
                  onSelect={(e) => {
                    handleDropdownMenuItemSelect(e);
                    mixpanel.trackViewItemAction({ deleteAction: true });
                  }}
                >
                  <DropdownMenuIcon>
                    <TrashIcon />
                  </DropdownMenuIcon>
                  Delete Item
                </DropdownMenuItem>
              </AlertDialogTrigger>

              <AlertDialogContentBasic
                title="Delete Item?"
                description="Are you sure you want to delete this item? It will not be available in the inventory section after it is deleted."
                className="max-w-[432px]"
              >
                <AlertDialogFooter>
                  <AlertDialogCancel asChild>
                    <Button size="2" intent="outline">
                      No, Keep
                    </Button>
                  </AlertDialogCancel>
                  <ButtonWithLoader
                    disabledAndLoading={deleteItemMutation.isPending}
                    onClick={() => deleteItemMutation.mutate(item.idx)}
                    size="2"
                    intent="secondary"
                  >
                    Yes, Delete
                  </ButtonWithLoader>
                </AlertDialogFooter>
              </AlertDialogContentBasic>
            </AlertDialog>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}
