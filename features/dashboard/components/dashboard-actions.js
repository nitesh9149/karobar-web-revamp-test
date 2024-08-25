import { EyeIcon, PlusIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBusinessStore } from "@/stores/business";
import { Fragment } from "react";
import { useAmountVisibility } from "../context/amount-visibility";
import { AddTransactionDropdownMenu } from "@/components/add-transaction-dropdown-menu";
import { AddEditIncomeExpenseDialog } from "@/features/income-expense/components/add-edit-income-expense-dialog";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";

function DashboardPageActions() {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  return (
    <PageActions className="flex-row sm:ml-0 md:ml-auto">
      <ToggleAmountVisibilityButton />

      {isPersonalFinance ? (
        <Fragment>
          <AddEditIncomeExpenseDialogWrapper type="expense">
            <Button size="2" intent="secondary" iconStart={PlusIcon}>
              Add Expense
            </Button>
          </AddEditIncomeExpenseDialogWrapper>
          <AddEditIncomeExpenseDialogWrapper type="income">
            <Button size="2" iconStart={PlusIcon}>
              Add Income
            </Button>
          </AddEditIncomeExpenseDialogWrapper>
        </Fragment>
      ) : (
        <Fragment>
          <ButtonLink
            href="/sales-invoices/create-sales"
            size="2"
            iconStart={PlusIcon}
          >
            Add Sales
          </ButtonLink>
          <ButtonLink
            href="/sales-invoices/create-sales"
            intent="blue"
            size="2"
            iconStart={PlusIcon}
          >
            Add Purchase
          </ButtonLink>
        </Fragment>
      )}

      <AddTransactionDropdownMenu
        hideExpense={isPersonalFinance}
        hideIncome={isPersonalFinance}
        hideSales={!isPersonalFinance}
        hidePurchase={!isPersonalFinance}
      >
        <Button size="2" intent="outline" iconStart={UnfoldIcon}>
          Add More
        </Button>
      </AddTransactionDropdownMenu>
    </PageActions>
  );
}

function AddEditIncomeExpenseDialogWrapper({ type, children }) {
  const {
    isFetching: isSerialFetching,
    isLoading: isSerialLoading,
    data: serialNumbers,
  } = useSerialNumbers();
  const { data: paymentAccounts } = usePaymentAccounts();
  const prevSerialNumber = useIncrementSerialNumber({
    type,
    data: serialNumbers,
  });
  return (
    <AddEditIncomeExpenseDialog
      type={type}
      isSerialLoading={isSerialFetching || isSerialLoading}
      paymentMethods={paymentAccounts}
      prevSerialNumber={prevSerialNumber}
    >
      {children}
    </AddEditIncomeExpenseDialog>
  );
}

function ToggleAmountVisibilityButton() {
  const { amountVisibility, toggleAmountVisibility } = useAmountVisibility();
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <IconButton onClick={toggleAmountVisibility} intent="neutralOutline">
          {amountVisibility ? (
            <EyeIcon />
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
            >
              <mask
                id="mask0_7131_5300"
                style={{ maskType: "alpha" }}
                width="16"
                height="16"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
              </mask>
              <g mask="url(#mask0_7131_5300)">
                <path
                  fill="currentColor"
                  d="M10.117 5.55c.322.322.558.689.708 1.1.15.411.203.833.158 1.267a.565.565 0 01-.183.425.606.606 0 01-.433.175.579.579 0 01-.425-.175.579.579 0 01-.175-.425 1.624 1.624 0 00-.05-.834A1.72 1.72 0 009.3 6.4a1.891 1.891 0 00-.683-.433c-.267-.1-.55-.123-.85-.067a.566.566 0 01-.425-.183.607.607 0 01-.175-.434c0-.166.058-.308.175-.425a.579.579 0 01.425-.175 2.76 2.76 0 011.25.159c.41.15.777.386 1.1.708zM8 4c-.211 0-.417.008-.617.025s-.4.047-.6.092a.72.72 0 01-.508-.084.683.683 0 01-.308-.4.628.628 0 01.058-.516.575.575 0 01.408-.3c.256-.056.514-.095.775-.117.261-.022.525-.033.792-.033 1.522 0 2.914.4 4.175 1.2A7.863 7.863 0 0115.067 7.1a1.253 1.253 0 01.133.567c0 .1-.008.197-.025.291a1 1 0 01-.092.275c-.2.445-.447.861-.741 1.25-.295.39-.62.745-.975 1.067a.558.558 0 01-.467.15.609.609 0 01-.433-.267.736.736 0 01-.142-.508.685.685 0 01.225-.458c.267-.256.511-.534.733-.834.223-.3.417-.622.584-.966a6.515 6.515 0 00-2.409-2.675A6.363 6.363 0 008 4zm0 8.667a7.312 7.312 0 01-4.083-1.209A8.663 8.663 0 011 8.283a1.052 1.052 0 01-.125-.291 1.272 1.272 0 01-.042-.325c0-.112.011-.217.034-.317.022-.1.06-.2.116-.3.223-.445.48-.87.775-1.275a6.81 6.81 0 011.009-1.108l-1.384-1.4a.648.648 0 01-.175-.475.651.651 0 01.192-.459.632.632 0 01.467-.183c.189 0 .344.061.466.183l11.334 11.334a.652.652 0 01.191.458.62.62 0 01-.191.475.632.632 0 01-.467.183.632.632 0 01-.467-.183L10.4 12.3a7.94 7.94 0 01-2.4.367zM3.7 5.6a7.159 7.159 0 00-.883.95 6.01 6.01 0 00-.684 1.117 6.516 6.516 0 002.409 2.675A6.363 6.363 0 008 11.333c.222 0 .439-.014.65-.041.211-.028.428-.059.65-.092l-.6-.633a3.072 3.072 0 01-.35.075 2.368 2.368 0 01-.35.025 2.893 2.893 0 01-2.125-.875A2.893 2.893 0 015 7.667c0-.123.008-.24.025-.35.017-.112.042-.228.075-.35L3.7 5.6z"
                ></path>
              </g>
            </svg>
          )}
        </IconButton>
      </TooltipTrigger>
      <TooltipContent
        title={amountVisibility ? "Hide Amount" : "Show Amount"}
      />
    </Tooltip>
  );
}

export { DashboardPageActions };
