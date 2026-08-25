import mixpanel from "@/lib/mixpanel";
import { CategoryIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import { SearchInputWithTransactionTracking } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DateRangeFilterWithTransactionTracking } from "@/components/date-range-filter";
import { useAllIncomeExpenseCategories } from "@/features/income-expense/queries-mutations";
import { useTranslation } from "next-i18next";
import { INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING } from "./add-edit-income-expense-form";
import { ReportsPartyCombobox } from "@/components/reports/party-statement/reports-party-combobox";
import { isCurrentBusinessArchived } from "@/utils";
import { usePartyWiseExpenseEnabled } from "@/hooks/use-party-wise-expense-enabled";

const sortByOptions = [
  {
    label: "latest",
    value: "-date",
  },
  {
    label: "oldest",
    value: "date",
  },
  {
    label: "amountLowToHigh",
    value: "total_amount",
  },

  {
    label: "amountHighToLow",
    value: "-total_amount",
  },
];

function Filter({
  type,
  paymentMethods,
  selectedPaymentMode,
  setSelectedPaymentMode,
  searchTerm,
  setSearchTerm,
  selectedDate,
  setSelectedDate,
  sortBy,
  setSortBy,
  category,
  setCategory,
  party,
  setParty,
}) {
  const { t } = useTranslation();
  const isPartyWiseExpenseEnabled = usePartyWiseExpenseEnabled();
  const { data: categories } = useAllIncomeExpenseCategories({
    params: { type: type },
  });

  return (
    <div className="mt-8">
      <div className="flex flex-col flex-wrap gap-3 md:flex-row">
        <div className="w-full md:max-w-[326px]">
          <SearchInputWithTransactionTracking
            size="slim"
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder={`${t("searchFill", {
              text: t(INCOME_EXPENSE_TYPE_TRANS_KEY_MAPPING[type]),
            })}...`}
          />
        </div>
        <div className="flex flex-wrap flex-1 gap-3">
          <Select
            value={category}
            onValueChange={(value) => {
              setCategory(value);
              mixpanel.trackViewTransactionFilters({
                type: type,
                incomeExpenseCategory: value,
              });
            }}
          >
            <SelectTrigger intent="outline" className="max-w-[200px]">
              <SelectValue placeholder={t("allCategories")}>
                {categories?.find((option) => option.value === category)?.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent
              fixedContent={
                isCurrentBusinessArchived() ? null : (
                  <div className="pb-2">
                    <SelectSeparator />
                    <div className="flex items-center justify-center px-2">
                      <ButtonLink
                        intent="ghost"
                        iconStart={CategoryIcon}
                        className="w-full text-14"
                        href={`/settings/feature-settings/transactions/manage-${type}-categories`}
                      >
                        {t("manageCategories")}
                      </ButtonLink>
                    </div>
                  </div>
                )
              }
              className="max-w-[250px]"
            >
              <SelectItemWithItemText value="all">
                {t("allCategory")}
              </SelectItemWithItemText>
              {categories?.map(({ name, idx }) => (
                <SelectItemWithItemText
                  key={idx}
                  value={idx}
                  className="break-all"
                >
                  {name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          {setParty && isPartyWiseExpenseEnabled && (
            <ReportsPartyCombobox
              value={party}
              autoFocus={false}
              onChange={setParty}
              className="w-auto min-w-[80px] max-w-[220px] pr-8 [field-sizing:content] placeholder:text-default cursor-pointer"
              contentClassname="w-[300px]"
            />
          )}
          <Select
            value={selectedPaymentMode}
            onValueChange={(value) => {
              setSelectedPaymentMode(value);
              mixpanel.trackViewTransactionFilters({
                type,
                paymentMode: value,
              });
            }}
          >
            <SelectTrigger
              aria-description="Filter List Based on Payment Mode"
              intent="outline"
              size="1"
              className="max-w-[200px]"
            >
              <SelectValue placeholder={t("paymentMethods")} />
            </SelectTrigger>
            <SelectContent className="max-w-[250px]">
              <SelectItemWithItemText value="all">
                {t("allPaymentModes")}
              </SelectItemWithItemText>
              {paymentMethods?.map(({ idx, account_name }) => (
                <SelectItemWithItemText
                  className="break-all"
                  key={idx}
                  value={idx}
                >
                  {account_name}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
          <DateRangeFilterWithTransactionTracking
            selected={selectedDate}
            onSelect={setSelectedDate}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                className="md:ml-auto"
                size="2"
                intent="outline"
                iconStart={UnfoldIcon}
              >
                {t("sortBy")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="min-w-52" align="end">
              <DropdownMenuRadioGroup
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value);
                  mixpanel.trackViewTransactionFilters({ type, sortBy: value });
                }}
              >
                {sortByOptions.map(({ label, value }) => (
                  <DropdownMenuRadioItem key={label} value={value}>
                    {t(label)}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </div>
  );
}

export { Filter, sortByOptions };
