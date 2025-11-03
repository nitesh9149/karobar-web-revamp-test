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
import { useTranslation } from "@/lib/next-i18next";

export function ItemOperationDropdown({ item, type = "detailAction" }) {
  const {
    dialogOpen,
    dropdownOpen,
    setDropdownOpen,
    handleDialogItemOpenChange,
  } = useDialogWithDropdown();
  const { t } = useTranslation();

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
        title: message || t("itemMovedToRecycleBin"),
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
          title: message || t("somethingWentWrong"),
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

  if (
    !isPermissionEditItem &&
    !isPermissionDeleteItem &&
    item?.item_type === "service"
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
              <TooltipContent title="moreActions" />
            </Tooltip>
          ) : isPermissionCreateStock ? (
            <Button size="2" iconEnd={ChevronDown}>
              {t("adjustStock")}
            </Button>
          ) : null}
        </DropdownMenuTrigger>
        <DropdownMenuContent hidden={dialogOpen}>
          {type === "tableAction" &&
            item?.item_type === "product" &&
            isPermissionCreateStock && (
              <DropdownMenuLabel>{t("adjustStock")}</DropdownMenuLabel>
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
                    {t("addStock")}
                  </DropdownMenuItem>
                </DialogTrigger>
                <StockDialogContent title="addStock">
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
                    {t("reduceStock")}
                  </DropdownMenuItem>
                </DialogTrigger>

                <StockDialogContent title="reduceStock">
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
                  <DropdownMenuLabel>{t("actions")}</DropdownMenuLabel>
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
                        {t("editItem")}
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
                          {t("deleteItem")}
                        </DropdownMenuItem>
                      </AlertDialogTrigger>

                      <AlertDialogContentBasic
                        title={`${t("deleteItem")}?`}
                        description="itemDeleteConfirm"
                        className="max-w-[432px]"
                      >
                        <AlertDialogFooter>
                          <AlertDialogCancel asChild>
                            <Button size="2" intent="outline">
                              {t("noKeep")}
                            </Button>
                          </AlertDialogCancel>
                          <ButtonWithLoader
                            disabledAndLoading={deleteItemMutation.isPending}
                            onClick={() => deleteItemMutation.mutate(item.idx)}
                            size="2"
                            intent="secondary"
                          >
                            {t("yesDelete")}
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
  const { t } = useTranslation();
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
      toast({ title: message || t("itemMovedToRecycleBin") });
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
          title: message || t("somethingWentWrong"),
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
            size="2"
            intent="outline"
            className="flex-shrink-0"
            iconStart={EditItemIcon}
          >
            {t("manageItem")}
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
                {t("editItem")}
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
                  {t("deleteItem")}
                </DropdownMenuItem>
              </AlertDialogTrigger>

              <AlertDialogContentBasic
                title={`${t("deleteItem")}?`}
                description={t("itemDeleteConfirm")}
                className="max-w-[432px]"
              >
                <AlertDialogFooter>
                  <AlertDialogCancel asChild>
                    <Button size="2" intent="outline">
                      {t("noKeep")}
                    </Button>
                  </AlertDialogCancel>
                  <ButtonWithLoader
                    size="2"
                    intent="secondary"
                    disabledAndLoading={deleteItemMutation.isPending}
                    onClick={() => deleteItemMutation.mutate(item.idx)}
                  >
                    {t("yesDelete")}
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
