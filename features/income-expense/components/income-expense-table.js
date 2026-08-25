import React, { useState } from "react";
import { EditIcon, TrashIcon } from "@/components/icons";
import { IconButton, IconButtonLink } from "@/components/ui/icon-button";
import { ExpenseDetailDialog } from "./expense/expense-detail-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { RemarkHoverCard, TextHoverCard } from "@/components/hover-cards";
import { AddEditIncomeExpenseDialog } from "./add-edit-income-expense-dialog";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useToast } from "@/hooks/use-toast";
import {
  useDeleteIncomeExpense,
  useDeletePartyWiseExpense,
} from "@/features/income-expense/queries-mutations";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { Dialog } from "@/components/ui/dialog";
import { useToggle } from "@/hooks/use-toggle";
import {
  IncomeExpenseForm,
  IncomeExpenseDialogContent,
  INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING,
} from "./add-edit-income-expense-form";
import { DialogTrigger } from "@radix-ui/react-dialog";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";
import { isCurrentBusinessArchived } from "@/utils";
import { BodyLg, BodySm } from "@/components/ui/typography";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

function IncomeExpenseTable({
  type = "expense",
  incomeExpenseList,
  incomeExpenseCount,
  paymentMethods,
  isLoading,
  isFetching,
  fetchNextPage,
  isFetchingNextPage,
}) {
  const { t } = useTranslation();
  const [tableContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: incomeExpenseList?.length,
      totalDbRowCount: incomeExpenseCount,
    });

  const typeTitle = t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]);
  return (
    <>
      {incomeExpenseList?.length || isLoading ? (
        <Table
          ref={tableContainerRef}
          onTableContainerScroll={fetchMoreOnBottomReached}
        >
          <TableHeader>
            <TableRow>
              <TableHead>
                {type === "expense" ? t("expNo") : t("incNo")}.
              </TableHead>
              <TableHead>{t("category")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead>{t("paymentMode")}</TableHead>
              <TableHead>{t("totalAmount")}</TableHead>
              <TableHead>{t("remarks")}</TableHead>
              {!isCurrentBusinessArchived() && (
                <TableHead>{t("action")}</TableHead>
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {!isLoading ? (
              incomeExpenseList?.map((expense) => (
                <IncomeExpenseTableRow
                  key={expense.idx}
                  paymentMethods={paymentMethods}
                  expense={expense}
                  type={type}
                  typeTitle={typeTitle}
                />
              ))
            ) : (
              <TableSkeleton col={7} row={20} />
            )}
            {isFetchingNextPage && <TableSkeleton row={5} col={7} />}
          </TableBody>
        </Table>
      ) : (
        <div className="py-8">
          <NoIncomeExpenseEmptyView />
        </div>
      )}
    </>
  );
}

function DeleteOperation({ type, expenseIdx }) {
  const { t } = useTranslation();
  const [deleteIncomeExpenseDialogOpen, setDeleteIncomeExpenseDialogOpen] =
    useState(false);

  const typeTitle = t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]);
  return (
    <AlertDialog
      open={deleteIncomeExpenseDialogOpen}
      onOpenChange={setDeleteIncomeExpenseDialogOpen}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <IconButton
              onClick={(e) => e.stopPropagation()}
              label={`Delete ${typeTitle} Item`}
              intent="ghost"
              className="text-icon-error hover:text-icon-error"
              size="2"
            >
              <TrashIcon />
            </IconButton>
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent title={`Delete ${typeTitle}`} />
      </Tooltip>
      <DeleteIncomeExpenseItem type={type} expenseIdx={expenseIdx} />
    </AlertDialog>
  );
}

const DeleteIncomeExpenseItem = ({ type, expenseIdx, afterSuccess }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const typeTitle = t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]);

  function onDeleteSuccess() {
    toast({
      intent: "successOutline",
      title: t("deletedSuccessfully", { text: typeTitle }),
    });
    afterSuccess();
  }

  const deleteIncomeMutation = useDeleteIncomeExpense({
    onSuccess: onDeleteSuccess,
  });
  const deletePartyWiseExpenseMutation = useDeletePartyWiseExpense({
    onSuccess: onDeleteSuccess,
  });

  const { isPending, mutate } =
    type === "expense" ? deletePartyWiseExpenseMutation : deleteIncomeMutation;

  function deleteExpense() {
    mutate(expenseIdx);
  }

  return (
    <AlertDialogContentBasic
      className="lg:max-w-md"
      title={t("deleteItemFill", { text: typeTitle })}
      description={t("deleteItemConfirmFill", { text: typeTitle })}
    >
      <AlertDialogFooter>
        <AlertDialogCancel asChild>
          <Button intent="outline" size="2">
            {t("cancel")}
          </Button>
        </AlertDialogCancel>
        <ButtonWithLoader
          size="2"
          intent="danger"
          onClick={deleteExpense}
          disabledAndLoading={isPending}
        >
          {t("yesDelete")}
        </ButtonWithLoader>
      </AlertDialogFooter>
    </AlertDialogContentBasic>
  );
};

const IncomeExpenseTableRow = ({
  expense,
  paymentMethods,
  type,
  typeTitle,
  mode,
}) => {
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const isExpense = type === "expense" && isPartyWiseExpenseEnabled;
  const [showExpenseDialog, setShowExpenseDialog] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const openCategoryDialog = () => {
    setShowExpenseDialog(false);
  };
  const currencyFormatter = useCurrencyPositionFormatter();
  const imagesForPreview = expense.images.map((image) => image.image);

  const isPermissionViewIncomeExpense = useStaffPermissionCheck(
    "view_income_expense",
  );

  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  const isPermissionDeleteIncomeExpense = useStaffPermissionCheck(
    "delete_income_expense",
  );
  const title = mode == "Add" ? `Add ${typeTitle}` : `Edit ${typeTitle}`;
  const dialogTitle = isCurrentBusinessArchived()
    ? `Detail of ${typeTitle} #${expense.manual_number || expense.number}`
    : title;

  return (
    <>
      <TableRow
        className="cursor-pointer"
        onClick={() => {
          if (isPermissionViewIncomeExpense) {
            setShowExpenseDialog(true);
          }
          mixpanel.trackViewTransactionDetail(type);
        }}
      >
        <TableCell className="min-w-[80px]">
          <div className="flex flex-col gap-1">
            {expense.manual_number ? expense.manual_number : expense.number}
            <ImageGridWithPreviews images={imagesForPreview} />
          </div>
        </TableCell>
        <TableCell className="max-w-48">
          {expense.category_name ? expense.category_name : TABLE_FALLBACK_TEXT}
          <BodySm>{expense?.party_details?.name || ""}</BodySm>
        </TableCell>
        <TableCell>
          <DateTooltip date={expense.date} />
        </TableCell>
        <TableCell>
          {expense?.from_account_name ? (
            <TextHoverCard text={expense.from_account_name} />
          ) : (
            TABLE_FALLBACK_TEXT
          )}
        </TableCell>
        <TableCell>{currencyFormatter(Number(expense.total_amount))}</TableCell>
        <TableCell className="min-w-[180px]">
          <RemarkHoverCard remark={expense.note || TABLE_FALLBACK_TEXT} />
        </TableCell>
        {!isCurrentBusinessArchived() && (
          <TableCell onClick={(e) => e.stopPropagation()}>
            {isPermissionEditIncomeExpense &&
              (isExpense ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <IconButtonLink
                      intent="ghost"
                      size="2"
                      label="Edit Expense Item"
                      href={`/expense/${expense.idx}`}
                    >
                      <EditIcon />
                    </IconButtonLink>
                  </TooltipTrigger>
                  <TooltipContent title={t("editFill", { text: typeTitle })} />
                </Tooltip>
              ) : (
                <AddEditIncomeExpenseDialog
                  type={type}
                  editMode
                  expenseDetail={expense}
                  paymentMethods={paymentMethods}
                  category={{
                    idx: expense?.category,
                    name: expense?.category_name,
                    type: type,
                  }}
                >
                  <Tooltip>
                    <DialogTrigger asChild>
                      <TooltipTrigger asChild>
                        <IconButton
                          intent="ghost"
                          size="2"
                          label="Edit Expense Item"
                        >
                          <EditIcon />
                        </IconButton>
                      </TooltipTrigger>
                    </DialogTrigger>
                    <TooltipContent
                      title={t("editFill", { text: typeTitle })}
                    />
                  </Tooltip>
                </AddEditIncomeExpenseDialog>
              ))}

            {isPermissionDeleteIncomeExpense && (
              <DeleteOperation type={type} expenseIdx={expense.idx} />
            )}
          </TableCell>
        )}
      </TableRow>

      {isExpense ? (
        <ExpenseDetailDialog
          idx={expense.idx}
          open={showExpenseDialog}
          onOpenChange={setShowExpenseDialog}
        />
      ) : (
        <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
          <IncomeExpenseDialogContent
            hidden={showPrefixDialog}
            type={type}
            title={dialogTitle}
          >
            <IncomeExpenseForm
              editMode
              type={type}
              expenseDetail={expense}
              initialDisableField={
                !isPermissionEditIncomeExpense || isCurrentBusinessArchived()
              }
              category={{
                idx: expense?.category,
                name: expense?.category_name,
                type: type,
              }}
              openCategoryDialog={openCategoryDialog}
              showPrefixDialog={showPrefixDialog}
              togglePrefixDialog={togglePrefixDialog}
              paymentMethods={paymentMethods}
              onSaveExpense={() => {
                setShowExpenseDialog(false);
              }}
            />
          </IncomeExpenseDialogContent>
        </Dialog>
      )}
    </>
  );
};

function NoIncomeExpenseEmptyView() {
  const { t } = useTranslation();
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>{t("noResultsFound")}</EmptyTitle>
        <EmptyDescription>{t("trySearchingForOtherKeywords")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export { IncomeExpenseTable };
